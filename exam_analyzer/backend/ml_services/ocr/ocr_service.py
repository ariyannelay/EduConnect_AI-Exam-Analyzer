"""
ocr_service.py — Main OCR + Handwriting Recognition service.

Supports:
  - EasyOCR  (printed + handwritten text, multi-language capable)
  - Tesseract via pytesseract (printed text fallback)
  - TrOCR via HuggingFace Transformers (dedicated handwriting model)

Returns structured output:
  {
    "raw_text": <str>,
    "clean_text": <str>,
    "confidence_score": <float 0-1>,
    "engine": <str>,
    "page_count": <int>,
  }
"""

from __future__ import annotations

import logging
import os
import statistics
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional, Union

import cv2
import numpy as np

from .preprocess import (
    clean_text,
    preprocess_image,
    preprocess_pdf,
    pdf_to_images,
    load_image,
    to_grayscale,
)

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Type aliases
# ---------------------------------------------------------------------------
OCRResult = Dict[str, Any]
Engine = Literal["easyocr", "tesseract", "trocr", "auto"]

# ---------------------------------------------------------------------------
# Lazy model caches (avoid reloading on every call)
# ---------------------------------------------------------------------------
_EASYOCR_READER: Optional[Any] = None
_TROCR_PROCESSOR: Optional[Any] = None
_TROCR_MODEL: Optional[Any] = None


# ---------------------------------------------------------------------------
# Engine loaders
# ---------------------------------------------------------------------------

def _get_easyocr_reader(langs: List[str] = ["en"]):
    global _EASYOCR_READER
    if _EASYOCR_READER is None:
        try:
            import easyocr  # type: ignore
            logger.info("Loading EasyOCR reader (first run may download models)…")
            _EASYOCR_READER = easyocr.Reader(langs, gpu=False)
            logger.info("EasyOCR reader loaded.")
        except ImportError:
            raise ImportError(
                "EasyOCR not installed. Run:  pip install easyocr"
            )
    return _EASYOCR_READER


def _get_trocr_pipeline():
    global _TROCR_PROCESSOR, _TROCR_MODEL
    if _TROCR_MODEL is None:
        try:
            from transformers import TrOCRProcessor, VisionEncoderDecoderModel  # type: ignore
            from PIL import Image as PILImage  # type: ignore

            model_id = "microsoft/trocr-base-handwritten"
            logger.info(f"Loading TrOCR model '{model_id}' (first run downloads ~1 GB)…")
            _TROCR_PROCESSOR = TrOCRProcessor.from_pretrained(model_id)
            _TROCR_MODEL = VisionEncoderDecoderModel.from_pretrained(model_id)
            _TROCR_MODEL.eval()
            logger.info("TrOCR model loaded.")
        except ImportError:
            raise ImportError(
                "transformers (HuggingFace) not installed. "
                "Run:  pip install transformers torch Pillow"
            )
    return _TROCR_PROCESSOR, _TROCR_MODEL


# ---------------------------------------------------------------------------
# Per-engine extraction helpers
# ---------------------------------------------------------------------------

def _run_easyocr(image_bgr: np.ndarray) -> tuple[str, float]:
    """Run EasyOCR on a BGR image. Returns (text, avg_confidence)."""
    reader = _get_easyocr_reader()
    # EasyOCR works best on the original colour or grayscale image
    results = reader.readtext(image_bgr, detail=1, paragraph=False)
    # results: list of ([bbox], text, confidence)
    if not results:
        return "", 0.0

    texts = [r[1] for r in results]
    confidences = [float(r[2]) for r in results]
    raw = "\n".join(texts)
    avg_conf = statistics.mean(confidences) if confidences else 0.0
    return raw, avg_conf


def _run_tesseract(image_gray: np.ndarray) -> tuple[str, float]:
    """Run Tesseract on a grayscale image. Returns (text, confidence)."""
    try:
        import pytesseract  # type: ignore
    except ImportError:
        raise ImportError(
            "pytesseract not installed. Run:  pip install pytesseract\n"
            "Also install Tesseract OCR engine: https://github.com/tesseract-ocr/tesseract"
        )

    config = "--oem 3 --psm 6 -c preserve_interword_spaces=1"
    data = pytesseract.image_to_data(
        image_gray,
        config=config,
        output_type=pytesseract.Output.DICT,
    )

    words, confs = [], []
    for text, conf in zip(data["text"], data["conf"]):
        if int(conf) > 0 and text.strip():
            words.append(text.strip())
            confs.append(int(conf) / 100.0)

    raw = " ".join(words)
    avg_conf = statistics.mean(confs) if confs else 0.0
    return raw, avg_conf


def _run_trocr(image_bgr: np.ndarray) -> tuple[str, float]:
    """Run Microsoft TrOCR (handwriting model) on the image."""
    from PIL import Image as PILImage  # type: ignore
    import torch  # type: ignore

    processor, model = _get_trocr_pipeline()

    # Convert BGR → RGB PIL image
    rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    pil_img = PILImage.fromarray(rgb)

    pixel_values = processor(images=pil_img, return_tensors="pt").pixel_values
    with torch.no_grad():
        generated_ids = model.generate(pixel_values, max_new_tokens=512)

    text = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
    # TrOCR doesn't return per-token confidence directly; use 0.85 as placeholder
    return text, 0.85


# ---------------------------------------------------------------------------
# Auto-select engine
# ---------------------------------------------------------------------------

def _detect_best_engine() -> str:
    """Select the best available engine at runtime."""
    try:
        import easyocr  # noqa: F401
        return "easyocr"
    except ImportError:
        pass
    try:
        import pytesseract  # noqa: F401
        return "tesseract"
    except ImportError:
        pass
    try:
        import transformers  # noqa: F401
        return "trocr"
    except ImportError:
        pass
    raise RuntimeError(
        "No OCR engine available. Install at least one of:\n"
        "  pip install easyocr\n"
        "  pip install pytesseract   (+ Tesseract binary)\n"
        "  pip install transformers torch"
    )


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def extract_from_image(
    source: Union[str, bytes, np.ndarray],
    engine: Engine = "auto",
    preprocess: bool = True,
) -> OCRResult:
    """
    Extract text from a single image.

    Args:
        source:     File path (str), raw bytes, or numpy BGR array.
        engine:     'easyocr' | 'tesseract' | 'trocr' | 'auto'
        preprocess: Apply grayscale / denoise / threshold pipeline first.

    Returns:
        {
          "raw_text": str,
          "clean_text": str,
          "confidence_score": float,
          "engine": str,
          "page_count": 1,
        }
    """
    engine = engine if engine != "auto" else _detect_best_engine()

    # Always load original BGR for TrOCR / EasyOCR
    original_bgr = load_image(source)

    if preprocess:
        preprocessed = preprocess_image(original_bgr)  # → binary grayscale
    else:
        preprocessed = to_grayscale(original_bgr)

    logger.info(f"Running OCR engine: {engine}")

    if engine == "easyocr":
        raw_text, confidence = _run_easyocr(original_bgr)
    elif engine == "tesseract":
        raw_text, confidence = _run_tesseract(preprocessed)
    elif engine == "trocr":
        raw_text, confidence = _run_trocr(original_bgr)
    else:
        raise ValueError(f"Unknown engine: '{engine}'. Choose from: easyocr, tesseract, trocr, auto")

    cleaned = clean_text(raw_text)

    return {
        "raw_text": raw_text,
        "clean_text": cleaned,
        "confidence_score": round(confidence, 4),
        "engine": engine,
        "page_count": 1,
    }


def extract_from_pdf(
    pdf_path: str,
    engine: Engine = "auto",
    preprocess: bool = True,
    dpi: int = 300,
) -> OCRResult:
    """
    Extract text from all pages of a scanned PDF.

    Returns the same structure as extract_from_image, with page_count > 1
    and text joined page-by-page with page separators.
    """
    engine = engine if engine != "auto" else _detect_best_engine()

    # Get raw (un-preprocessed) BGR pages for colour-dependent engines
    raw_pages = pdf_to_images(pdf_path, dpi=dpi)
    n_pages = len(raw_pages)
    logger.info(f"PDF has {n_pages} page(s). Engine: {engine}")

    page_texts: List[str] = []
    page_confs: List[float] = []

    for page_idx, page_bgr in enumerate(raw_pages, start=1):
        logger.info(f"  Processing page {page_idx}/{n_pages}…")

        if preprocess:
            proc = preprocess_image(page_bgr)
        else:
            proc = to_grayscale(page_bgr)

        if engine == "easyocr":
            text, conf = _run_easyocr(page_bgr)
        elif engine == "tesseract":
            text, conf = _run_tesseract(proc)
        elif engine == "trocr":
            text, conf = _run_trocr(page_bgr)
        else:
            raise ValueError(f"Unknown engine: '{engine}'")

        page_texts.append(f"[Page {page_idx}]\n{text}")
        page_confs.append(conf)

    raw_text = "\n\n".join(page_texts)
    avg_conf = statistics.mean(page_confs) if page_confs else 0.0
    cleaned = clean_text(raw_text)

    return {
        "raw_text": raw_text,
        "clean_text": cleaned,
        "confidence_score": round(avg_conf, 4),
        "engine": engine,
        "page_count": n_pages,
    }


def extract(
    source: Union[str, bytes],
    engine: Engine = "auto",
    preprocess: bool = True,
    pdf_dpi: int = 300,
) -> OCRResult:
    """
    Smart dispatcher: detect file type and call the right extractor.

    Args:
        source:  File path (str/bytes) to an image (jpg/png) or scanned PDF.
        engine:  OCR engine to use. 'auto' picks the best available.

    Returns:
        Structured OCR result dict.
    """
    path = str(source)
    ext = Path(path).suffix.lower()

    if ext == ".pdf":
        return extract_from_pdf(path, engine=engine, preprocess=preprocess, dpi=pdf_dpi)
    elif ext in {".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".tif", ".webp"}:
        return extract_from_image(path, engine=engine, preprocess=preprocess)
    else:
        raise ValueError(
            f"Unsupported file type: '{ext}'. "
            "Accepted: .pdf, .jpg, .jpeg, .png, .bmp, .tiff, .webp"
        )
