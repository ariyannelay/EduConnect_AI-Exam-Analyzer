"""
embedding.py — Sentence embedding utilities using sentence-transformers.

Responsibilities:
  - Load / cache the pretrained model (lazy, singleton)
  - Encode single texts or batches into L2-normalised embedding vectors
  - Expose keyword extraction (YAKE / KeyBERT / fallback TF approach)

Model used by default:
  all-MiniLM-L6-v2  ← fast, lightweight (22 M params, 384-dim), great for demos
  swap to 'all-mpnet-base-v2' for higher accuracy at the cost of speed.
"""

from __future__ import annotations

import logging
import re
import string
from typing import List, Optional

import numpy as np

logger = logging.getLogger(__name__)

# ── Pretrained model name ────────────────────────────────────────────────────
DEFAULT_MODEL = "all-MiniLM-L6-v2"

# ── Singleton cache ──────────────────────────────────────────────────────────
_MODEL = None
_MODEL_NAME: Optional[str] = None


# ---------------------------------------------------------------------------
# Model loading
# ---------------------------------------------------------------------------

def load_model(model_name: str = DEFAULT_MODEL):
    """
    Return (and cache) a SentenceTransformer model.
    First call downloads the model (~80 MB for MiniLM); subsequent calls are instant.
    """
    global _MODEL, _MODEL_NAME
    if _MODEL is None or _MODEL_NAME != model_name:
        try:
            from sentence_transformers import SentenceTransformer  # type: ignore
        except ImportError:
            raise ImportError(
                "sentence-transformers not installed.\n"
                "Run:  pip install sentence-transformers"
            )
        logger.info(f"Loading SentenceTransformer model '{model_name}' …")
        _MODEL = SentenceTransformer(model_name)
        _MODEL_NAME = model_name
        logger.info("Model loaded.")
    return _MODEL


# ---------------------------------------------------------------------------
# Encoding
# ---------------------------------------------------------------------------

def encode(
    texts: List[str] | str,
    model_name: str = DEFAULT_MODEL,
    normalize: bool = True,
    batch_size: int = 32,
) -> np.ndarray:
    """
    Encode one or more texts into embedding vectors.

    Args:
        texts:       A single string or list of strings.
        model_name:  SentenceTransformer model identifier.
        normalize:   L2-normalise embeddings (required for cosine similarity via dot product).
        batch_size:  Encoding batch size.

    Returns:
        np.ndarray of shape (n_texts, embedding_dim)  — always 2-D.
    """
    if isinstance(texts, str):
        texts = [texts]

    model = load_model(model_name)
    embeddings = model.encode(
        texts,
        batch_size=batch_size,
        show_progress_bar=False,
        normalize_embeddings=normalize,
        convert_to_numpy=True,
    )
    return embeddings  # shape: (len(texts), dim)


def encode_single(text: str, **kwargs) -> np.ndarray:
    """Encode a single text → 1-D vector."""
    return encode([text], **kwargs)[0]


# ---------------------------------------------------------------------------
# Keyword extraction
# ---------------------------------------------------------------------------

# English stop-words (lightweight — no NLTK corpus needed)
_STOP_WORDS = frozenset(
    "a an the is are was were be been being have has had do does did "
    "will would could should may might shall can cannot shall of in on "
    "at to for with by from up about into through during before after "
    "above below between this that these those it its they them their "
    "we our us you your he she him his her and or but not so if then "
    "when where which who what how all any both each few more most "
    "other some such no only same than too very just because as until "
    "while i me my myself we ourselves your yours yourself".split()
)

_PUNCT_RE = re.compile(r"[" + re.escape(string.punctuation) + r"]")


def _tf_keywords(text: str, top_n: int = 10) -> List[str]:
    """
    Simple TF-based keyword extraction (no external dependency).
    Returns the top-n content words by frequency.
    """
    words = _PUNCT_RE.sub(" ", text.lower()).split()
    freq: dict[str, int] = {}
    for w in words:
        if len(w) >= 3 and w not in _STOP_WORDS:
            freq[w] = freq.get(w, 0) + 1

    ranked = sorted(freq.items(), key=lambda x: x[1], reverse=True)
    return [w for w, _ in ranked[:top_n]]


def extract_keywords(
    text: str,
    top_n: int = 10,
    method: str = "auto",
) -> List[str]:
    """
    Extract keywords from text.

    method='auto':   tries KeyBERT → YAKE → TF fallback.
    method='keybert': force KeyBERT (requires `pip install keybert`).
    method='yake':   force YAKE   (requires `pip install yake`).
    method='tf':     simple TF, no extra deps.

    Returns list of keyword strings (lowercase).
    """
    if method in ("auto", "keybert"):
        try:
            from keybert import KeyBERT  # type: ignore

            kw_model = KeyBERT(model=DEFAULT_MODEL)
            keyphrases = kw_model.extract_keywords(
                text,
                keyphrase_ngram_range=(1, 2),
                stop_words="english",
                top_n=top_n,
                use_maxsum=True,
                nr_candidates=min(top_n * 3, 30),
            )
            return [kp for kp, _ in keyphrases]
        except ImportError:
            if method == "keybert":
                raise ImportError("KeyBERT not installed: pip install keybert")

    if method in ("auto", "yake"):
        try:
            import yake  # type: ignore

            extractor = yake.KeywordExtractor(
                lan="en", n=2, dedupLim=0.7, top=top_n
            )
            keywords = extractor.extract_keywords(text)
            return [kw for kw, _ in keywords]
        except ImportError:
            if method == "yake":
                raise ImportError("YAKE not installed: pip install yake")

    # Guaranteed fallback — always works
    return _tf_keywords(text, top_n=top_n)
