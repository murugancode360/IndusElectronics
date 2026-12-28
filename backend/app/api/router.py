from fastapi import APIRouter
from app.api.routes import chat, health
from app.core.config import get_settings

settings = get_settings()
api_router = APIRouter(prefix=settings.API_PREFIX)

api_router.include_router(health.router)
api_router.include_router(chat.router)
