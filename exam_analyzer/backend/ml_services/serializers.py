"""
serializers.py — DRF serializers for the grading pipeline API.
"""
from rest_framework import serializers


class RubricItemSerializer(serializers.Serializer):
    criteria = serializers.CharField(max_length=200)
    marks    = serializers.FloatField(min_value=0.01)
    hint     = serializers.CharField(required=False, allow_blank=True, default="")


class GradeImageSerializer(serializers.Serializer):
    """POST /api/ml/grade-image/ — upload an answer sheet image or PDF."""
    file         = serializers.FileField(
        help_text="Answer sheet image (jpg/png) or scanned PDF."
    )
    model_answer = serializers.CharField(
        help_text="The model / reference answer text."
    )
    rubric       = RubricItemSerializer(
        many=True, required=False,
        help_text="Optional rubric criteria list."
    )
    max_marks    = serializers.FloatField(
        required=False, default=10.0, min_value=0.1,
        help_text="Max marks when no rubric is supplied (default 10)."
    )
    ocr_engine   = serializers.ChoiceField(
        choices=["auto", "easyocr", "tesseract", "trocr"],
        required=False, default="auto",
        help_text="OCR engine to use (default: auto-detect best available)."
    )


class GradeTextSerializer(serializers.Serializer):
    """POST /api/ml/grade-text/ — submit text directly (no OCR)."""
    student_answer = serializers.CharField(
        help_text="The student's written answer (plain text)."
    )
    model_answer   = serializers.CharField(
        help_text="The model / reference answer text."
    )
    rubric         = RubricItemSerializer(
        many=True, required=False,
        help_text="Optional rubric criteria list."
    )
    max_marks      = serializers.FloatField(
        required=False, default=10.0, min_value=0.1
    )


class PipelineResultSerializer(serializers.Serializer):
    """Read serializer — shapes the pipeline output for API responses."""
    status           = serializers.CharField()
    extracted_text   = serializers.CharField()
    raw_text         = serializers.CharField()
    ocr_confidence   = serializers.FloatField()
    ocr_engine       = serializers.CharField()
    similarity       = serializers.FloatField()
    matched_concepts = serializers.ListField(child=serializers.CharField())
    missing_concepts = serializers.ListField(child=serializers.CharField())
    marks            = serializers.FloatField()
    max_marks        = serializers.FloatField()
    percentage       = serializers.FloatField()
    grade            = serializers.CharField()
    grade_label      = serializers.CharField()
    breakdown        = serializers.ListField(child=serializers.DictField())
    feedback         = serializers.CharField()
    warnings         = serializers.ListField(child=serializers.CharField())
    timing_ms        = serializers.DictField(child=serializers.FloatField())
