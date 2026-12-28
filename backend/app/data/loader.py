import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List, Optional

DATA_PATH = Path(__file__).resolve().parent / "catalog.json"


def normalize_text(value: str) -> str:
    """Normalize hyphens, punctuation whitespace, and casing for matching."""
    cleaned = re.sub(r"[\u2010-\u2015\u2212]", "-", str(value or ""))
    return re.sub(r"\s+", " ", cleaned).strip().lower()


@lru_cache
def load_catalog() -> Dict[str, Any]:
    """Load the generated Indus Electronics catalog JSON once and cache in memory."""
    with DATA_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def get_company() -> Dict[str, Any]:
    return load_catalog().get("company", {})


def get_products() -> List[Dict[str, Any]]:
    return load_catalog().get("products", [])


def find_product(identifier: str) -> Optional[Dict[str, Any]]:
    """Resolve a product cleanly by exact/partial slug, model code, or product name."""
    target = normalize_text(identifier)
    if not target:
        return None
    target_compact = re.sub(r"[^a-z0-9]", "", target)
    products = get_products()

    for p in products:
        if normalize_text(p.get("slug", "")) == target:
            return p
        if normalize_text(p.get("model", "")) == target:
            return p
        if normalize_text(p.get("name", "")) == target:
            return p

    best: Optional[Dict[str, Any]] = None
    best_score = 0
    for p in products:
        slug_n = normalize_text(p.get("slug", ""))
        model_n = normalize_text(p.get("model", ""))
        name_n = normalize_text(p.get("name", ""))
        model_compact = re.sub(r"[^a-z0-9]", "", model_n)
        name_compact = re.sub(r"[^a-z0-9]", "", name_n)

        score = 0
        if model_compact and target_compact and model_compact == target_compact:
            score = 100
        elif target in name_n:
            score = 80
        elif model_n and target in model_n:
            score = 75
        elif target_compact and (target_compact in name_compact or target_compact in slug_n.replace("-", "")):
            score = 65
        else:
            tokens = [t for t in re.split(r"[^a-z0-9]+", target) if len(t) >= 2]
            if tokens:
                hay = f"{name_n} {model_n} {slug_n}"
                hits = sum(1 for t in tokens if t in hay)
                if hits == len(tokens):
                    score = 55 + hits
                elif hits > 0:
                    score = 10 * hits

        if score > best_score:
            best_score = score
            best = p

    return best if best_score >= 20 else None
