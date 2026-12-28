from contextlib import asynccontextmanager
import os
from pathlib import Path
import sys

# Ensure backend directory is importable whether run as `python backend/main.py` or inside backend/
BACKEND_ROOT = Path(__file__).resolve().parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from app.agent.graph import get_agent
from app.api.router import api_router
from app.core.config import get_settings
from app.data.loader import get_products

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    products = get_products()
    print(f"[Indus Backend] Loaded {len(products)} products from catalog.json")
    try:
        get_agent()
        print(f"[Indus Backend] LangGraph ReAct Agent ready (model: {settings.active_model})")
    except Exception as exc:
        print(f"[Indus Backend] Warning: Agent warm-up skipped: {exc}")
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Python FastAPI + LangChain + LangGraph backend for Indus Electronics Product Catalogue Assistant.",
    lifespan=lifespan,
)

origins = (
    ["*"]
    if settings.ALLOWED_ORIGINS.strip() == "*"
    else [o.strip() for o in settings.ALLOWED_ORIGINS.split(",") if o.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/")
async def root():
    return {
        "status": "running",
        "app": settings.APP_NAME,
        "docs": "/docs",
        "health": f"{settings.API_PREFIX}/health",
        "chat": f"{settings.API_PREFIX}/chat",
    }


if __name__ == "__main__":
    is_cloud = bool(os.getenv("PORT"))
    uvicorn.run(
        "main:app",
        app_dir=str(BACKEND_ROOT),
        host=os.getenv("HOST", "0.0.0.0" if is_cloud else "127.0.0.1"),
        port=int(os.getenv("PORT", "8000")),
        reload=not is_cloud,
    )
