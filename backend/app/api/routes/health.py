from fastapi import APIRouter
from app.core.config import get_settings
from app.data.loader import get_products

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check():
    settings = get_settings()
    products = get_products()
    categories = {}
    for prod in products:
        cat = prod.get("category") or "Other"
        categories[cat] = categories.get(cat, 0) + 1

    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "model": settings.active_model,
        "groq_configured": bool(settings.GROQ_API_KEY),
        "products_loaded": len(products),
        "categories": categories,
    }
