"""
rubric_engine.py — Per-criterion semantic scoring engine.

Logic for each rubric criterion:
  1. Build a "criterion context" from the model answer sentences most
     relevant to that criterion (+ the criterion label itself as a query).
  2. Build a "student context" from the student answer sentences most
     relevant to that criterion.
  3. Score = cosine_similarity(encode(student_ctx), encode(criterion_ctx))
  4. Apply partial-marking curve → awarded marks.

Design notes:
  - Uses the shared embedding model from ml_services.semantic.embedding
    (no duplicate model loading).
  - Scores are blended: 70 % holistic per-criterion similarity +
    30 % sentence-level max-pool similarity, giving graceful partial credit.
  - All parameters tunable via CriterionScorerConfig.
"""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional

import numpy as np

from .utils import (
    GradingResult,
    RubricCriteria,
    confidence_label,
    extract_criterion_sentences,
    normalize_score,
)

logger = logging.getLogger(__name__)

# Lazy import guard for sentence-transformers
_ENCODE_FN = None


def _get_encode():
    global _ENCODE_FN
    if _ENCODE_FN is None:
        try:
            from ml_services.semantic.embedding import encode  # type: ignore
        except ImportError:
            from semantic.embedding import encode  # type: ignore  (standalone)
        _ENCODE_FN = encode
    return _ENCODE_FN


# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

@dataclass
class CriterionScorerConfig:
    """Tunable parameters for criterion scoring."""
    model_name: str = "all-MiniLM-L6-v2"

    # Weight blending: holistic vs sentence-level similarity
    holistic_weight: float = 0.70
    sentence_weight: float = 0.30

    # Min similarity before any marks are awarded (noise floor)
    min_similarity_threshold: float = 0.20

    # Partial marking curve exponent (< 1 → generous, > 1 → strict)
    # 0.85 gives a slight leniency — realistic for academic marking
    curve_exponent: float = 0.85

    # Max candidate sentences to build context per criterion
    max_context_sentences: int = 3


_DEFAULT_CFG = CriterionScorerConfig()


# ---------------------------------------------------------------------------
# Core per-criterion scorer
# ---------------------------------------------------------------------------

def _build_criterion_context(
    criterion: RubricCriteria,
    model_answer: str,
    max_sents: int = 3,
) -> str:
    """
    Build a rich context string representing what the model answer says
    about this criterion. Includes:
      - The criterion label + hint (if any)
      - The most relevant model-answer sentences
    """
    parts: List[str] = [criterion.criteria]
    if criterion.hint:
        parts.append(criterion.hint)

    relevant_sents = extract_criterion_sentences(model_answer, criterion.criteria)
    parts.extend(relevant_sents[:max_sents])

    return ". ".join(parts)


def _build_student_context(
    criterion: RubricCriteria,
    student_answer: str,
    max_sents: int = 3,
) -> str:
    """
    Extract the most relevant part of the student answer for this criterion.
    Falls back to the full student answer if no relevant sentences found.
    """
    relevant = extract_criterion_sentences(student_answer, criterion.criteria)
    if relevant:
        return ". ".join(relevant[:max_sents])
    return student_answer  # full text fallback


def _sentence_max_sim(
    student_answer: str,
    criterion_query: str,
    cfg: CriterionScorerConfig,
) -> float:
    """
    Max-pool similarity: encode individual student sentences and return
    the highest similarity to the criterion query.
    Gives partial credit even when only one sentence is relevant.
    """
    encode = _get_encode()
    sentences = [
        s.strip()
        for s in re.split(r"(?<=[.!?])\s+", student_answer)
        if len(s.strip()) > 8
    ]
    if not sentences:
        sentences = [student_answer]

    query_vec = encode([criterion_query], model_name=cfg.model_name)[0]
    sent_vecs = encode(sentences, model_name=cfg.model_name)

    sims = sent_vecs @ query_vec  # dot product (L2-normalised → cosine)
    return float(np.max(sims)) if sims.size else 0.0


def score_criterion(
    criterion: RubricCriteria,
    student_answer: str,
    model_answer: str,
    cfg: CriterionScorerConfig = _DEFAULT_CFG,
) -> GradingResult:
    """
    Score a single rubric criterion.

    Algorithm:
      1. Build criterion context (model sentences + label).
      2. Build student context (relevant student sentences).
      3. Holistic cosine similarity between contexts.
      4. Sentence-level max-pool similarity.
      5. Blend: sim = α·holistic + β·sentence_max
      6. Apply noise floor → partial marking curve → awarded marks.

    Returns GradingResult with full explainability fields.
    """
    encode = _get_encode()

    # ── Step 1-2: Build contexts ────────────────────────────────────────
    criterion_ctx = _build_criterion_context(
        criterion, model_answer, max_sents=cfg.max_context_sentences
    )
    student_ctx = _build_student_context(
        criterion, student_answer, max_sents=cfg.max_context_sentences
    )

    # ── Step 3: Holistic similarity ─────────────────────────────────────
    vecs = encode([criterion_ctx, student_ctx], model_name=cfg.model_name)
    holistic_sim = float(np.dot(vecs[0], vecs[1]))  # L2-normalised → cosine

    # ── Step 4: Sentence max-pool ───────────────────────────────────────
    sentence_sim = _sentence_max_sim(student_answer, criterion_ctx, cfg)

    # ── Step 5: Blend ───────────────────────────────────────────────────
    blended_sim = (
        cfg.holistic_weight * holistic_sim
        + cfg.sentence_weight * sentence_sim
    )
    blended_sim = float(np.clip(blended_sim, 0.0, 1.0))

    # ── Step 6: Noise floor + curve → marks ────────────────────────────
    if blended_sim < cfg.min_similarity_threshold:
        awarded = 0.0
        effective_sim = 0.0
    else:
        # Rescale above noise floor to [0, 1]
        rescaled = (blended_sim - cfg.min_similarity_threshold) / (
            1.0 - cfg.min_similarity_threshold
        )
        curved = float(rescaled ** cfg.curve_exponent)
        awarded = normalize_score(curved * criterion.marks, criterion.marks)
        effective_sim = blended_sim

    # ── Evidence: top student sentences ────────────────────────────────
    evidence = extract_criterion_sentences(student_answer, criterion.criteria)

    # ── Reasoning sentence ──────────────────────────────────────────────
    grade, label = _grade_label(effective_sim)
    reasoning = _build_reasoning(
        criterion.criteria, effective_sim, awarded, criterion.marks, label, evidence
    )

    logger.debug(
        f"  [{criterion.criteria}] holistic={holistic_sim:.3f} "
        f"sent={sentence_sim:.3f} blended={blended_sim:.3f} "
        f"awarded={awarded}/{criterion.marks}"
    )

    return GradingResult(
        criteria=criterion.criteria,
        max_marks=criterion.marks,
        score=awarded,
        similarity=effective_sim,
        confidence=confidence_label(effective_sim),
        evidence=evidence,
        reasoning=reasoning,
    )


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _grade_label(sim: float) -> tuple[str, str]:
    if sim >= 0.80:
        return "A", "excellent"
    elif sim >= 0.65:
        return "B", "good"
    elif sim >= 0.45:
        return "C", "partial"
    elif sim >= 0.20:
        return "D", "weak"
    else:
        return "F", "absent"


def _build_reasoning(
    criteria: str,
    sim: float,
    awarded: float,
    max_marks: float,
    label: str,
    evidence: List[str],
) -> str:
    pct = round(sim * 100, 1)
    ev_snippet = f' e.g. "{evidence[0][:60]}…"' if evidence else ""
    return (
        f"Criterion '{criteria}': {label} understanding ({pct}% similarity).{ev_snippet} "
        f"Awarded {awarded}/{max_marks} marks."
    )


# ---------------------------------------------------------------------------
# Batch scorer
# ---------------------------------------------------------------------------

def score_all_criteria(
    rubric: List[RubricCriteria],
    student_answer: str,
    model_answer: str,
    cfg: CriterionScorerConfig = _DEFAULT_CFG,
) -> List[GradingResult]:
    """Score every criterion in the rubric. Returns results in rubric order."""
    results = []
    for criterion in rubric:
        logger.info(f"Scoring criterion: '{criterion.criteria}' (max {criterion.marks})")
        result = score_criterion(criterion, student_answer, model_answer, cfg=cfg)
        results.append(result)
    return results
