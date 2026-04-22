"""
test_script.py — Demo / test runner for the OCR module.

Usage:
    python test_script.py                          # generates a synthetic test image
    python test_script.py path/to/image.jpg        # test with your own image
    python test_script.py path/to/scan.pdf         # test with a scanned PDF
    python test_script.py --engine tesseract ...   # choose engine explicitly

Engines: easyocr (default) | tesseract | trocr | auto
"""

import argparse
import json
import logging
import os
import sys
import textwrap
from pathlib import Path

# Make sure the package root is on the path when running standalone
_HERE = Path(__file__).resolve().parent
_ML_ROOT = _HERE.parent.parent  # …/backend
sys.path.insert(0, str(_ML_ROOT.parent))  # project root

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s | %(name)s | %(message)s",
)

# ---------------------------------------------------------------------------
# Synthetic test-image generator (no external test file required)
# ---------------------------------------------------------------------------

def _create_synthetic_image(out_path: str = "/tmp/ocr_test_sample.png") -> str:
    """
    Draw a page of 'handwritten-style' text using PIL and save it as PNG.
    Requires only Pillow (already a dependency).
    """
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        raise ImportError("Pillow required: pip install Pillow")

    sample_text = textwrap.dedent("""\
        Question 1: What is Machine Learning?
        Machine Learning is a branch of artificial intelligence
        that enables systems to learn from data and improve
        over time without being explicitly programmed.

        Question 2: List two supervised learning algorithms.
        1. Linear Regression
        2. Decision Tree

        Question 3: Define Overfitting.
        Overfitting occurs when a model learns the training data
        too well, including noise, and performs poorly on new data.
    """)

    W, H = 900, 500
    img = Image.new("RGB", (W, H), color=(255, 255, 245))
    draw = ImageDraw.Draw(img)

    # Try to load a system font; fall back to default
    font = ImageFont.load_default()
    try:
        # Works on Windows with fonts installed
        font = ImageFont.truetype("arial.ttf", size=18)
    except Exception:
        pass

    draw.text((30, 30), sample_text, fill=(20, 20, 20), font=font)

    # Save to a temp location in the project if /tmp doesn't exist (Windows)
    if not os.path.exists("/tmp"):
        out_path = str(_HERE / "ocr_test_sample.png")

    img.save(out_path)
    print(f"[✓] Synthetic test image saved → {out_path}")
    return out_path


# ---------------------------------------------------------------------------
# Pretty printer
# ---------------------------------------------------------------------------

def _print_result(result: dict) -> None:
    divider = "─" * 60
    print(f"\n{divider}")
    print(f"  ENGINE          : {result['engine']}")
    print(f"  PAGES           : {result['page_count']}")
    print(f"  CONFIDENCE      : {result['confidence_score']:.2%}")
    print(divider)
    print("\n📄 RAW TEXT:\n")
    print(textwrap.indent(result["raw_text"] or "(empty)", "  "))
    print(f"\n{divider}")
    print("\n✨ CLEAN TEXT:\n")
    print(textwrap.indent(result["clean_text"] or "(empty)", "  "))
    print(f"\n{divider}")
    print("\n📦 JSON OUTPUT:\n")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    print(divider)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(
        description="OCR Service — Exam Analyzer demo",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=textwrap.dedent("""
        Examples:
          python test_script.py
          python test_script.py my_answer_sheet.jpg
          python test_script.py exam_scan.pdf --engine tesseract
          python test_script.py handwriting.png --engine trocr
        """),
    )
    parser.add_argument(
        "source",
        nargs="?",
        default=None,
        help="Path to an image (jpg/png) or scanned PDF. "
             "Leave blank to auto-generate a synthetic test image.",
    )
    parser.add_argument(
        "--engine",
        choices=["easyocr", "tesseract", "trocr", "auto"],
        default="auto",
        help="OCR engine to use (default: auto-detect best available).",
    )
    parser.add_argument(
        "--no-preprocess",
        action="store_true",
        help="Skip image preprocessing (pass raw image to OCR).",
    )
    parser.add_argument(
        "--dpi",
        type=int,
        default=300,
        help="DPI for PDF rendering (default: 300).",
    )
    args = parser.parse_args()

    # Delayed import so errors surface clearly
    try:
        from ml_services.ocr.ocr_service import extract
    except ImportError:
        # Running directly from inside the ocr/ folder
        from ocr_service import extract  # type: ignore

    source = args.source
    if source is None:
        print("[INFO] No source provided — generating synthetic test image…")
        source = _create_synthetic_image()

    if not os.path.exists(source):
        print(f"[ERROR] File not found: {source}")
        sys.exit(1)

    print(f"\n[INFO] Processing: {source}")
    print(f"[INFO] Engine   : {args.engine}")
    print(f"[INFO] Preprocess: {not args.no_preprocess}\n")

    result = extract(
        source,
        engine=args.engine,
        preprocess=not args.no_preprocess,
        pdf_dpi=args.dpi,
    )

    _print_result(result)


if __name__ == "__main__":
    main()
