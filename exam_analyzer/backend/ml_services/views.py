"""
views.py — Django REST Framework views for the ML pipeline API.

Endpoints
---------
POST /api/ml/grade-image/   Upload answer sheet image/PDF → full pipeline
POST /api/ml/grade-text/    Submit text directly → semantic + grading (no OCR)
GET  /api/ml/health/        Liveness check + installed engine report
"""

from __future__ import annotations

import logging
import os
import tempfile

from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import GradeImageSerializer, GradeTextSerializer

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _import_pipeline():
    from ml_services.pipeline import run_pipeline, run_pipeline_text  # type: ignore
    return run_pipeline, run_pipeline_text


def _engine_status() -> dict:
    """Return which ML engines / libraries are available."""
    engines: dict = {}
    for lib, key in [
        ("easyocr",              "easyocr"),
        ("pytesseract",          "tesseract"),
        ("transformers",         "trocr (transformers)"),
        ("sentence_transformers","sentence-transformers"),
        ("cv2",                  "opencv"),
        ("pdf2image",            "pdf2image"),
    ]:
        try:
            __import__(lib)
            engines[key] = "available"
        except ImportError:
            engines[key] = "not installed"
    return engines


def _save_upload(file_obj) -> str:
    """Save an uploaded file to a temp path and return the path."""
    suffix = os.path.splitext(file_obj.name)[-1].lower() or ".tmp"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        for chunk in file_obj.chunks():
            tmp.write(chunk)
        return tmp.name


# ---------------------------------------------------------------------------
# Views
# ---------------------------------------------------------------------------

class GradeImageView(APIView):
    """
    POST /api/ml/grade-image/

    Accepts multipart/form-data:
      - file         : answer sheet image (jpg/png) or scanned PDF
      - model_answer : reference answer text
      - rubric       : JSON array of criteria (optional)
      - max_marks    : float (optional, default 10)
      - ocr_engine   : "auto"|"easyocr"|"tesseract"|"trocr" (optional)

    Returns the full pipeline result JSON.
    """
    parser_classes  = [MultiPartParser, FormParser]
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        import json

        # ── Parse & validate input ──────────────────────────────────────
        # rubric arrives as a JSON string in multipart; decode it first.
        data = request.data.copy()
        if "rubric" in data and isinstance(data["rubric"], str):
            try:
                data["rubric"] = json.loads(data["rubric"])
            except json.JSONDecodeError:
                return Response(
                    {"error": "Invalid JSON in 'rubric' field."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        serializer = GradeImageSerializer(data=data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        v            = serializer.validated_data
        file_obj     = v["file"]
        model_answer = v["model_answer"]
        rubric       = v.get("rubric") or []
        max_marks    = v.get("max_marks", 10.0)
        ocr_engine   = v.get("ocr_engine", "auto")

        # ── Save upload to temp file ────────────────────────────────────
        tmp_path = None
        try:
            tmp_path = _save_upload(file_obj)
            logger.info(f"[GradeImageView] Processing file: {tmp_path}")

            run_pipeline, _ = _import_pipeline()
            result = run_pipeline(
                source       = tmp_path,
                model_answer = model_answer,
                rubric       = rubric if rubric else None,
                ocr_engine   = ocr_engine,
                max_marks    = max_marks,
            )

        except FileNotFoundError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            logger.error(f"[GradeImageView] Pipeline error: {exc}", exc_info=True)
            return Response(
                {"error": f"Pipeline failed: {exc}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        finally:
            # Always clean up temp file
            if tmp_path and os.path.exists(tmp_path):
                try:
                    os.unlink(tmp_path)
                except OSError:
                    pass

        http_status = (
            status.HTTP_200_OK
            if result.status in ("ok", "partial")
            else status.HTTP_422_UNPROCESSABLE_ENTITY
        )
        return Response(result.to_dict(), status=http_status)


class GradeTextView(APIView):
    """
    POST /api/ml/grade-text/

    Accepts JSON:
      {
        "student_answer": "...",
        "model_answer":   "...",
        "rubric":         [...],   // optional
        "max_marks":      10.0     // optional
      }

    Returns the pipeline result JSON (OCR stage is skipped).
    """
    parser_classes     = [JSONParser, FormParser]
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = GradeTextSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        v              = serializer.validated_data
        student_answer = v["student_answer"]
        model_answer   = v["model_answer"]
        rubric         = v.get("rubric") or []
        max_marks      = v.get("max_marks", 10.0)

        try:
            _, run_pipeline_text = _import_pipeline()
            result = run_pipeline_text(
                student_text = student_answer,
                model_answer = model_answer,
                rubric       = rubric if rubric else None,
                max_marks    = max_marks,
            )
        except Exception as exc:
            logger.error(f"[GradeTextView] Pipeline error: {exc}", exc_info=True)
            return Response(
                {"error": f"Pipeline failed: {exc}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        http_status = (
            status.HTTP_200_OK
            if result.status in ("ok", "partial")
            else status.HTTP_422_UNPROCESSABLE_ENTITY
        )
        return Response(result.to_dict(), status=http_status)


class MLHealthView(APIView):
    """
    GET /api/ml/health/

    Returns liveness status and which ML engines are installed.
    Does NOT require authentication (useful for infra health checks).
    """
    permission_classes = []

    def get(self, request, *args, **kwargs):
        return Response({
            "status":  "ok",
            "service": "AI Exam Analyzer — ML Pipeline",
            "engines": _engine_status(),
        })
