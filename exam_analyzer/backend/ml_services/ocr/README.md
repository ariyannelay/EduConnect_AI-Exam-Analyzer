# ─────────────────────────────────────────────────────────────
# OCR Module — AI Exam Analyzer
# ─────────────────────────────────────────────────────────────

## Quick Start

### 1. Install dependencies

```bash
cd exam_analyzer/backend/ml_services/ocr
pip install -r requirements.txt
```

> **Windows — Tesseract binary** (if using the `tesseract` engine):
> Download from https://github.com/UB-Mannheim/tesseract/wiki and add to PATH.
>
> **Windows — Poppler** (if processing PDFs):
> Download from https://github.com/oschwartz10612/poppler-windows/releases, unzip, and add `bin/` to PATH.

### 2. Run the demo

```bash
# From the project root (exam_analyzer/)
python -m backend.ml_services.ocr.test_script

# OR from inside the ocr/ folder
cd backend/ml_services/ocr
python test_script.py
```

No image? No problem — the script **auto-generates a synthetic test image** on first run.

---

## Usage

```python
from backend.ml_services.ocr.ocr_service import extract

# Image (jpg / png)
result = extract("path/to/answer_sheet.jpg", engine="auto")

# Scanned PDF
result = extract("path/to/scan.pdf", engine="easyocr")

print(result)
# {
#   "raw_text": "Question 1: ...",
#   "clean_text": "Question 1 ...",
#   "confidence_score": 0.91,
#   "engine": "easyocr",
#   "page_count": 3
# }
```

---

## Engines

| Engine | Install | Best For | Speed |
|--------|---------|----------|-------|
| **easyocr** ⭐ | `pip install easyocr` | Printed + handwritten | Medium |
| **tesseract** | `pip install pytesseract` + binary | Clean printed text | Fast |
| **trocr** | `pip install transformers torch` | Handwritten text | Slow (GPU recommended) |
| **auto** | — | Picks best available | — |

---

## Module Structure

```
ml_services/ocr/
├── __init__.py
├── preprocess.py     ← image pipeline (grayscale, denoise, threshold, deskew)
├── ocr_service.py    ← main API: extract(), extract_from_image(), extract_from_pdf()
├── test_script.py    ← demo runner (CLI)
├── requirements.txt
└── README.md
```

---

## Output Schema

```json
{
  "raw_text": "<verbatim OCR output>",
  "clean_text": "<noise-stripped, normalised text>",
  "confidence_score": 0.87,
  "engine": "easyocr",
  "page_count": 1
}
```

- **confidence_score** — average word-level confidence from the OCR engine (0–1).
  TrOCR uses a fixed placeholder of `0.85` (model doesn't expose per-token confidence easily).
- **page_count** — always `1` for images; equals the number of PDF pages for PDFs.
