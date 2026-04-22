"""
evaluation_engine.py — AI-assisted exam evaluation pipeline.

Combines:
  - OCR / handwriting extraction       (ml_services.ocr)
  - Semantic similarity scoring        (ml_services.semantic)
  - Rubric-based AI grading            (ml_services.grading)
"""

import logging
from typing import Any, Dict, Optional

logger = logging.getLogger(__name__)


class EvaluationEngine:
    """
    Core evaluation pipeline.

    Steps:
      1. extract_text()        → OCR via ml_services.ocr.ocr_service
      2. evaluate_semantic()   → semantic similarity via ml_services.semantic
      3. grade_with_rubric()   → rubric-based AI grading via ml_services.grading
      4. suggest_marks()       → convert similarity to a mark
      5. evaluate()            → full OCR + semantic + rubric pipeline from a file
    """

    # ------------------------------------------------------------------
    # Step 1: Text Extraction (OCR)
    # ------------------------------------------------------------------

    @staticmethod
    def extract_text(file_path: str, engine: str = "auto") -> Dict[str, Any]:
        """
        Extract text from an answer-sheet image or scanned PDF.

        Returns:
          {
            "raw_text": str,
            "clean_text": str,
            "confidence_score": float,
            "engine": str,
            "page_count": int,
          }
        """
        try:
            from ml_services.ocr.ocr_service import extract  # type: ignore
            result = extract(file_path, engine=engine)
            logger.info(
                f"OCR complete — engine={result['engine']}, "
                f"pages={result['page_count']}, "
                f"confidence={result['confidence_score']:.2%}"
            )
            return result
        except ImportError:
            logger.warning("OCR module not available — returning simulated text.")
            return {
                "raw_text": "Simulated extracted text from the answer sheet.",
                "clean_text": "Simulated extracted text from the answer sheet.",
                "confidence_score": 0.0,
                "engine": "none",
                "page_count": 1,
            }
        except Exception as exc:
            logger.error(f"OCR failed: {exc}", exc_info=True)
            return {
                "raw_text": "",
                "clean_text": "",
                "confidence_score": 0.0,
                "engine": "error",
                "page_count": 0,
                "error": str(exc),
            }

    # ------------------------------------------------------------------
    # Step 2: Semantic Evaluation (text → text)
    # ------------------------------------------------------------------

    @staticmethod
    def evaluate_semantic(
        student_answer: str,
        model_answer: str,
    ) -> Dict[str, Any]:
        """
        Compare student and model answers semantically using
        sentence-transformers (cosine similarity + concept matching).

        Returns:
          {
            "similarity_score": float,        ← 0-1
            "matched_concepts": [str, ...],
            "missing_concepts": [str, ...],
            "partial_scores": {
                "sentence_coverage": float,
                "mean_sentence_sim": float,
                "concept_coverage":  float,
            },
            "feedback": str,
          }
        """
        try:
            from ml_services.semantic.similarity import evaluate_answer  # type: ignore
            result = evaluate_answer(student_answer, model_answer)
            logger.info(
                f"Semantic eval complete — "
                f"similarity={result['similarity_score']:.4f}"
            )
            return result
        except ImportError:
            logger.warning(
                "Semantic module not available — falling back to heuristic."
            )
            # Graceful degradation: word-overlap score
            student_words = set(student_answer.lower().split())
            model_words   = set(model_answer.lower().split())
            overlap = len(student_words & model_words)
            score = round(overlap / len(model_words), 4) if model_words else 0.0
            return {
                "similarity_score": score,
                "matched_concepts": [],
                "missing_concepts": [],
                "partial_scores": {
                    "sentence_coverage": 0.0,
                    "mean_sentence_sim": 0.0,
                    "concept_coverage": 0.0,
                },
                "feedback": f"Heuristic similarity: {score * 100:.1f}% (semantic module unavailable).",
            }
        except Exception as exc:
            logger.error(f"Semantic evaluation failed: {exc}", exc_info=True)
            return {
                "similarity_score": 0.0,
                "matched_concepts": [],
                "missing_concepts": [],
                "partial_scores": {},
                "feedback": f"Evaluation error: {exc}",
                "error": str(exc),
            }

    # ------------------------------------------------------------------
    # Step 3: Rubric-based Grading
    # ------------------------------------------------------------------

    @staticmethod
    def grade_with_rubric(
        student_answer: str,
        model_answer: str,
        rubric: list,
    ) -> dict:
        """
        Grade a student answer against a model answer using a structured rubric.

        Args:
            student_answer: The student's written text.
            model_answer:   The reference answer.
            rubric:         List of dicts:
                              [{"criteria": str, "marks": float}, …]

        Returns:
          {
            "total_marks":         float,
            "max_total":           float,
            "percentage":          float,
            "grade":               str,
            "grade_label":         str,
            "breakdown":           [{criteria, score, max_marks, similarity, …}, …],
            "feedback":            str,
            "holistic_similarity": float,
          }
        """
        try:
            from ml_services.grading.grader import grade  # type: ignore
            result = grade(student_answer, model_answer, rubric)
            logger.info(
                f"Rubric grading complete — "
                f"{result.total_marks}/{result.max_total} "
                f"({result.percentage}%) [{result.grade}]"
            )
            return result.to_dict()
        except ImportError:
            logger.warning("Grading module not available — falling back to semantic scoring.")
            sem = EvaluationEngine.evaluate_semantic(student_answer, model_answer)
            max_total = sum(c.get("marks", 0) for c in rubric)
            awarded = round(sem["similarity_score"] * max_total, 2)
            return {
                "total_marks":         awarded,
                "max_total":           max_total,
                "percentage":          round(awarded / max_total * 100, 1) if max_total else 0.0,
                "grade":               "N/A",
                "grade_label":         "Fallback",
                "breakdown":           [],
                "feedback":            sem.get("feedback", ""),
                "holistic_similarity": sem["similarity_score"],
            }
        except Exception as exc:
            logger.error(f"Rubric grading failed: {exc}", exc_info=True)
            return {
                "total_marks": 0.0,
                "max_total":   sum(c.get("marks", 0) for c in rubric),
                "percentage":  0.0,
                "grade":       "F",
                "grade_label": "Error",
                "breakdown":   [],
                "feedback":    f"Grading error: {exc}",
                "holistic_similarity": 0.0,
                "error":       str(exc),
            }

    # ------------------------------------------------------------------
    # Step 4: Mark Suggestion
    # ------------------------------------------------------------------

    @staticmethod
    def suggest_marks(
        student_text: str,
        rubric_text: str,
        max_marks: float,
        use_semantic: bool = True,
        use_clean: bool = True,
    ) -> float:
        """
        Suggest a mark for a student answer.

        Tries semantic similarity first; falls back to word-overlap heuristic.

        Args:
            student_text: Plain string or OCR result dict.
            rubric_text:  Model/rubric answer text.
            max_marks:    Maximum marks for the question.
            use_semantic: Prefer sentence-transformer scoring when available.
            use_clean:    If student_text is a dict, prefer the clean_text field.

        Returns:
            Suggested mark (float, rounded to 2 dp).
        """
        if isinstance(student_text, dict):
            student_text = student_text.get("clean_text" if use_clean else "raw_text", "")

        if use_semantic:
            try:
                from ml_services.semantic.feedback import similarity_to_grade  # type: ignore
                sem = EvaluationEngine.evaluate_semantic(student_text, rubric_text)
                return similarity_to_grade(sem["similarity_score"], max_marks=max_marks)
            except Exception as exc:
                logger.warning(f"Semantic marks failed, falling back: {exc}")

        # Word-overlap fallback
        student_words = set(student_text.lower().split())
        rubric_words  = set(rubric_text.lower().split())
        if not rubric_words:
            return 0.0
        overlap = len(student_words & rubric_words)
        score_ratio = min(overlap / len(rubric_words), 1.0)
        return round(score_ratio * max_marks, 2)

    # ------------------------------------------------------------------
    # Step 4: Full Pipeline (file → evaluation)
    # ------------------------------------------------------------------

    @staticmethod
    def evaluate(
        file_path: str,
        rubric_text: str,
        max_marks: float,
        ocr_engine: str = "auto",
        use_semantic: bool = True,
        rubric: list | None = None,
    ) -> Dict[str, Any]:
        """
        Full pipeline: OCR → semantic evaluation → rubric grading → mark suggestion.

        Returns:
          {
            "ocr_result":      { raw_text, clean_text, confidence_score, engine, page_count },
            "semantic_result": { similarity_score, matched_concepts, missing_concepts,
                                 partial_scores, feedback },
            "grading_result":  { total_marks, max_total, percentage, grade, breakdown, … }
                               (only present when rubric is supplied),
            "suggested_marks": float,
            "max_marks":       float,
          }
        """
        ocr_result = EvaluationEngine.extract_text(file_path, engine=ocr_engine)
        student_text = ocr_result.get("clean_text", "")

        semantic_result = EvaluationEngine.evaluate_semantic(student_text, rubric_text)

        suggested = EvaluationEngine.suggest_marks(
            student_text,
            rubric_text,
            max_marks,
            use_semantic=use_semantic,
        )

        output: Dict[str, Any] = {
            "ocr_result":     ocr_result,
            "semantic_result": semantic_result,
            "suggested_marks": suggested,
            "max_marks":       max_marks,
        }

        if rubric:
            output["grading_result"] = EvaluationEngine.grade_with_rubric(
                student_text, rubric_text, rubric
            )

        return output
