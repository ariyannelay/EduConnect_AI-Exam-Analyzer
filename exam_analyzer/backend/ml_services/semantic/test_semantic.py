"""
test_semantic.py — Demo & test runner for the semantic evaluation module.

Usage:
    python test_semantic.py               # runs all built-in test cases
    python test_semantic.py --custom      # interactive: enter your own Q&A
    python test_semantic.py --bench       # quick benchmark (multiple pairs)

Requirements: pip install sentence-transformers numpy
"""

from __future__ import annotations

import argparse
import json
import logging
import sys
import textwrap
from pathlib import Path
from typing import List, Tuple

# ── Path fix so the module works when run directly or via `python -m` ────────
_HERE = Path(__file__).resolve().parent
_BACKEND = _HERE.parent.parent          # …/backend
sys.path.insert(0, str(_BACKEND.parent))  # project root

logging.basicConfig(
    level=logging.WARNING,
    format="%(levelname)s | %(message)s",
)

# ---------------------------------------------------------------------------
# Test cases
# ---------------------------------------------------------------------------

TEST_CASES: List[Tuple[str, str, str]] = [
    (
        "Machine Learning",
        # Model answer
        "Machine Learning is a subset of artificial intelligence that enables "
        "systems to automatically learn and improve from experience without being "
        "explicitly programmed. It focuses on developing computer programs that "
        "can access data and use it to learn for themselves.",
        # Student answer — good (paraphrased)
        "Machine Learning lets computers learn automatically from data and past "
        "experience. It is part of AI and does not require manual programming "
        "for every task.",
    ),
    (
        "Overfitting",
        # Model answer
        "Overfitting occurs when a machine learning model learns the training "
        "data too well, including its noise and random fluctuations. As a result, "
        "the model performs well on training data but poorly on new, unseen data.",
        # Student answer — partial (misses 'noise' concept)
        "Overfitting happens when the model memorises training examples and "
        "cannot generalise to new inputs.",
    ),
    (
        "Supervised Learning",
        # Model answer
        "Supervised learning is a type of machine learning where the algorithm "
        "is trained on labelled data. The model learns the mapping from input "
        "features to output labels using examples and then predicts outputs for "
        "unseen inputs.",
        # Student answer — poor (very vague)
        "It is a method where a computer learns things.",
    ),
    (
        "Neural Networks",
        # Model answer
        "A neural network is a computational model inspired by the human brain, "
        "consisting of layers of interconnected nodes (neurons). Each connection "
        "has a weight that is adjusted during training using backpropagation and "
        "gradient descent to minimise prediction error.",
        # Student answer — excellent (comprehensive)
        "Neural networks are models based on the structure of the human brain. "
        "They consist of layers of artificial neurons connected together. "
        "Training involves adjusting the connection weights through backpropagation "
        "to reduce the loss using gradient descent.",
    ),
]


# ---------------------------------------------------------------------------
# Pretty printing
# ---------------------------------------------------------------------------

_DIV = "─" * 68


def _print_result(topic: str, result: dict, model_ans: str, student_ans: str) -> None:
    print(f"\n{_DIV}")
    print(f"  TOPIC : {topic}")
    print(_DIV)
    print(f"  Model answer   : {textwrap.shorten(model_ans, 80)}")
    print(f"  Student answer : {textwrap.shorten(student_ans, 80)}")
    print(_DIV)
    print(f"  Similarity Score  : {result['similarity_score']:.4f}  "
          f"({result['similarity_score']*100:.1f}%)")
    print(f"  Matched Concepts  : {result['matched_concepts']}")
    print(f"  Missing Concepts  : {result['missing_concepts']}")
    print(f"  Partial Scores    :")
    for k, v in result["partial_scores"].items():
        print(f"      {k:<22} {v:.4f}")
    print(f"\n  Feedback:\n")
    for line in result["feedback"].splitlines():
        print(f"    {line}")
    print(_DIV)


# ---------------------------------------------------------------------------
# Interactive mode
# ---------------------------------------------------------------------------

def _interactive_mode() -> None:
    print("\n🎓  Semantic Answer Evaluator — Interactive Mode")
    print("    Type 'quit' at any prompt to exit.\n")

    try:
        from ml_services.semantic.similarity import evaluate_answer
    except ImportError:
        from similarity import evaluate_answer  # type: ignore

    while True:
        topic = input("Topic / Question: ").strip()
        if topic.lower() == "quit":
            break
        model_ans = input("Model Answer    : ").strip()
        if model_ans.lower() == "quit":
            break
        student_ans = input("Student Answer  : ").strip()
        if student_ans.lower() == "quit":
            break

        result = evaluate_answer(student_ans, model_ans)
        _print_result(topic, result, model_ans, student_ans)
        print()


# ---------------------------------------------------------------------------
# Benchmark (summary table)
# ---------------------------------------------------------------------------

def _benchmark() -> None:
    try:
        from ml_services.semantic.similarity import evaluate_answer
    except ImportError:
        from similarity import evaluate_answer  # type: ignore

    print(f"\n{'Topic':<25} {'Score':>7}  {'Matched':>8}  {'Missing':>8}  Verdict")
    print("─" * 70)

    for topic, model_ans, student_ans in TEST_CASES:
        r = evaluate_answer(student_ans, model_ans)
        verdict_line = r["feedback"].splitlines()[0] if r["feedback"] else ""
        print(
            f"{topic:<25} {r['similarity_score']:>7.4f}  "
            f"{len(r['matched_concepts']):>8}  "
            f"{len(r['missing_concepts']):>8}  {verdict_line}"
        )
    print()


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(
        description="Semantic Answer Evaluation — demo runner",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=textwrap.dedent("""
        Examples:
          python test_semantic.py
          python test_semantic.py --custom
          python test_semantic.py --bench
          python test_semantic.py --json
        """),
    )
    parser.add_argument("--custom", action="store_true", help="Interactive mode.")
    parser.add_argument("--bench",  action="store_true", help="Summary table for all test cases.")
    parser.add_argument("--json",   action="store_true", help="Output raw JSON results.")
    args = parser.parse_args()

    if args.custom:
        _interactive_mode()
        return

    # Load the evaluation function
    try:
        from ml_services.semantic.similarity import evaluate_answer
    except ImportError:
        from similarity import evaluate_answer  # type: ignore

    if args.bench:
        _benchmark()
        return

    # Default: run all test cases with full output
    print(f"\n{'='*68}")
    print("  Semantic Answer Evaluation Module — Test Suite")
    print(f"{'='*68}")

    all_results = []
    for topic, model_ans, student_ans in TEST_CASES:
        print(f"\n⏳ Evaluating: {topic} …", flush=True)
        result = evaluate_answer(student_ans, model_ans)
        all_results.append({"topic": topic, **result})
        _print_result(topic, result, model_ans, student_ans)

    if args.json:
        print("\n📦 Full JSON Output:\n")
        print(json.dumps(all_results, indent=2, ensure_ascii=False))

    print(f"\n✅ All {len(TEST_CASES)} test cases completed.\n")


if __name__ == "__main__":
    main()
