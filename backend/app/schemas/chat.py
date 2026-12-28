from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class MatchedProduct(BaseModel):
    slug: str
    name: str


class ChatRequest(BaseModel):
    message: Optional[str] = None
    messages: Optional[List[Dict[str, str]]] = None
    thread_id: Optional[str] = None
    session_id: Optional[str] = "default_user"

    def resolved_user_message(self) -> str:
        """Accept either WowWorld `{message}` or conversation array `{messages}` payloads."""
        if self.message and self.message.strip():
            return self.message.strip()
        if self.messages:
            for item in reversed(self.messages):
                if str(item.get("role", "")).lower() == "user" and str(item.get("content", "")).strip():
                    return str(item["content"]).strip()
        return ""


class ChatResponse(BaseModel):
    reply: str
    thread_id: str
    matchedProducts: List[MatchedProduct] = Field(default_factory=list)
