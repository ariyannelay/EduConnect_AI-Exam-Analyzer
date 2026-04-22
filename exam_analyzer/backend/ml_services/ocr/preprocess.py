"""
preprocess.py — Image preprocessing utilities for OCR pipeline.

Handles:
  - Grayscale conversion
  - Adaptive thresholding / binarization
  - Denoising & deskewing
  - PDF → image conversion (via pdf2image)
"""

import os
import re
import io
import logging
from pathlib import Path
from typing import List, Union

import cv2
import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# PDF → Images
# ---------------------------------------------------------------------------

def pdf_to_images(pdf_path: str, dpi: int = 300) -> List[np.ndarray]:
    """Convert every page of a PDF to an OpenCV-compatible numpy array."""
    try:
        from pdf2image import convert_from_path  # lazy import
    except ImportError:
        raise ImportError(
            "pdf2image is required for PDF support. "
            "Install it with:  pip install pdf2image\n"
            "Also install poppler: https://poppler.freedesktop.org/"
        )

    pil_pages = convert_from_path(pdf_path, dpi=dpi)
    images = []
    for page in pil_pages:
        img_array = np.array(page.convert("RGB"))
        images.append(cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR))
    logger.info(f"PDF '{pdf_path}' converted to {len(images)} page(s).")
    return images


# ---------------------------------------------------------------------------
# Core Pre-processing Steps
# ---------------------------------------------------------------------------

def load_image(source: Union[str, bytes, np.ndarray]) -> np.ndarray:
    """
    Load an image from a file path, raw bytes, or an already-decoded ndarray.
    Returns a BGR OpenCV image.
    """
    if isinstance(source, np.ndarray):
        return source

    if isinstance(source, (bytes, bytearray)):
        arr = np.frombuffer(source, dtype=np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if img is None:
            raise ValueError("Could not decode image from bytes.")
        return img

    path = str(source)
    if not os.path.exists(path):
        raise FileNotFoundError(f"Image not found: {path}")

    img = cv2.imread(path)
    if img is None:
        raise ValueError(f"OpenCV could not read image at: {path}")
    return img


def to_grayscale(img: np.ndarray) -> np.ndarray:
    """Convert BGR image to grayscale."""
    if len(img.shape) == 2:
        return img
    return cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)


def denoise(gray: np.ndarray) -> np.ndarray:
    """Apply non-local means denoising for scanned / noisy images."""
    return cv2.fastNlMeansDenoising(gray, h=10, templateWindowSize=7, searchWindowSize=21)


def binarize(gray: np.ndarray, adaptive: bool = True) -> np.ndarray:
    """
    Binarize (threshold) a grayscale image.
    adaptive=True → Adaptive Gaussian thresholding (better for uneven lighting).
    adaptive=False → Otsu's global binarization.
    """
    if adaptive:
        return cv2.adaptiveThreshold(
            gray, 255,
            cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY,
            blockSize=31,
            C=10,
        )
    _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return binary


def deskew(gray: np.ndarray) -> np.ndarray:
    """
    Detect and correct the skew angle of a scanned page.
    Works by finding the dominant angle of foreground text blobs.
    """
    coords = np.column_stack(np.where(gray < 128))  # dark pixels
    if len(coords) < 5:
        return gray

    angle = cv2.minAreaRect(coords)[-1]  # degrees

    if angle < -45:
        angle = -(90 + angle)
    else:
        angle = -angle

    if abs(angle) < 0.5:  # negligible skew
        return gray

    h, w = gray.shape
    center = (w // 2, h // 2)
    M = cv2.getRotationMatrix2D(center, angle, 1.0)
    rotated = cv2.warpAffine(
        gray, M, (w, h),
        flags=cv2.INTER_CUBIC,
        borderMode=cv2.BORDER_REPLICATE,
    )
    logger.debug(f"Deskewed image by {angle:.2f}°")
    return rotated


def scale_image(img: np.ndarray, target_width: int = 1800) -> np.ndarray:
    """Upscale small images to improve OCR accuracy."""
    h, w = img.shape[:2]
    if w >= target_width:
        return img
    scale = target_width / w
    new_h = int(h * scale)
    return cv2.resize(img, (target_width, new_h), interpolation=cv2.INTER_LANCZOS4)


# ---------------------------------------------------------------------------
# Full Pre-processing Pipeline
# ---------------------------------------------------------------------------

def preprocess_image(
    source: Union[str, bytes, np.ndarray],
    adaptive_threshold: bool = True,
    do_deskew: bool = True,
    do_denoise: bool = True,
    upscale: bool = True,
) -> np.ndarray:
    """
    Full preprocessing pipeline.
    Returns a binarized, denoised, deskewed grayscale image ready for OCR.
    """
    img = load_image(source)

    if upscale:
        img = scale_image(img)

    gray = to_grayscale(img)

    if do_denoise:
        gray = denoise(gray)

    if do_deskew:
        gray = deskew(gray)

    binary = binarize(gray, adaptive=adaptive_threshold)
    return binary


def preprocess_pdf(pdf_path: str, **kwargs) -> List[np.ndarray]:
    """Convert PDF to images and preprocess each page."""
    raw_pages = pdf_to_images(pdf_path)
    return [preprocess_image(page, **kwargs) for page in raw_pages]


# ---------------------------------------------------------------------------
# Text Cleaning Utilities
# ---------------------------------------------------------------------------

_NOISE_PATTERN = re.compile(
    r"[^\w\s.,;:!?()\'\"-]|"   # remove non-standard punctuation / symbols
    r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]"  # control characters
)


def clean_text(raw: str) -> str:
    """
    Clean raw OCR output:
      - Strip control characters & stray symbols
      - Collapse repeated whitespace / blank lines
      - Strip leading/trailing whitespace
    Returns cleaned text string.
    """
    text = _NOISE_PATTERN.sub(" ", raw)
    text = re.sub(r" {2,}", " ", text)          # collapse spaces
    text = re.sub(r"\n{3,}", "\n\n", text)      # collapse blank lines
    text = text.strip()
    return text
