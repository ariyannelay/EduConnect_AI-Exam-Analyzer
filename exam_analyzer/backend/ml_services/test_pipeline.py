"""
test_pipeline.py — End-to-end demo for the unified ML pipeline.

Runs both text-mode and (optionally) image-mode tests.

Usage:
    python test_pipeline.py                             # text mode demo
    python test_pipeline.py --image path/to/image.jpg  # image + text mode
    python test_pipeline.py --json                      # include raw JSON
    python test_pipeline.py --api                       # call live Django API (server must be running)
"""

from __future__ import annotations

import argparse
import json
import logging
import sys
import textwrap
from pathlib import Path

_HERE    = Path(__file__).resolve().parent
_BACKEND = _HERE.parent
sys.path.insert(0, str(_BACKEND.parent))   # project root → allows `from ml_services...`

logging.basicConfig(level=logging.WARNING, format="%(levelname)s | %(message)s")

# ---------------------------------------------------------------------------
# Test data
# ---------------------------------------------------------------------------

MODEL_ANSWER = """
Machine learning is a branch of artificial intelligence that enables systems to
learn from data and improve performance over time without being explicitly
programmed. It uses algorithms such as decision trees, linear regression, and
neural networks to identify patterns in data. A common example is a spam filter
that learns to classify emails by training on labelled examples.
""".strip()

RUBRIC = [
    {"criteria": "definition",  "marks": 2},
    {"criteria": "algorithm",   "marks": 3},
    {"criteria": "example",     "marks": 2},
]

STUDENT_ANSWERS = {
    "excellent": (
        "Machine learning is part of artificial intelligence where algorithms "
        "learn from data automatically. It uses methods like neural networks, "
        "decision trees, and linear regression to find patterns. Spam filters "
        "are a well-known example — they learn to detect unwanted emails."
    ),
    "partial": (
        "Machine learning lets computers get better at tasks using data. "
        "It can find patterns. For example it is used in email."
    ),
    "poor": (
        "Machine learning is a type of computer program."
    ),
}

_DIV = "─" * 72


# ---------------------------------------------------------------------------
# Pretty printer
# ---------------------------------------------------------------------------

def _print_result(label: str, result: dict) -> None:
    print(f"\n{'='*72}")
    print(f"  TEST : {label}")
    print(f"{'='*72}")
    print(f"  Status      : {result['status']}")
    print(f"  OCR Engine  : {result['ocr_engine']}  (confidence {result['ocr_confidence']:.0%})")
    print(f"  Similarity  : {result['similarity']:.4f}  ({result['similarity']*100:.1f}%)")
    print(f"  Grade       : {result['grade']}  — {result['grade_label']}")
    print(f"  Marks       : {result['marks']} / {result['max_marks']}  ({result['percentage']:.1f}%)")
    print(_DIV)

    if result["breakdown"]:
        print(f"  {'Criterion':<20} {'Score':>6} {'Max':>5} {'Sim':>6}  Confidence")
        print(f"  {'-'*60}")
        for b in result["breakdown"]:
            print(
                f"  {b['criteria'].title():<20} "
                f"{b['score']:>6.2f} "
                f"{b['max_marks']:>5.1f} "
                f"{b['similarity']:>6.2%}  "
                f"{b['confidence']}"
            )
        print(_DIV)

    if result.get("matched_concepts"):
        print(f"  ✔ Matched : {', '.join(result['matched_concepts'][:6])}")
    if result.get("missing_concepts"):
        print(f"  ✘ Missing : {', '.join(result['missing_concepts'][:5])}")

    if result.get("warnings"):
        for w in result["warnings"]:
            print(f"  ⚠ {w}")

    print(f"\n  Feedback:\n")
    for line in result["feedback"].splitlines():
        print(f"    {line}")

    timing = result.get("timing_ms", {})
    if timing:
        print(f"\n  ⏱ Timing  → OCR {timing.get('ocr',0):.0f}ms  "
              f"Semantic {timing.get('semantic',0):.0f}ms  "
              f"Grading {timing.get('grading',0):.0f}ms  "
              f"Total {timing.get('total',0):.0f}ms")
    print(_DIV)


# ---------------------------------------------------------------------------
# API mode
# ---------------------------------------------------------------------------

def _call_api(label: str, student_text: str, show_json: bool) -> None:
    import urllib.request, urllib.error

    payload = json.dumps({
        "student_answer": student_text,
        "model_answer":   MODEL_ANSWER,
        "rubric":         RUBRIC,
        "max_marks":      7.0,
    }).encode()

    req = urllib.request.Request(
        "http://127.0.0.1:8000/api/ml/grade-text/",
        data    = payload,
        headers = {"Content-Type": "application/json",
                   "Authorization": "Bearer YOUR_TOKEN_HERE"},
        method  = "POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            result = json.loads(resp.read())
        _print_result(f"[API] {label}", result)
        if show_json:
            print(json.dumps(result, indent=2))
    except urllib.error.HTTPError as e:
        print(f"  HTTP {e.code}: {e.read().decode()}")
    except Exception as exc:
        print(f"  API call failed: {exc}")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(
        description="End-to-end pipeline demo",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=textwrap.dedent("""
        Examples:
          python test_pipeline.py
          python test_pipeline.py --image answer.jpg
          python test_pipeline.py --json
          python test_pipeline.py --api
        """),
    )
    parser.add_argument("--image", metavar="PATH", help="Run image pipeline on this file.")
    parser.add_argument("--json",  action="store_true", help="Dump raw JSON output.")
    parser.add_argument("--api",   action="store_true", help="Call live Django API instead.")
    parser.add_argument("--engine", default="auto", help="OCR engine (for --image mode).")
    args = parser.parse_args()

    if args.api:
        print("\n🌐 API Mode — calling http://127.0.0.1:8000/api/ml/grade-text/\n")
        _call_api("Excellent student", STUDENT_ANSWERS["excellent"], args.json)
        return

    try:
        from ml_services.pipeline import run_pipeline, run_pipeline_text  # type: ignore
    except ImportError:
        from pipeline import run_pipeline, run_pipeline_text  # type: ignore

    print(f"\n{'='*72}")
    print("  AI Exam Analyzer — End-to-end Pipeline Demo")
    print(f"{'='*72}\n")
    print(f"  Model Answer  : {textwrap.shorten(MODEL_ANSWER, 80)}")
    print(f"  Rubric        : {[r['criteria'] for r in RUBRIC]}  (max {sum(r['marks'] for r in RUBRIC)} marks)\n")

    # ── Text-mode tests ──────────────────────────────────────────────────
    all_results = []
    for label, answer in STUDENT_ANSWERS.items():
        print(f"⏳ Running text pipeline [{label}] …", flush=True)
        result = run_pipeline_text(
            student_text = answer,
            model_answer = MODEL_ANSWER,
            rubric       = RUBRIC,
            max_marks    = 7.0,
        )
        d = result.to_dict()
        _print_result(f"Text — {label.title()} Student", d)
        all_results.append({"label": label, **d})

    # ── Image-mode test (optional) ────────────────────────────────────────
    if args.image:
        img_path = args.image
        if not Path(img_path).exists():
            print(f"\n[ERROR] File not found: {img_path}")
        else:
            print(f"\n⏳ Running image pipeline on: {img_path} …", flush=True)
            result = run_pipeline(
                source       = img_path,
                model_answer = MODEL_ANSWER,
                rubric       = RUBRIC,
                ocr_engine   = args.engine,
                max_marks    = 7.0,
            )
            d = result.to_dict()
            _print_result(f"Image — {Path(img_path).name}", d)
            all_results.append({"label": "image", **d})

    if args.json:
        print("\n📦 Raw JSON Output:\n")
        print(json.dumps(all_results, indent=2, ensure_ascii=False))

    print(f"\n✅ Pipeline demo complete.\n")


if __name__ == "__main__":
    main()
