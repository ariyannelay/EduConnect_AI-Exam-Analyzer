"""
similarity.py — Semantic similarity computation between student and model answers.

Provides:
  - cosine_similarity()         raw vector similarity
  - sentence_level_similarity() per-sentence breakdown
  - concept_overlap()           matched / missing concept extraction
  - evaluate()                  full structured result
"""

from __future__ import annotations

import logging
from typing import Any, Dict, List, Tuple

import numpy as np

from .embedding import encode, encode_single, extract_keywords

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Low-level similarity helpers
# ---------------------------------------------------------------------------

def cosine_similarity(vec_a: np.ndarray, vec_b: np.ndarray) -> float:
    """
    Cosine similarity between two L2-normalised vectors.
    If vectors are already normalised (from encode(..., normalize=True)),
    this reduces to a simple dot product.
    """
    norm_a = np.linalg.norm(vec_a)
    norm_b = np.linalg.norm(vec_b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(np.dot(vec_a, vec_b) / (norm_a * norm_b))


def pairwise_cosine(matrix_a: np.ndarray, matrix_b: np.ndarray) -> np.ndarray:
    """
    Compute pairwise cosine similarity between every row of matrix_a
    and every row of matrix_b.
    Returns shape (len_a, len_b).
    Assumes rows are already L2-normalised.
    """
    return matrix_a @ matrix_b.T


# ---------------------------------------------------------------------------
# Sentence-level similarity
# ---------------------------------------------------------------------------

def _split_sentences(text: str) -> List[str]:
    """Lightweight sentence splitter (no NLTK needed)."""
    import re
    parts = re.split(r"(?<=[.!?])\s+", text.strip())
    return [s.strip() for s in parts if len(s.strip()) > 5]


def sentence_level_similarity(
    student_text: str,
    model_text: str,
    model_name: str = "all-MiniLM-L6-v2",
    threshold: float = 0.45,
) -> Dict[str, Any]:
    """
    For each sentence in the model answer, find the best-matching
    student sentence. Useful for partial-credit detection.

    Returns:
      {
        "per_sentence": [{"model_sentence": str, "best_match": str, "score": float}],
        "mean_score": float,
        "coverage": float   ← fraction of model sentences covered above threshold
      }
    """
    model_sents = _split_sentences(model_text)
    student_sents = _split_sentences(student_text)

    if not model_sents or not student_sents:
        return {"per_sentence": [], "mean_score": 0.0, "coverage": 0.0}

    model_emb = encode(model_sents, model_name=model_name)
    student_emb = encode(student_sents, model_name=model_name)

    sim_matrix = pairwise_cosine(model_emb, student_emb)  # (n_model, n_student)

    results = []
    covered = 0
    for i, m_sent in enumerate(model_sents):
        best_idx = int(np.argmax(sim_matrix[i]))
        best_score = float(sim_matrix[i, best_idx])
        results.append(
            {
                "model_sentence": m_sent,
                "best_match": student_sents[best_idx],
                "score": round(best_score, 4),
            }
        )
        if best_score >= threshold:
            covered += 1

    mean_score = float(np.mean([r["score"] for r in results]))
    coverage = covered / len(model_sents) if model_sents else 0.0

    return {
        "per_sentence": results,
        "mean_score": round(mean_score, 4),
        "coverage": round(coverage, 4),
    }


# ---------------------------------------------------------------------------
# Concept matching
# ---------------------------------------------------------------------------

def concept_overlap(
    student_text: str,
    model_text: str,
    top_n: int = 10,
    model_name: str = "all-MiniLM-L6-v2",
    semantic_threshold: float = 0.60,
) -> Dict[str, List[str]]:
    """
    Extract keywords from both answers and classify them as:
      - matched_concepts  : model keywords semantically covered by student answer
      - missing_concepts  : model keywords NOT found in student answer

    Uses embedding similarity for semantic matching (not exact string match).
    """
    model_kw = extract_keywords(model_text, top_n=top_n)
    student_kw = extract_keywords(student_text, top_n=top_n)

    if not model_kw:
        return {"matched_concepts": [], "missing_concepts": []}

    if not student_kw:
        return {"matched_concepts": [], "missing_concepts": model_kw}

    # Embed all keyword lists
    all_words = model_kw + student_kw
    emb = encode(all_words, model_name=model_name)
    model_emb = emb[: len(model_kw)]
    student_emb = emb[len(model_kw) :]

    sim_matrix = pairwise_cosine(model_emb, student_emb)  # (n_model, n_student)

    matched, missing = [], []
    for i, kw in enumerate(model_kw):
        best_sim = float(np.max(sim_matrix[i])) if sim_matrix.size else 0.0
        if best_sim >= semantic_threshold:
            matched.append(kw)
        else:
            missing.append(kw)

    return {"matched_concepts": matched, "missing_concepts": missing}


# ---------------------------------------------------------------------------
# Main evaluation function
# ---------------------------------------------------------------------------

def evaluate_answer(
    student_answer: str,
    model_answer: str,
    model_name: str = "all-MiniLM-L6-v2",
    keyword_top_n: int = 10,
    sentence_threshold: float = 0.45,
    concept_threshold: float = 0.60,
) -> Dict[str, Any]:
    """
    Full semantic evaluation of a student answer against a model answer.

    Returns:
      {
        "similarity_score":  float (0-1),   ← holistic cosine similarity
        "matched_concepts":  [str, ...],     ← concepts found in student answer
        "missing_concepts":  [str, ...],     ← concepts missing
        "partial_scores": {
            "sentence_coverage": float,      ← fraction of model sentences covered
            "mean_sentence_sim":  float,
            "concept_coverage":   float,
        },
        "feedback": str,
      }
    """
    if not student_answer.strip() or not model_answer.strip():
        return {
            "similarity_score": 0.0,
            "matched_concepts": [],
            "missing_concepts": extract_keywords(model_answer, top_n=keyword_top_n),
            "partial_scores": {
                "sentence_coverage": 0.0,
                "mean_sentence_sim": 0.0,
                "concept_coverage": 0.0,
            },
            "feedback": "No student answer provided.",
        }

    logger.info("Computing holistic embedding similarity …")
    student_vec = encode_single(student_answer, model_name=model_name)
    model_vec = encode_single(model_answer, model_name=model_name)
    holistic_sim = cosine_similarity(student_vec, model_vec)

    logger.info("Computing sentence-level similarity …")
    sent_result = sentence_level_similarity(
        student_answer,
        model_answer,
        model_name=model_name,
        threshold=sentence_threshold,
    )

    logger.info("Computing concept overlap …")
    concepts = concept_overlap(
        student_answer,
        model_answer,
        top_n=keyword_top_n,
        model_name=model_name,
        semantic_threshold=concept_threshold,
    )

    n_model_kw = len(concepts["matched_concepts"]) + len(concepts["missing_concepts"])
    concept_coverage = (
        len(concepts["matched_concepts"]) / n_model_kw if n_model_kw else 0.0
    )

    partial_scores = {
        "sentence_coverage": sent_result["coverage"],
        "mean_sentence_sim": sent_result["mean_score"],
        "concept_coverage": round(concept_coverage, 4),
    }

    from .feedback import generate_feedback  # avoid circular at module level

    feedback = generate_feedback(
        similarity_score=holistic_sim,
        matched_concepts=concepts["matched_concepts"],
        missing_concepts=concepts["missing_concepts"],
        sentence_coverage=sent_result["coverage"],
    )

    return {
        "similarity_score": round(holistic_sim, 4),
        "matched_concepts": concepts["matched_concepts"],
        "missing_concepts": concepts["missing_concepts"],
        "partial_scores": partial_scores,
        "feedback": feedback,
    }
