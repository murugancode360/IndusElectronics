import re
from typing import Any, Dict, List, Optional
from langchain_core.tools import tool
from app.data.loader import find_product, get_company, get_products, normalize_text


def _product_summary(p: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "slug": p["slug"],
        "name": p["name"],
        "model": p.get("model") or "",
        "sku": p.get("sku") or "",
        "category": p.get("category") or "",
        "short": p.get("short") or "",
    }


@tool
def list_categories_and_counts(category: Optional[str] = None) -> Dict[str, Any]:
    """Get exact counts and product lists for Indus Electronics categories.

    Use this whenever the user asks how many products exist in total or in a specific
    category/division (Energy Monitoring Equipment vs Production Monitoring Systems),
    or asks to list all products in a division.

    Args:
        category: Optional division filter such as 'energy' or 'production'.
    """
    products = get_products()
    grouped: Dict[str, List[Dict[str, str]]] = {}
    for p in products:
        cat = p.get("category") or "Industrial Instrument"
        grouped.setdefault(cat, []).append(
            {"name": p["name"], "model": p.get("model") or "", "slug": p["slug"]}
        )

    filter_norm = normalize_text(category or "")
    if filter_norm:
        filtered = {
            k: v
            for k, v in grouped.items()
            if filter_norm in normalize_text(k)
        }
        if filtered:
            grouped = filtered

    return {
        "total_catalog_products": len(products),
        "divisions": {
            cat: {"count": len(items), "products": items}
            for cat, items in grouped.items()
        },
    }


@tool
def search_products(query: str = "", category: Optional[str] = None) -> Dict[str, Any]:
    """Search Indus Electronics products by keyword, feature, protocol, or application.

    Use this for capability questions such as 'RS485 Modbus', 'demand controller',
    'speed programmer', 'spindle monitoring', 'power factor', 'voltage 520V', etc.

    Args:
        query: Search phrase, feature keyword, or application.
        category: Optional division filter ('energy' or 'production').
    """
    products = get_products()
    cat_filter = normalize_text(category or "")
    q_norm = normalize_text(query)
    stop_words = {
        "what", "which", "how", "many", "does", "have", "with", "for",
        "the", "and", "are", "you", "your", "indus", "electronics",
        "product", "products", "category", "categories", "about", "tell",
        "show", "give", "all", "monitoring", "equipment", "systems", "system",
    }
    raw_tokens = [t for t in re.split(r"[^a-z0-9-]+", q_norm) if len(t) >= 2]
    tokens = [t for t in raw_tokens if t not in stop_words] or raw_tokens

    matches: List[Dict[str, Any]] = []
    for p in products:
        if cat_filter and cat_filter not in normalize_text(p.get("category", "")):
            continue

        name_n = normalize_text(p.get("name", ""))
        model_n = normalize_text(p.get("model", ""))
        short_n = normalize_text(p.get("short", ""))
        details_n = normalize_text(p.get("details", ""))
        full_hay = f"{name_n} {model_n} {short_n} {details_n}"

        if not tokens:
            summary = _product_summary(p)
            summary["matched_lines"] = (p.get("details") or "").splitlines()[:4]
            matches.append({"score": 1, "item": summary})
            continue

        score = 0
        for tok in tokens:
            if tok in model_n or tok in name_n:
                score += 6
            elif tok in short_n:
                score += 4
            elif tok in details_n:
                score += 2
        if q_norm and q_norm in full_hay:
            score += 8

        if score > 0:
            relevant_lines = []
            for ln in (p.get("details") or "").splitlines():
                ln_norm = normalize_text(ln)
                if any(tok in ln_norm for tok in tokens):
                    relevant_lines.append(ln.strip())
                if len(relevant_lines) >= 5:
                    break
            summary = _product_summary(p)
            summary["matched_lines"] = relevant_lines or (p.get("details") or "").splitlines()[:4]
            matches.append({"score": score, "item": summary})

    matches.sort(key=lambda m: m["score"], reverse=True)
    return {
        "query": query,
        "match_count": len(matches),
        "matches": [m["item"] for m in matches[:8]],
    }


@tool
def get_product_details(product_identifier: str) -> Dict[str, Any]:
    """Retrieve complete technical specifications and features of one specific product.

    Args:
        product_identifier: Model code, product name, or slug (e.g. 'PEM-02', 'PEM-01B',
            'Spinpro-E9N', 'Millsoft', 'Enervista', 'MDC-H6A', 'EPM-01', 'IVJ-2', 'Texpro-6A').
    """
    product = find_product(product_identifier)
    if not product:
        return {
            "found": False,
            "message": f"No exact product matched '{product_identifier}'. Try `list_categories_and_counts` or `search_products`.",
        }
    return {"found": True, "product": product}


@tool
def compare_products(product_identifiers: List[str]) -> Dict[str, Any]:
    """Retrieve full specifications of 2 to 4 products side by side for comparison.

    Args:
        product_identifiers: List of model codes, names, or slugs to compare.
    """
    found_products: List[Dict[str, Any]] = []
    missing: List[str] = []
    seen_slugs = set()

    for ident in (product_identifiers or [])[:4]:
        prod = find_product(ident)
        if prod and prod["slug"] not in seen_slugs:
            seen_slugs.add(prod["slug"])
            found_products.append(prod)
        elif not prod:
            missing.append(ident)

    return {
        "compared_count": len(found_products),
        "products": found_products,
        "not_found": missing,
    }


@tool
def get_company_contact() -> Dict[str, Any]:
    """Return official Indus Electronics India (P) Ltd. address, phones, emails, website, and background."""
    return get_company()


ALL_TOOLS = [
    list_categories_and_counts,
    search_products,
    get_product_details,
    compare_products,
    get_company_contact,
]
