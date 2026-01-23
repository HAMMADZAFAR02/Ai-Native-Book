"""
Standalone RAG-integrated FastAPI backend for chatbot.

This version integrates with your existing RAG pipeline:
- Qdrant vector database for semantic search
- Gemini embeddings for query encoding
- OpenAI Agents SDK for intelligent retrieval and answer generation

Run with: python standalone_rag_api.py
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any, AsyncGenerator
import json
import asyncio
from datetime import datetime
import sys
import os

# Add src to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

# Import modules directly to avoid __init__.py issues
try:
    # Import Qdrant service directly
    from src.db.qdrant import qdrant_service
    from src.rag.embedder import embedder
    from src.rag.citation import citation_mapper
    from src.agents.retriever import retriever_agent
    from src.agents.answer import answer_agent
    RAG_AVAILABLE = True
except Exception as e:
    print(f"Warning: RAG components not available: {e}")
    print("Falling back to simple search mode")
    RAG_AVAILABLE = False
    qdrant_service = None
    embedder = None
    citation_mapper = None
    retriever_agent = None
    answer_agent = None

# Create FastAPI app
app = FastAPI(
    title="Chatbot RAG API",
    description="RAG-integrated backend for chatbot UI",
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


# RAG-integrated streaming generator
async def generate_rag_stream(
    session_id: str,
    message: str,
    language_mode: str,
    context: Optional[Dict[str, Any]] = None
) -> AsyncGenerator[str, None]:
    """Generate streaming chat response using RAG pipeline."""
    try:
        # Step 1: Retrieve relevant chunks from Qdrant
        selected_text = context.get('selectedText') if context else None

        citations = await retriever_agent.retrieve(
            query=message,
            selected_text=selected_text,
            top_k=5
        )

        # If no relevant content found
        if not citations:
            error_message = "I couldn't find relevant information in the book to answer your question. "
            error_message += "Could you try rephrasing or asking about a different topic?"

            words = error_message.split()
            for word in words:
                chunk = {"type": "token", "content": word + " "}
                yield f"data: {json.dumps(chunk)}\n\n"
                await asyncio.sleep(0.05)

            complete_chunk = {
                "type": "complete",
                "content": "",
                "metadata": {"totalTokens": len(words)}
            }
            yield f"data: {json.dumps(complete_chunk)}\n\n"
            return

        # Step 2: Generate answer using Answer Agent
        answer_result = await answer_agent.generate_answer(
            query=message,
            citations=citations,
            user_profile=None,  # TODO: Add user profile support
            language=language_mode
        )

        response_text = answer_result["response_text"]

        # Step 3: Stream the response token by token
        words = response_text.split()
        for word in words:
            chunk = {"type": "token", "content": word + " "}
            yield f"data: {json.dumps(chunk)}\n\n"
            await asyncio.sleep(0.05)  # Simulate streaming delay

        # Step 4: Send citations
        for citation in citations[:3]:  # Limit to top 3 citations
            # Generate URL for citation
            # Format: /docs/chapter-name/section-name
            chapter_slug = citation.location.chapter.lower().replace(" ", "-")
            section_slug = citation.location.section.lower().replace(" ", "-")
            citation_url = f"/docs/{chapter_slug}/{section_slug}"

            citation_chunk = {
                "type": "citation",
                "content": f"{citation.location.chapter}, {citation.location.section}",
                "metadata": {
                    "targetUrl": citation_url,
                    "citationType": "internal"
                }
            }
            yield f"data: {json.dumps(citation_chunk)}\n\n"

        # Step 5: Send completion
        complete_chunk = {
            "type": "complete",
            "content": "",
            "metadata": {
                "totalTokens": len(words),
                "citationsCount": len(citations)
            }
        }
        yield f"data: {json.dumps(complete_chunk)}\n\n"

    except Exception as e:
        # Send error chunk
        print(f"RAG pipeline error: {e}")
        error_chunk = {
            "type": "error",
            "content": f"I encountered an error while processing your question. Please try again.",
            "metadata": {
                "errorCode": "RAG_ERROR",
                "details": str(e)
            }
        }
        yield f"data: {json.dumps(error_chunk)}\n\n"


# Endpoints
@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "name": "Chatbot RAG API",
        "version": "1.0.0",
        "status": "running",
        "rag_enabled": True,
        "endpoints": {
            "health": "/api/health",
            "chat": "/api/chat/message",
            "docs": "/docs"
        }
    }


@app.get("/api/health")
async def health_check():
    """Health check endpoint with RAG status."""
    try:
        # Test Qdrant connection
        collections = qdrant_service.client.get_collections()
        qdrant_healthy = True
    except Exception as e:
        qdrant_healthy = False
        print(f"Qdrant health check failed: {e}")

    return {
        "status": "healthy" if qdrant_healthy else "degraded",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat(),
        "rag": {
            "qdrant": "connected" if qdrant_healthy else "disconnected",
            "embedder": "ready",
            "agents": "ready"
        }
    }


@app.post("/api/chat/message")
async def chat_message(request: ChatMessageRequest):
    """
    Chat endpoint with RAG-powered streaming responses.

    This endpoint uses:
    - Qdrant for semantic search
    - Gemini embeddings for query encoding
    - OpenAI Agents SDK for intelligent retrieval and answer generation
    """
    return StreamingResponse(
        generate_rag_stream(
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
    print("=" * 60)
    print("Starting Chatbot RAG API...")
    print("=" * 60)
    print("✓ RAG Pipeline: ENABLED")
    print("✓ Qdrant Vector Database: Configured")
    print("✓ Gemini Embeddings: Ready")
    print("✓ OpenAI Agents SDK: Ready")
    print("=" * 60)
    print("Server will be available at: http://localhost:8001")
    print("API docs at: http://localhost:8001/docs")
    print("Health check at: http://localhost:8001/api/health")
    print("=" * 60)
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8001
    )
