"""
test_grader.py — Demo & test runner for the rubric-based grading module.

Usage:
    python test_grader.py                 # run all built-in test cases
    python test_grader.py --batch         # run batch grading demo
    python test_grader.py --json          # also dump raw JSON output
    python test_grader.py --custom        # interactive mode

Requirements: pip install sentence-transformers numpy
"""

from __future__ import annotations

import argparse
import json
import logging
import sys
import textwrap
from pathlib import Path
from typing import Any, Dict, List

# ── Path setup ───────────────────────────────────────────────────────────────
_HERE    = Path(__file__).resolve().parent
_BACKEND = _HERE.parent.parent
sys.path.insert(0, str(_BACKEND.parent))

logging.basicConfig(level=logging.WARNING, format="%(levelname)s | %(message)s")

# ---------------------------------------------------------------------------
# Built-in test cases
# ---------------------------------------------------------------------------

TEST_CASES: List[Dict[str, Any]] = [
    {
        "title": "Machine Learning — Excellent Student",
        "model_answer": (
            "Machine learning is a branch of artificial intelligence that "
            "enables systems to learn from data and improve performance without "
            "being explicitly programmed. It uses algorithms such as decision "
            "trees and neural networks to identify patterns. For example, spam "
            "filters learn to classify emails as spam or not spam."
        ),
        "student_answer": (
            "Machine learning is part of AI where computers learn from data "
            "automatically. It uses algorithms like neural networks and decision "
            "trees to find patterns in data. A classic example is an email spam "
            "filter that learns to identify unwanted emails."
        ),
        "rubric": [
            {"criteria": "definition",   "marks": 2},
            {"criteria": "algorithm",    "marks": 3},
            {"criteria": "example",      "marks": 2},
        ],
    },
    {
        "title": "Overfitting — Partial Student",
        "model_answer": (
            "Overfitting occurs when a machine learning model memorises training "
            "data including noise and random fluctuations, resulting in high "
            "training accuracy but poor generalisation to unseen data. "
            "It can be prevented using regularisation, dropout, or cross-validation."
        ),
        "student_answer": (
            "Overfitting is when a model is too accurate on training data but "
            "doesn't perform well on new data. It memorises the examples."
        ),
        "rubric": [
            {"criteria": "definition",   "marks": 2},
            {"criteria": "consequence",  "marks": 2},
            {"criteria": "prevention",   "marks": 3},
        ],
    },
    {
        "title": "Neural Networks — Poor Student",
        "model_answer": (
            "A neural network is a computational model inspired by the human brain, "
            "consisting of layers of interconnected nodes called neurons. Each "
            "connection has a weight updated during training via backpropagation "
            "to minimise the loss function using gradient descent."
        ),
        "student_answer": (
            "Neural networks are computer programs that work like a brain."
        ),
        "rubric": [
            {"criteria": "structure",       "marks": 2},
            {"criteria": "training process","marks": 3},
            {"criteria": "loss minimisation","marks": 2},
        ],
    },
    {
        "title": "Supervised Learning — Batch Demo",
        "model_answer": (
            "Supervised learning trains models on labelled datasets where each "
            "input has a corresponding output label. The model learns the mapping "
            "from features to labels and predicts outputs for unseen inputs. "
            "Common algorithms include linear regression and support vector machines."
        ),
        "student_answer": (
            "In supervised learning, we give the model labelled examples during "
            "training. The model maps inputs to outputs and can then predict labels "
            "for new data. Linear regression is one example of a supervised algorithm."
        ),
        "rubric": [
            {"criteria": "definition",  "marks": 2},
            {"criteria": "process",     "marks": 2},
            {"criteria": "algorithm",   "marks": 2},
        ],
    },
]

# Batch submissions for the last test case
BATCH_SUBMISSIONS = [
    {"student_id": "S001", "answer": TEST_CASES[3]["student_answer"]},
    {"student_id": "S002", "answer": "Supervised learning uses data with labels to train a model."},
    {"student_id": "S003", "answer": "I don't know what supervised learning means."},
    {
        "student_id": "S004",
        "answer": (
            "Supervised learning is a machine learning approach where models are "
            "trained using labelled datasets. Each training example has a feature "
            "vector and a target label. The algorithm, for instance linear regression "
            "or SVM, learns to predict the label for new unseen inputs."
        ),
    },
]


# ---------------------------------------------------------------------------
# Pretty output
# ---------------------------------------------------------------------------

def _print_case(title: str, response_dict: Dict[str, Any]) -> None:
    try:
        from ml_services.grading.grader import GradingResponse, explain  # type: ignore
    except ImportError:
        from grader import GradingResponse, explain  # type: ignore

    print(f"\n{'='*72}")
    print(f"  TEST: {title}")
    print(f"{'='*72}")

    # Re-hydrate into GradingResponse for the explain() formatter
    resp = GradingResponse(**response_dict)
    print(explain(resp))


# ---------------------------------------------------------------------------
# Interactive mode
# ---------------------------------------------------------------------------

def _interactive() -> None:
    try:
        from ml_services.grading.grader import grade, explain  # type: ignore
    except ImportError:
        from grader import grade, explain  # type: ignore

    print("\n🎓 Rubric Grader — Interactive Mode  (type 'quit' to exit)\n")

    while True:
        model_ans   = input("Model Answer   : ").strip()
        if model_ans.lower() == "quit": break
        student_ans = input("Student Answer : ").strip()
        if student_ans.lower() == "quit": break

        rubric: List[Dict] = []
        print("Enter rubric criteria (empty name to finish):")
        while True:
            crit = input("  Criterion name : ").strip()
            if not crit: break
            try:
                marks = float(input(f"  Max marks for '{crit}': ").strip())
            except ValueError:
                print("  Invalid marks — skipping.")
                continue
            rubric.append({"criteria": crit, "marks": marks})

        if not rubric:
            print("No rubric entered.\n")
            continue

        result = grade(student_ans, model_ans, rubric)
        _print_case("Custom", result.to_dict())
        print()


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(
        description="Rubric-based AI Grader — demo runner",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=textwrap.dedent("""
        Examples:
          python test_grader.py
          python test_grader.py --batch
          python test_grader.py --json
          python test_grader.py --custom
        """),
    )
    parser.add_argument("--batch",  action="store_true", help="Run batch grading demo.")
    parser.add_argument("--json",   action="store_true", help="Print full JSON output.")
    parser.add_argument("--custom", action="store_true", help="Interactive mode.")
    args = parser.parse_args()

    if args.custom:
        _interactive()
        return

    try:
        from ml_services.grading.grader import grade, grade_batch, explain  # type: ignore
    except ImportError:
        from grader import grade, explain, grade_batch  # type: ignore

    if args.batch:
        print("\n🔄 Batch Grading Demo\n")
        tc = TEST_CASES[3]
        results = grade_batch(
            submissions=BATCH_SUBMISSIONS,
            model_answer=tc["model_answer"],
            rubric=tc["rubric"],
        )
        for entry in results:
            sid  = entry["student_id"]
            res  = entry["result"]
            line = (
                f"  {sid}  |  "
                f"{res['total_marks']:>5}/{res['max_total']}  "
                f"({res['percentage']:>5.1f}%)  |  "
                f"{res['grade']} — {res['grade_label']}"
            )
            print(line)
        if args.json:
            print("\n📦 JSON:\n")
            print(json.dumps(results, indent=2, ensure_ascii=False))
        return

    # Default: run all test cases
    all_results = []
    for tc in TEST_CASES:
        print(f"\n⏳ Grading: {tc['title']} …", flush=True)
        result = grade(tc["student_answer"], tc["model_answer"], tc["rubric"])
        _print_case(tc["title"], result.to_dict())
        all_results.append({"title": tc["title"], **result.to_dict()})

    if args.json:
        print("\n📦 Full JSON Output:\n")
        print(json.dumps(all_results, indent=2, ensure_ascii=False))

    print(f"\n✅ {len(TEST_CASES)} test cases complete.\n")


if __name__ == "__main__":
    main()
