"""
grader.py — Public API for the rubric-based AI grading system.

Main entry point:
    grade(student_answer, model_answer, rubric) → GradingResponse

Also exposes:
    grade_batch()   — grade multiple students at once
    explain()       — human-readable per-criterion explanation table
"""

from __future__ import annotations

import logging
import textwrap
from dataclasses import asdict, dataclass, field
from typing import Any, Dict, List, Optional

from .rubric_engine import (
    CriterionScorerConfig,
    score_all_criteria,
)
from .utils import (
    GradingResult,
    RubricCriteria,
    grade_band,
    parse_rubric,
    weighted_average,
)

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Response dataclass
# ---------------------------------------------------------------------------

@dataclass
class GradingResponse:
    """Structured output from the grading pipeline."""
    total_marks: float          # awarded marks (sum)
    max_total: float            # maximum possible marks
    percentage: float           # awarded / max * 100
    grade: str                  # letter grade (A+, A, B, …, F)
    grade_label: str            # Excellent / Very Good / …
    breakdown: List[Dict[str, Any]]   # per-criterion dicts (from GradingResult.to_dict)
    feedback: str               # consolidated human-readable feedback
    holistic_similarity: float  # overall semantic similarity (weighted avg)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "total_marks":          self.total_marks,
            "max_total":            self.max_total,
            "percentage":           self.percentage,
            "grade":                self.grade,
            "grade_label":          self.grade_label,
            "breakdown":            self.breakdown,
            "feedback":             self.feedback,
            "holistic_similarity":  self.holistic_similarity,
        }


# ---------------------------------------------------------------------------
# Feedback builder
# ---------------------------------------------------------------------------

def _build_feedback(
    results: List[GradingResult],
    total_marks: float,
    max_total: float,
    grade_label: str,
) -> str:
    """Compose a rich, student-facing feedback string from all criteria results."""
    lines: List[str] = []
    pct = round(total_marks / max_total * 100, 1) if max_total else 0.0

    # Header
    _GRADE_EMOJI = {
        "Excellent": "🌟", "Very Good": "✅", "Good": "👍",
        "Satisfactory": "⚠️", "Partial": "⚠️", "Insufficient": "❌",
    }
    emoji = _GRADE_EMOJI.get(grade_label, "📝")
    lines.append(f"{emoji} Overall: {grade_label}  ({total_marks}/{max_total} marks, {pct}%)")
    lines.append("")

    # Per-criterion breakdown
    lines.append("Criterion Breakdown:")
    for r in results:
        bar_filled = round(r.ratio * 10)
        bar = "█" * bar_filled + "░" * (10 - bar_filled)
        lines.append(
            f"  [{bar}]  {r.criteria.title():<18} "
            f"{r.score:>4}/{r.max_marks}  ({r.confidence} confidence)"
        )

    lines.append("")

    # Strengths
    strong = [r for r in results if r.ratio >= 0.70]
    weak   = [r for r in results if r.ratio <  0.50]

    if strong:
        crit_list = ", ".join(r.criteria for r in strong)
        lines.append(f"✔ Strong areas: {crit_list}.")

    if weak:
        crit_list = ", ".join(r.criteria for r in weak)
        lines.append(f"✘ Needs improvement: {crit_list}.")

    # Reasoning per criterion
    lines.append("")
    lines.append("Detailed Reasoning:")
    for r in results:
        lines.append(f"  • {r.reasoning}")

    # Closing advice
    lines.append("")
    if pct >= 80:
        lines.append("Excellent work! Your answer demonstrates strong understanding across all criteria.")
    elif pct >= 60:
        lines.append("Good effort. Focus on the weaker criteria listed above to reach full marks.")
    elif pct >= 40:
        lines.append(
            "You show partial understanding. Review each criterion carefully and "
            "ensure you address all aspects of the model answer."
        )
    else:
        lines.append(
            "Your answer needs significant improvement. Re-read the model answer "
            "and make sure to address every criterion in the rubric."
        )

    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Main grading function
# ---------------------------------------------------------------------------

def grade(
    student_answer: str,
    model_answer: str,
    rubric: List[Dict[str, Any]],
    config: Optional[CriterionScorerConfig] = None,
) -> GradingResponse:
    """
    Grade a student answer against a model answer using a rubric.

    Args:
        student_answer: The student's written response.
        model_answer:   The reference / model answer.
        rubric:         List of dicts:
                          [{"criteria": str, "marks": float, "hint": str (opt)}, …]
        config:         Optional CriterionScorerConfig for tuning.

    Returns:
        GradingResponse with total marks, per-criterion breakdown, and feedback.

    Example:
        >>> result = grade(
        ...     student_answer="Machine learning lets computers learn from data.",
        ...     model_answer="Machine learning is a subset of AI that ...",
        ...     rubric=[
        ...         {"criteria": "definition", "marks": 2},
        ...         {"criteria": "explanation", "marks": 3},
        ...         {"criteria": "example", "marks": 2},
        ...     ],
        ... )
        >>> print(result.to_dict())
    """
    cfg = config or CriterionScorerConfig()

    # 1. Parse & validate rubric
    parsed_rubric: List[RubricCriteria] = parse_rubric(rubric)
    max_total = sum(c.marks for c in parsed_rubric)

    logger.info(
        f"Grading answer against {len(parsed_rubric)} criteria "
        f"(max {max_total} marks)."
    )

    # 2. Score all criteria
    results: List[GradingResult] = score_all_criteria(
        parsed_rubric, student_answer, model_answer, cfg=cfg
    )

    # 3. Aggregate
    total_marks = round(sum(r.score for r in results), 2)
    percentage  = round(total_marks / max_total * 100, 1) if max_total else 0.0

    # Weighted holistic similarity (weights = max_marks per criterion)
    weights     = [r.max_marks for r in results]
    similarities= [r.similarity for r in results]
    holistic    = round(weighted_average(similarities, weights), 4)

    grade_letter, grade_label = grade_band(total_marks / max_total if max_total else 0.0)

    # 4. Build feedback
    feedback = _build_feedback(results, total_marks, max_total, grade_label)

    # 5. Build breakdown list
    breakdown = [r.to_dict() for r in results]

    return GradingResponse(
        total_marks=total_marks,
        max_total=max_total,
        percentage=percentage,
        grade=grade_letter,
        grade_label=grade_label,
        breakdown=breakdown,
        feedback=feedback,
        holistic_similarity=holistic,
    )


# ---------------------------------------------------------------------------
# Batch grading
# ---------------------------------------------------------------------------

def grade_batch(
    submissions: List[Dict[str, Any]],
    model_answer: str,
    rubric: List[Dict[str, Any]],
    config: Optional[CriterionScorerConfig] = None,
) -> List[Dict[str, Any]]:
    """
    Grade multiple student submissions against the same rubric.

    Args:
        submissions: List of dicts with at least {"student_id": str, "answer": str}.
        model_answer, rubric, config: same as grade().

    Returns:
        List of dicts: {"student_id": ..., "result": GradingResponse.to_dict()}.
    """
    output = []
    for sub in submissions:
        sid    = sub.get("student_id", "unknown")
        answer = sub.get("answer", "")
        logger.info(f"Batch grading student: {sid}")
        result = grade(answer, model_answer, rubric, config=config)
        output.append({"student_id": sid, "result": result.to_dict()})
    return output


# ---------------------------------------------------------------------------
# Pretty explanation table (CLI helper)
# ---------------------------------------------------------------------------

def explain(response: GradingResponse) -> str:
    """
    Render a human-readable table explaining the grading result.
    Useful for CLI demo output.
    """
    div = "─" * 72
    lines = [
        "",
        div,
        f"  GRADE: {response.grade}  |  {response.grade_label}",
        f"  TOTAL: {response.total_marks} / {response.max_total}  "
        f"({response.percentage}%)  |  "
        f"Overall similarity: {response.holistic_similarity:.2%}",
        div,
        f"  {'Criterion':<20} {'Score':>6} {'Max':>5} {'Sim':>6}  Confidence",
        div,
    ]
    for b in response.breakdown:
        lines.append(
            f"  {b['criteria'].title():<20} "
            f"{b['score']:>6.2f} "
            f"{b['max_marks']:>5.1f} "
            f"{b['similarity']:>6.2%}  "
            f"{b['confidence']}"
        )
    lines += [div, "", "  Feedback:", ""]
    for line in response.feedback.splitlines():
        lines.append(f"  {line}")
    lines.append(div)
    return "\n".join(lines)
