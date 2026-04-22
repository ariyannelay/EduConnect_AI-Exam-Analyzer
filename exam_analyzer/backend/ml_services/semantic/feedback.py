"""
feedback.py — Human-readable feedback generation based on evaluation scores.

Produces:
  - A qualitative verdict (Excellent / Good / Partial / Poor)
  - Specific guidance on missing concepts
  - Encouragement for partial understanding
"""

from __future__ import annotations

from typing import List


# ---------------------------------------------------------------------------
# Thresholds
# ---------------------------------------------------------------------------

EXCELLENT_THRESHOLD = 0.82
GOOD_THRESHOLD      = 0.65
PARTIAL_THRESHOLD   = 0.42


# ---------------------------------------------------------------------------
# Verdict
# ---------------------------------------------------------------------------

def _verdict(similarity_score: float) -> tuple[str, str]:
    """Return (label, emoji) for the score."""
    if similarity_score >= EXCELLENT_THRESHOLD:
        return "Excellent", "🌟"
    elif similarity_score >= GOOD_THRESHOLD:
        return "Good", "✅"
    elif similarity_score >= PARTIAL_THRESHOLD:
        return "Partial Understanding", "⚠️"
    else:
        return "Poor", "❌"


# ---------------------------------------------------------------------------
# Main feedback generator
# ---------------------------------------------------------------------------

def generate_feedback(
    similarity_score: float,
    matched_concepts: List[str],
    missing_concepts: List[str],
    sentence_coverage: float = 0.0,
) -> str:
    """
    Compose a concise, student-facing feedback string.

    Args:
        similarity_score:  Holistic cosine similarity (0-1).
        matched_concepts:  Keywords the student covered.
        missing_concepts:  Keywords missing from the student's answer.
        sentence_coverage: Fraction of model sentences covered (0-1).

    Returns:
        Multi-line feedback string.
    """
    verdict, icon = _verdict(similarity_score)
    pct = round(similarity_score * 100, 1)
    lines: List[str] = []

    # ── Header ──────────────────────────────────────────────────────────
    lines.append(f"{icon} {verdict} — Semantic similarity: {pct}%")

    # ── Concept Section ──────────────────────────────────────────────────
    if matched_concepts:
        joined = ", ".join(matched_concepts[:8])
        lines.append(f"✔ Concepts covered: {joined}.")

    if missing_concepts:
        joined = ", ".join(missing_concepts[:6])
        lines.append(f"✘ Concepts to add: {joined}.")

    # ── Sentence coverage note ────────────────────────────────────────────
    if sentence_coverage > 0:
        cov_pct = round(sentence_coverage * 100)
        lines.append(f"ℹ Sentence-level coverage of model answer: {cov_pct}%.")

    # ── Qualitative guidance ─────────────────────────────────────────────
    if similarity_score >= EXCELLENT_THRESHOLD:
        lines.append(
            "Your answer closely mirrors the model answer in both meaning and key concepts. "
            "Excellent work!"
        )
    elif similarity_score >= GOOD_THRESHOLD:
        lines.append(
            "Your answer captures the core idea well. "
            "Expanding on the missing concepts above would make it complete."
        )
    elif similarity_score >= PARTIAL_THRESHOLD:
        lines.append(
            "You show partial understanding. "
            "Focus on addressing the missing concepts and providing more detail."
        )
    else:
        lines.append(
            "Your answer needs significant improvement. "
            "Review the topic, especially the missing concepts listed above."
        )

    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Grade suggestion (optional utility)
# ---------------------------------------------------------------------------

def similarity_to_grade(
    similarity_score: float,
    max_marks: float = 10.0,
    leniency: float = 1.1,
) -> float:
    """
    Convert a similarity score to a suggested mark.

    leniency > 1.0 gives extra credit for near-perfect answers and
    softens the curve slightly for partial answers — realistic for
    open-ended academic marking.

    Returns mark clamped to [0, max_marks].
    """
    raw = similarity_score ** (1 / leniency) * max_marks
    return round(min(max(raw, 0.0), max_marks), 2)
