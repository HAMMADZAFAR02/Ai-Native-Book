"""
Chat API endpoint with streaming responses.

Provides Server-Sent Events (SSE) streaming for real-time chatbot responses.
This endpoint is designed for the embedded book chatbot UI.
"""
from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse
from typing import AsyncGenerator, Dict, Any
import json
import asyncio
from datetime import datetime

from ..models import ChatMessageRequest

router = APIRouter(prefix="/api/chat", tags=["chat"])


async def generate_chat_stream(
    session_id: str,
    message: str,
    language_mode: str,
    context: Dict[str, Any] | None = None
) -> AsyncGenerator[str, None]:
    """
    Generate streaming chat response chunks.

    Yields Server-Sent Events in the format:
    data: {"type":"token","content":"text"}
    data: {"type":"citation","content":"text","metadata":{...}}
    data: {"type":"complete","content":"","metadata":{...}}

    Args:
        session_id: Session identifier
        message: User message
        language_mode: Language mode ('en' or 'ur')
        context: Optional selected text context
    """
    try:
        # TODO: Integrate with your existing query pipeline
        # For now, this is a mock implementation that demonstrates the streaming format

        # Simulate streaming response
        response_text = "This is a test response from the chatbot. "
        response_text += "The backend is working correctly. "
        response_text += "You can now integrate this with your RAG pipeline."

        # Stream tokens
        words = response_text.split()
        for i, word in enumerate(words):
            chunk = {
                "type": "token",
                "content": word + " "
            }
            yield f"data: {json.dumps(chunk)}\n\n"
            await asyncio.sleep(0.05)  # Simulate processing delay

        # Send citation (example)
        citation_chunk = {
            "type": "citation",
            "content": "Introduction to Physical AI",
            "metadata": {
                "targetUrl": "/docs/part-1-physical-ai/chapter-01/intro",
                "citationType": "internal"
            }
        }
        yield f"data: {json.dumps(citation_chunk)}\n\n"

        # Send completion
        complete_chunk = {
            "type": "complete",
            "content": "",
            "metadata": {
                "totalTokens": len(words)
            }
        }
        yield f"data: {json.dumps(complete_chunk)}\n\n"

    except Exception as e:
        # Send error chunk
        error_chunk = {
            "type": "error",
            "content": f"Error processing message: {str(e)}",
            "metadata": {
                "errorCode": "PROCESSING_ERROR"
            }
        }
        yield f"data: {json.dumps(error_chunk)}\n\n"


@router.post("/message")
async def chat_message(request: ChatMessageRequest):
    """
    Send a chat message and receive streaming response.

    This endpoint returns Server-Sent Events (SSE) for real-time streaming.

    Args:
        request: Chat message request with sessionId, message, languageMode

    Returns:
        StreamingResponse with SSE chunks
    """
    try:
        return StreamingResponse(
            generate_chat_stream(
                session_id=request.sessionId,
                message=request.message,
                language_mode=request.languageMode,
                context=request.context
            ),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",  # Disable nginx buffering
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Chat streaming failed: {str(e)}"
        )


@router.get("/sessions/{session_id}")
async def get_session(session_id: str):
    """
    Get session information.

    Args:
        session_id: Session identifier

    Returns:
        Session data
    """
    # TODO: Implement session retrieval from database
    return {
        "sessionId": session_id,
        "isValid": True,
        "expiresAt": int(datetime.utcnow().timestamp()) + 86400,  # 24 hours
        "messageCount": 0
    }
