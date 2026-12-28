import json
import re
from functools import lru_cache
from typing import Any, Dict, List
from langchain.agents import create_agent
from langchain_core.messages import ToolMessage
from langchain_groq import ChatGroq
from langgraph.checkpoint.memory import InMemorySaver
from app.agent.prompts import get_system_prompt
from app.agent.tools import ALL_TOOLS
from app.core.config import get_settings
from app.data.loader import get_products, normalize_text

FALLBACK_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"]


def _get_llm():
    settings = get_settings()
    if not settings.GROQ_API_KEY:
        raise RuntimeError(
            "GROQ_API_KEY is not configured. Add it to backend/.env or .env.local."
        )

    ordered_models: List[str] = []
    for candidate in [settings.active_model, *FALLBACK_MODELS]:
        if candidate and candidate not in ordered_models:
            ordered_models.append(candidate)

    primary = ChatGroq(
        model=ordered_models[0],
        api_key=settings.GROQ_API_KEY,
        temperature=0.2,
        max_retries=0,
    )
    if len(ordered_models) == 1:
        return primary

    fallbacks = [
        ChatGroq(
            model=model_name,
            api_key=settings.GROQ_API_KEY,
            temperature=0.2,
            max_retries=0,
        )
        for model_name in ordered_models[1:]
    ]
    return primary.with_fallbacks(fallbacks)


@lru_cache
def get_agent():
    """Compile and cache the LangGraph ReAct agent with in-memory conversation state."""
    llm = _get_llm()
    memory = InMemorySaver()
    return create_agent(
        model=llm,
        tools=ALL_TOOLS,
        system_prompt=get_system_prompt(),
        checkpointer=memory,
    )


def _clean_reply_text(content: Any) -> str:
    if isinstance(content, list):
        parts = [
            p.get("text", "") if isinstance(p, dict) else str(p)
            for p in content
        ]
        raw = "\n".join(parts)
    else:
        raw = str(content or "")
    cleaned = re.sub(r"<think>[\s\S]*?<\/think>", "", raw, flags=re.IGNORECASE)
    return cleaned.strip()


def _extract_matched_products(new_messages: List[Any], final_reply: str) -> List[Dict[str, str]]:
    """Extract matched product slugs from current-turn ToolMessages mentioned in the reply."""
    reply_norm = normalize_text(final_reply)
    direct_candidates: Dict[str, Dict[str, str]] = {}
    search_candidates: Dict[str, Dict[str, str]] = {}

    for msg in new_messages:
        if not isinstance(msg, ToolMessage):
            continue
        tool_name = getattr(msg, "name", "") or ""
        try:
            payload = (
                json.loads(msg.content)
                if isinstance(msg.content, str)
                else msg.content
            )
        except Exception:
            continue

        if not isinstance(payload, dict):
            continue

        if tool_name == "get_product_details" and payload.get("found"):
            prod = payload.get("product") or {}
            if prod.get("slug") and prod.get("name"):
                direct_candidates[prod["slug"]] = {
                    "slug": prod["slug"],
                    "name": prod["name"],
                    "model": prod.get("model") or "",
                }
        elif tool_name == "compare_products":
            for prod in payload.get("products") or []:
                if prod.get("slug") and prod.get("name"):
                    direct_candidates[prod["slug"]] = {
                        "slug": prod["slug"],
                        "name": prod["name"],
                        "model": prod.get("model") or "",
                    }
        elif tool_name == "search_products":
            for prod in payload.get("matches") or []:
                if prod.get("slug") and prod.get("name"):
                    search_candidates[prod["slug"]] = {
                        "slug": prod["slug"],
                        "name": prod["name"],
                        "model": prod.get("model") or "",
                    }

    selected: List[Dict[str, str]] = []
    seen = set()

    for slug, info in direct_candidates.items():
        if slug not in seen:
            seen.add(slug)
            selected.append({"slug": slug, "name": info["name"]})

    if len(selected) < 4 and search_candidates:
        for slug, info in search_candidates.items():
            if slug in seen:
                continue
            model_n = normalize_text(info.get("model", ""))
            name_n = normalize_text(info["name"])
            base_name_n = re.sub(r"\s*\([^)]+\)\s*", "", name_n).strip()
            mentioned = (
                (len(model_n) >= 3 and model_n in reply_norm)
                or (len(name_n) >= 5 and name_n in reply_norm)
                or (len(base_name_n) >= 6 and base_name_n in reply_norm)
            )
            if mentioned:
                seen.add(slug)
                selected.append({"slug": slug, "name": info["name"]})
                if len(selected) >= 4:
                    break

    return selected[:4]


async def run_agent_turn(
    message: str,
    thread_id: str,
    session_id: str = "default_user",
) -> Dict[str, Any]:
    """Execute a single LangGraph ReAct agent turn and extract structured response data."""
    agent = get_agent()
    config = {"configurable": {"thread_id": f"{session_id}::{thread_id}"}}

    try:
        prev_state = agent.get_state(config)
        prev_len = (
            len(prev_state.values.get("messages", []))
            if prev_state and prev_state.values
            else 0
        )
    except Exception:
        prev_len = 0

    try:
        result = await agent.ainvoke(
            {"messages": [("user", message)]},
            config=config,
        )
    except Exception as exc:
        err_text = str(exc)
        if "rate_limit" in err_text.lower() or "429" in err_text:
            return {
                "reply": "The AI assistant is temporarily busy due to high request volume. Please try again in a few seconds.",
                "thread_id": thread_id,
                "matchedProducts": [],
            }
        raise

    all_messages = result.get("messages", [])
    final_msg = all_messages[-1] if all_messages else None
    final_reply = _clean_reply_text(final_msg.content if final_msg else "")
    if not final_reply:
        final_reply = (
            "I could not formulate a response for that query. Please ask about one of our "
            f"{len(get_products())} Indus Electronics products or divisions."
        )

    new_messages = all_messages[prev_len:] if prev_len else all_messages
    matched_products = _extract_matched_products(new_messages, final_reply)

    return {
        "reply": final_reply,
        "thread_id": thread_id,
        "matchedProducts": matched_products,
    }
