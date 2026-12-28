import uuid
from fastapi import APIRouter, HTTPException
from app.agent.graph import run_agent_turn
from app.schemas.chat import ChatRequest, ChatResponse

router = APIRouter(tags=["Agent Assist"])


@router.post("/chat", response_model=ChatResponse)
async def chat_with_indus_agent(request: ChatRequest):
    user_message = request.resolved_user_message()
    if not user_message:
        raise HTTPException(status_code=400, detail="Message content is required.")

    thread_id = request.thread_id or str(uuid.uuid4())
    session_id = request.session_id or "default_user"

    try:
        result = await run_agent_turn(
            message=user_message,
            thread_id=thread_id,
            session_id=session_id,
        )
        return ChatResponse(**result)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Indus Agent processing error: {exc}",
        )
