"""
Standalone minimal FastAPI backend for chatbot testing.

This file has no dependencies on the existing backend code.
Run with: python standalone_chatbot_api.py
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any, AsyncGenerator
import json
import asyncio
from datetime import datetime

# Create FastAPI app
app = FastAPI(
    title="Chatbot Test API",
    description="Minimal backend for testing chatbot UI",
    version="1.0.0",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Models
class ChatContext(BaseModel):
    selectedText: str
    sourceUrl: str


class ChatMessageRequest(BaseModel):
    sessionId: str
    message: str
    languageMode: str = "en"
    context: Optional[ChatContext] = None


# Streaming generator
async def generate_chat_stream(
    session_id: str,
    message: str,
    language_mode: str,
    context: Optional[Dict[str, Any]] = None
) -> AsyncGenerator[str, None]:
    """Generate streaming chat response chunks."""
    try:
        # Simulate streaming response
        response_text = f"You asked: '{message}'. "
        response_text += "This is a test response from the chatbot backend. "
        response_text += "The streaming integration is working correctly! "
        response_text += "You can now see messages appear token by token. "

        if language_mode == "ur":
            response_text += "اردو موڈ فعال ہے۔ "

        if context:
            response_text += f"Context received: {context.get('selectedText', '')[:50]}... "

        # Stream tokens word by word
        words = response_text.split()
        for i, word in enumerate(words):
            chunk = {
                "type": "token",
                "content": word + " "
            }
            yield f"data: {json.dumps(chunk)}\n\n"
            await asyncio.sleep(0.05)  # Simulate processing delay

        # Send citation example
        citation_chunk = {
            "type": "citation",
            "content": "Introduction to Physical AI",
            "metadata": {
                "targetUrl": "/docs/part-1-physical-ai/chapter-01/intro",
                "citationType": "internal"
            }
        }
        yield f"data: {json.dumps(citation_chunk)}\n\n"

        # Another citation
        citation_chunk2 = {
            "type": "citation",
            "content": "Robotics Fundamentals",
            "metadata": {
                "targetUrl": "/docs/part-1-physical-ai/chapter-02/fundamentals",
                "citationType": "internal"
            }
        }
        yield f"data: {json.dumps(citation_chunk2)}\n\n"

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
            "content": f"Error: {str(e)}",
            "metadata": {
                "errorCode": "PROCESSING_ERROR"
            }
        }
        yield f"data: {json.dumps(error_chunk)}\n\n"


# Endpoints
@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "name": "Chatbot Test API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "health": "/api/health",
            "chat": "/api/chat/message",
            "docs": "/docs"
        }
    }


@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat()
    }


@app.post("/api/chat/message")
async def chat_message(request: ChatMessageRequest):
    """
    Chat endpoint with Server-Sent Events streaming.

    This endpoint returns streaming responses in SSE format.
    """
    return StreamingResponse(
        generate_chat_stream(
            session_id=request.sessionId,
            message=request.message,
            language_mode=request.languageMode,
            context=request.context.dict() if request.context else None
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )


@app.get("/api/chat/sessions/{session_id}")
async def get_session(session_id: str):
    """Get session information."""
    return {
        "sessionId": session_id,
        "isValid": True,
        "expiresAt": int(datetime.utcnow().timestamp()) + 86400,
        "messageCount": 0
    }


if __name__ == "__main__":
    import uvicorn
    print("Starting Chatbot Test API...")
    print("Server will be available at: http://localhost:8001")
    print("API docs at: http://localhost:8001/docs")
    print("Health check at: http://localhost:8001/api/health")
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8001
    )
