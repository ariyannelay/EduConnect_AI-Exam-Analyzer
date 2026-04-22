"""
pipeline.py — Unified OCR → Semantic → Grading pipeline for AI Exam Analyzer.

This is the single entry point called by the Django API views.

Public API
----------
run_pipeline(source, model_answer, rubric, *, ocr_engine, max_marks) → PipelineResult
run_pipeline_text(student_text, model_answer, rubric, *, max_marks)  → PipelineResult  (skip OCR)

Both return a PipelineResult dataclass with a .to_dict() that produces:

  {
    "status":         "ok" | "partial" | "error",
    "extracted_text": str,          # clean OCR text (or passed-in text)
    "raw_text":       str,          # verbatim OCR output
    "ocr_confidence": float,        # OCR engine confidence (0-1)
    "ocr_engine":     str,
    "similarity":     float,        # holistic semantic cosine similarity (0-1)
    "matched_concepts": [str],
    "missing_concepts": [str],
    "marks":          float,        # final awarded marks
    "max_marks":      float,
    "percentage":     float,
    "grade":          str,          # A+, A, B, C, D, F
    "grade_label":    str,          # Excellent / Good / …
    "breakdown": [                  # per-rubric-criterion detail
      {
        "criteria":   str,
        "score":      float,
        "max_marks":  float,
        "similarity": float,
        "confidence": str,
        "reasoning":  str,
      }, ...
    ],
    "feedback":   str,              # human-readable multi-line feedback
    "warnings":   [str],            # non-fatal issues (OCR fallback, etc.)
    "timing_ms":  {                 # wall-clock ms per stage
      "ocr": float, "semantic": float, "grading": float, "total": float
    },
  }
"""

from __future__ import annotations

import logging
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional, Union

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

DEFAULT_MAX_MARKS = 10.0
DEFAULT_OCR_ENGINE = "auto"

_EMPTY_BREAKDOWN: List[Dict] = []
_EMPTY_CONCEPTS:  List[str]  = []


# ---------------------------------------------------------------------------
# PipelineResult
# ---------------------------------------------------------------------------

@dataclass
class PipelineResult:
    status:           str                  # "ok" | "partial" | "error"
    extracted_text:   str                  # clean student text
    raw_text:         str                  # verbatim OCR output
    ocr_confidence:   float
    ocr_engine:       str
    similarity:       float
    matched_concepts: List[str]
    missing_concepts: List[str]
    marks:            float
    max_marks:        float
    percentage:       float
    grade:            str
    grade_label:      str
    breakdown:        List[Dict[str, Any]]
    feedback:         str
    warnings:         List[str]            = field(default_factory=list)
    timing_ms:        Dict[str, float]     = field(default_factory=dict)
    error:            Optional[str]        = None

    def to_dict(self) -> Dict[str, Any]:
        d = {
            "status":           self.status,
            "extracted_text":   self.extracted_text,
            "raw_text":         self.raw_text,
            "ocr_confidence":   round(self.ocr_confidence, 4),
            "ocr_engine":       self.ocr_engine,
            "similarity":       round(self.similarity, 4),
            "matched_concepts": self.matched_concepts,
            "missing_concepts": self.missing_concepts,
            "marks":            self.marks,
            "max_marks":        self.max_marks,
            "percentage":       round(self.percentage, 2),
            "grade":            self.grade,
            "grade_label":      self.grade_label,
            "breakdown":        self.breakdown,
            "feedback":         self.feedback,
            "warnings":         self.warnings,
            "timing_ms":        {k: round(v, 1) for k, v in self.timing_ms.items()},
        }
        if self.error:
            d["error"] = self.error
        return d


# ---------------------------------------------------------------------------
# Stage helpers
# ---------------------------------------------------------------------------

def _run_ocr(source: Union[str, bytes], engine: str) -> tuple[dict, float, list]:
    """
    Stage 1: OCR — extract text from image/PDF.
    Returns (ocr_result_dict, elapsed_ms, warnings).
    """
    warnings: List[str] = []
    t0 = time.perf_counter()

    try:
        from ml_services.ocr.ocr_service import extract  # type: ignore
        result = extract(str(source) if not isinstance(source, bytes) else source,
                         engine=engine)
        logger.info(
            f"[OCR] engine={result['engine']} "
            f"confidence={result['confidence_score']:.2%} "
            f"pages={result['page_count']}"
        )
    except ImportError:
        logger.warning("[OCR] Module not installed — using placeholder text.")
        warnings.append("OCR module unavailable; extracted_text is a placeholder.")
        result = {
            "raw_text":         "OCR module not installed.",
            "clean_text":       "OCR module not installed.",
            "confidence_score": 0.0,
            "engine":           "none",
            "page_count":       0,
        }
    except FileNotFoundError as exc:
        raise exc
    except Exception as exc:
        logger.error(f"[OCR] Failed: {exc}", exc_info=True)
        warnings.append(f"OCR error: {exc}")
        result = {
            "raw_text":         "",
            "clean_text":       "",
            "confidence_score": 0.0,
            "engine":           "error",
            "page_count":       0,
        }

    elapsed = (time.perf_counter() - t0) * 1000
    return result, elapsed, warnings


def _run_semantic(student_text: str, model_answer: str) -> tuple[dict, float]:
    """
    Stage 2: Semantic comparison.
    Returns (semantic_result_dict, elapsed_ms).
    """
    t0 = time.perf_counter()

    try:
        from ml_services.semantic.similarity import evaluate_answer  # type: ignore
        result = evaluate_answer(student_text, model_answer)
        logger.info(f"[Semantic] similarity={result['similarity_score']:.4f}")
    except ImportError:
        logger.warning("[Semantic] Module not installed — using word-overlap heuristic.")
        sw = set(student_text.lower().split())
        mw = set(model_answer.lower().split())
        overlap = len(sw & mw)
        score = round(overlap / len(mw), 4) if mw else 0.0
        result = {
            "similarity_score": score,
            "matched_concepts": [],
            "missing_concepts": [],
            "partial_scores": {"sentence_coverage": 0.0, "mean_sentence_sim": 0.0, "concept_coverage": 0.0},
            "feedback": f"Heuristic similarity: {score * 100:.1f}%.",
        }
    except Exception as exc:
        logger.error(f"[Semantic] Failed: {exc}", exc_info=True)
        result = {
            "similarity_score": 0.0,
            "matched_concepts": [],
            "missing_concepts": [],
            "partial_scores": {},
            "feedback": f"Semantic error: {exc}",
        }

    elapsed = (time.perf_counter() - t0) * 1000
    return result, elapsed


def _run_grading(
    student_text: str,
    model_answer: str,
    rubric: List[Dict],
    similarity_score: float,
    max_marks: float,
) -> tuple[dict, float]:
    """
    Stage 3: Rubric-based grading.
    Returns (grading_result_dict, elapsed_ms).
    """
    t0 = time.perf_counter()

    if rubric:
        try:
            from ml_services.grading.grader import grade  # type: ignore
            res = grade(student_text, model_answer, rubric)
            result = res.to_dict()
            logger.info(
                f"[Grading] {result['total_marks']}/{result['max_total']} "
                f"({result['percentage']}%) [{result['grade']}]"
            )
        except ImportError:
            logger.warning("[Grading] Module not installed — scaling similarity to marks.")
            max_total = sum(c.get("marks", 0) for c in rubric)
            awarded   = round(similarity_score * max_total, 2)
            result = {
                "total_marks":         awarded,
                "max_total":           max_total,
                "percentage":          round(awarded / max_total * 100, 1) if max_total else 0.0,
                "grade":               "N/A",
                "grade_label":         "Fallback",
                "breakdown":           [],
                "feedback":            f"Grading module unavailable. Similarity-based score: {awarded}/{max_total}.",
                "holistic_similarity": similarity_score,
            }
        except Exception as exc:
            logger.error(f"[Grading] Failed: {exc}", exc_info=True)
            max_total = sum(c.get("marks", 0) for c in rubric)
            result = {
                "total_marks": 0.0, "max_total": max_total, "percentage": 0.0,
                "grade": "F", "grade_label": "Error", "breakdown": [],
                "feedback": f"Grading error: {exc}", "holistic_similarity": 0.0,
            }
    else:
        # No rubric — derive marks from similarity × max_marks
        try:
            from ml_services.semantic.feedback import similarity_to_grade  # type: ignore
            awarded = similarity_to_grade(similarity_score, max_marks=max_marks)
        except ImportError:
            awarded = round(similarity_score * max_marks, 2)

        try:
            from ml_services.grading.utils import grade_band  # type: ignore
            grade_letter, grade_label = grade_band(similarity_score)
        except ImportError:
            grade_letter, grade_label = _simple_grade(similarity_score)

        result = {
            "total_marks":         awarded,
            "max_total":           max_marks,
            "percentage":          round(awarded / max_marks * 100, 1) if max_marks else 0.0,
            "grade":               grade_letter,
            "grade_label":         grade_label,
            "breakdown":           [],
            "feedback":            f"No rubric supplied. Score derived from semantic similarity ({similarity_score:.2%}).",
            "holistic_similarity": similarity_score,
        }

    elapsed = (time.perf_counter() - t0) * 1000
    return result, elapsed


def _simple_grade(ratio: float) -> tuple[str, str]:
    if ratio >= 0.90: return "A+", "Excellent"
    elif ratio >= 0.80: return "A", "Very Good"
    elif ratio >= 0.70: return "B", "Good"
    elif ratio >= 0.55: return "C", "Satisfactory"
    elif ratio >= 0.40: return "D", "Partial"
    else: return "F", "Insufficient"


def _determine_status(ocr_res: dict, sem_res: dict, grade_res: dict, warnings: list) -> str:
    if ocr_res.get("engine") == "error" or grade_res.get("grade") == "F" and not warnings:
        return "error"
    if warnings or ocr_res.get("engine") in ("none", "error"):
        return "partial"
    return "ok"


def _merge_feedback(sem_feedback: str, grade_feedback: str, rubric: list) -> str:
    """Combine semantic and grading feedback into one block."""
    lines: List[str] = []
    if grade_feedback:
        lines.append(grade_feedback)
    if sem_feedback and sem_feedback not in grade_feedback:
        lines.append("")
        lines.append("── Semantic Analysis ──")
        lines.append(sem_feedback)
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Main public API
# ---------------------------------------------------------------------------

def run_pipeline(
    source: Union[str, bytes],
    model_answer: str,
    rubric: Optional[List[Dict]] = None,
    *,
    ocr_engine: str  = DEFAULT_OCR_ENGINE,
    max_marks: float = DEFAULT_MAX_MARKS,
) -> PipelineResult:
    """
    Full end-to-end pipeline: Image/PDF → OCR → Semantic → Grading.

    Args:
        source:       File path (str) or raw bytes of an image/PDF.
        model_answer: The reference answer text.
        rubric:       Optional rubric list:
                        [{"criteria": str, "marks": float}, ...]
                      If None, marks are derived from similarity × max_marks.
        ocr_engine:   "auto" | "easyocr" | "tesseract" | "trocr"
        max_marks:    Max marks when no rubric is supplied.

    Returns:
        PipelineResult (call .to_dict() for JSON-serialisable output).
    """
    pipeline_start = time.perf_counter()
    all_warnings: List[str] = []

    logger.info(f"[Pipeline] Starting — source={source!r} engine={ocr_engine}")

    # ── Stage 1: OCR ────────────────────────────────────────────────────────
    ocr_res, ocr_ms, ocr_warns = _run_ocr(source, ocr_engine)
    all_warnings.extend(ocr_warns)
    student_text = ocr_res.get("clean_text", "") or ocr_res.get("raw_text", "")

    if not student_text.strip():
        all_warnings.append("OCR returned empty text — check image quality.")

    # ── Stage 2: Semantic ────────────────────────────────────────────────────
    sem_res, sem_ms = _run_semantic(student_text, model_answer)

    # ── Stage 3: Grading ─────────────────────────────────────────────────────
    grade_res, grade_ms = _run_grading(
        student_text, model_answer,
        rubric or [],
        sem_res["similarity_score"],
        max_marks,
    )

    total_ms = (time.perf_counter() - pipeline_start) * 1000

    status = _determine_status(ocr_res, sem_res, grade_res, all_warnings)
    feedback = _merge_feedback(sem_res.get("feedback", ""), grade_res.get("feedback", ""), rubric or [])

    logger.info(
        f"[Pipeline] Done — status={status} "
        f"marks={grade_res['total_marks']}/{grade_res['max_total']} "
        f"total={total_ms:.0f}ms"
    )

    return PipelineResult(
        status           = status,
        extracted_text   = student_text,
        raw_text         = ocr_res.get("raw_text", ""),
        ocr_confidence   = ocr_res.get("confidence_score", 0.0),
        ocr_engine       = ocr_res.get("engine", "none"),
        similarity       = sem_res.get("similarity_score", 0.0),
        matched_concepts = sem_res.get("matched_concepts", _EMPTY_CONCEPTS),
        missing_concepts = sem_res.get("missing_concepts", _EMPTY_CONCEPTS),
        marks            = grade_res.get("total_marks", 0.0),
        max_marks        = grade_res.get("max_total", max_marks),
        percentage       = grade_res.get("percentage", 0.0),
        grade            = grade_res.get("grade", "F"),
        grade_label      = grade_res.get("grade_label", "Insufficient"),
        breakdown        = grade_res.get("breakdown", _EMPTY_BREAKDOWN),
        feedback         = feedback,
        warnings         = all_warnings,
        timing_ms        = {
            "ocr":      ocr_ms,
            "semantic": sem_ms,
            "grading":  grade_ms,
            "total":    total_ms,
        },
    )


def run_pipeline_text(
    student_text: str,
    model_answer: str,
    rubric: Optional[List[Dict]] = None,
    *,
    max_marks: float = DEFAULT_MAX_MARKS,
) -> PipelineResult:
    """
    Pipeline without OCR — accepts plain text directly.
    Useful when text has already been extracted or submitted via form.
    """
    pipeline_start = time.perf_counter()

    logger.info("[Pipeline/Text] Starting — skipping OCR stage.")

    sem_res,   sem_ms   = _run_semantic(student_text, model_answer)
    grade_res, grade_ms = _run_grading(
        student_text, model_answer,
        rubric or [],
        sem_res["similarity_score"],
        max_marks,
    )

    total_ms = (time.perf_counter() - pipeline_start) * 1000
    status   = "ok" if not grade_res.get("grade") == "Error" else "error"
    feedback = _merge_feedback(sem_res.get("feedback", ""), grade_res.get("feedback", ""), rubric or [])

    return PipelineResult(
        status           = status,
        extracted_text   = student_text,
        raw_text         = student_text,
        ocr_confidence   = 1.0,          # text was provided directly
        ocr_engine       = "none (text input)",
        similarity       = sem_res.get("similarity_score", 0.0),
        matched_concepts = sem_res.get("matched_concepts", []),
        missing_concepts = sem_res.get("missing_concepts", []),
        marks            = grade_res.get("total_marks", 0.0),
        max_marks        = grade_res.get("max_total", max_marks),
        percentage       = grade_res.get("percentage", 0.0),
        grade            = grade_res.get("grade", "F"),
        grade_label      = grade_res.get("grade_label", ""),
        breakdown        = grade_res.get("breakdown", []),
        feedback         = feedback,
        warnings         = [],
        timing_ms        = {
            "ocr":      0.0,
            "semantic": sem_ms,
            "grading":  grade_ms,
            "total":    total_ms,
        },
    )
