"""
utils.py — Shared utilities for the grading module.

Provides:
  - RubricCriteria  dataclass  (validated rubric item)
  - GradingResult   dataclass  (per-criteria output)
  - parse_rubric()             validate & parse raw rubric dicts
  - normalize_score()          clamp + round to 2 dp
  - grade_band()               convert 0-1 ratio → letter / label
  - weighted_average()         weighted mean of ratio scores
"""

from __future__ import annotations

import re
import string
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Tuple


# ---------------------------------------------------------------------------
# Dataclasses
# ---------------------------------------------------------------------------

@dataclass
class RubricCriteria:
    """A single rubric criterion with its label and max marks."""
    criteria: str           # e.g. "definition"
    marks: float            # max marks for this criterion
    hint: Optional[str] = None  # optional guiding phrase for scoring

    def __post_init__(self) -> None:
        if not self.criteria or not self.criteria.strip():
            raise ValueError("Rubric criteria label cannot be empty.")
        if self.marks <= 0:
            raise ValueError(
                f"Marks for '{self.criteria}' must be > 0, got {self.marks}."
            )
        self.criteria = self.criteria.strip().lower()


@dataclass
class GradingResult:
    """Scored result for a single rubric criterion."""
    criteria: str
    max_marks: float
    score: float                     # awarded marks (0 … max_marks)
    similarity: float                # raw cosine similarity (0-1)
    confidence: str                  # "high" | "medium" | "low"
    evidence: List[str] = field(default_factory=list)   # matched phrases
    reasoning: str = ""              # explanation sentence

    @property
    def ratio(self) -> float:
        return self.score / self.max_marks if self.max_marks else 0.0

    def to_dict(self) -> Dict[str, Any]:
        return {
            "criteria":   self.criteria,
            "score":      self.score,
            "max_marks":  self.max_marks,
            "similarity": round(self.similarity, 4),
            "confidence": self.confidence,
            "evidence":   self.evidence,
            "reasoning":  self.reasoning,
        }


# ---------------------------------------------------------------------------
# Parsing & validation
# ---------------------------------------------------------------------------

def parse_rubric(raw: List[Dict[str, Any]]) -> List[RubricCriteria]:
    """
    Validate and parse a list of raw rubric dicts into RubricCriteria objects.

    Each dict must have:
      - "criteria": str
      - "marks":    int | float

    Optionally:
      - "hint": str   (guiding phrase used when scoring the criterion)
    """
    if not raw:
        raise ValueError("Rubric cannot be empty.")

    parsed = []
    for i, item in enumerate(raw):
        if not isinstance(item, dict):
            raise TypeError(f"Rubric item {i} must be a dict, got {type(item)}.")
        if "criteria" not in item:
            raise KeyError(f"Rubric item {i} missing 'criteria' key.")
        if "marks" not in item:
            raise KeyError(f"Rubric item {i} missing 'marks' key.")
        try:
            marks = float(item["marks"])
        except (ValueError, TypeError):
            raise ValueError(f"'marks' for item {i} must be numeric, got {item['marks']!r}.")

        parsed.append(
            RubricCriteria(
                criteria=item["criteria"],
                marks=marks,
                hint=item.get("hint"),
            )
        )
    return parsed


# ---------------------------------------------------------------------------
# Score helpers
# ---------------------------------------------------------------------------

def normalize_score(raw_score: float, max_marks: float, precision: int = 2) -> float:
    """Clamp raw_score to [0, max_marks] and round to `precision` decimal places."""
    return round(min(max(raw_score, 0.0), max_marks), precision)


def grade_band(ratio: float) -> Tuple[str, str]:
    """
    Map a 0-1 ratio to (letter_grade, label).

    Thresholds follow a standard academic curve:
      ≥ 0.90 → A+ / Excellent
      ≥ 0.80 → A  / Very Good
      ≥ 0.70 → B  / Good
      ≥ 0.55 → C  / Satisfactory
      ≥ 0.40 → D  / Partial
            → F  / Insufficient
    """
    if ratio >= 0.90:
        return "A+", "Excellent"
    elif ratio >= 0.80:
        return "A", "Very Good"
    elif ratio >= 0.70:
        return "B", "Good"
    elif ratio >= 0.55:
        return "C", "Satisfactory"
    elif ratio >= 0.40:
        return "D", "Partial"
    else:
        return "F", "Insufficient"


def confidence_label(similarity: float) -> str:
    """Convert a similarity score to a confidence label."""
    if similarity >= 0.75:
        return "high"
    elif similarity >= 0.50:
        return "medium"
    else:
        return "low"


def weighted_average(scores: List[float], weights: List[float]) -> float:
    """
    Compute weighted mean of scores.
    scores and weights must be the same length.
    """
    if not scores or not weights or len(scores) != len(weights):
        return 0.0
    total_w = sum(weights)
    if total_w == 0:
        return 0.0
    return sum(s * w for s, w in zip(scores, weights)) / total_w


# ---------------------------------------------------------------------------
# Text helpers
# ---------------------------------------------------------------------------

_PUNCT = re.compile(r"[" + re.escape(string.punctuation) + r"]")
_STOP = frozenset(
    "a an the is are was were be been have has had do does did will would "
    "could should may might can cannot of in on at to for with by from and "
    "or but not so if this that these those it its we you he she they them "
    "i me my we our us your".split()
)


def extract_criterion_sentences(text: str, criterion: str) -> List[str]:
    """
    Heuristically find sentences in `text` most likely related to `criterion`.
    Returns up to 3 candidate sentences sorted by relevance (keyword overlap).
    """
    criterion_words = set(_PUNCT.sub(" ", criterion.lower()).split()) - _STOP
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if len(s.strip()) > 8]

    scored = []
    for sent in sentences:
        sent_words = set(_PUNCT.sub(" ", sent.lower()).split()) - _STOP
        overlap = len(criterion_words & sent_words)
        scored.append((overlap, sent))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [s for _, s in scored[:3] if _ > 0] or sentences[:2]
