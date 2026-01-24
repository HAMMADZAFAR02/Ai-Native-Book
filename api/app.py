"""
Simplified RAG-integrated FastAPI backend for chatbot.

This version uses direct Qdrant and Gemini integration without complex dependencies.
Run with: python standalone_rag_simple.py
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any, AsyncGenerator, List
import json
import asyncio
from datetime import datetime
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Qdrant and AI imports
from qdrant_client import QdrantClient
import google.generativeai as genai
from openai import OpenAI

# Create FastAPI app
app = FastAPI(
    title="Chatbot RAG API (Simple)",
    description="Simplified RAG backend for chatbot UI",
    version="1.0.0",
)

# Configure CORS
# Get allowed origins from environment variable
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration from environment
QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", "")
QDRANT_COLLECTION = os.getenv("QDRANT_COLLECTION", "book_content_v1")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")

# Local LLM Configuration (Highest Priority)
LOCAL_LLM_ENABLED = os.getenv("LOCAL_LLM_ENABLED", "false").lower() == "true"
LOCAL_LLM_BASE_URL = os.getenv("LOCAL_LLM_BASE_URL", "http://localhost:8000/v1")
LOCAL_LLM_API_KEY = os.getenv("LOCAL_LLM_API_KEY", "")
LOCAL_LLM_MODEL = os.getenv("LOCAL_LLM_MODEL", "anthropic/claude-3.5-sonnet")

# OpenRouter Configuration (Fallback)
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "anthropic/claude-3.5-sonnet")

# Initialize clients
qdrant_client = None
gemini_configured = False
local_llm_client = None
openrouter_client = None

try:
    # Connect to Qdrant (cloud or local)
    if QDRANT_API_KEY:
        qdrant_client = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)
        print(f"[OK] Qdrant connected (cloud): {QDRANT_URL}")
    else:
        qdrant_client = QdrantClient(url=QDRANT_URL)
        print(f"[OK] Qdrant connected (local): {QDRANT_URL}")
except Exception as e:
    print(f"[ERROR] Qdrant connection failed: {e}")

try:
    if GOOGLE_API_KEY:
        genai.configure(api_key=GOOGLE_API_KEY)
        gemini_configured = True
        print(f"[OK] Gemini API configured")
except Exception as e:
    print(f"[ERROR] Gemini configuration failed: {e}")

try:
    if LOCAL_LLM_ENABLED and LOCAL_LLM_API_KEY:
        local_llm_client = OpenAI(
            base_url=LOCAL_LLM_BASE_URL,
            api_key=LOCAL_LLM_API_KEY
        )
        print(f"[OK] Local LLM configured: {LOCAL_LLM_BASE_URL} ({LOCAL_LLM_MODEL})")
except Exception as e:
    print(f"[ERROR] Local LLM configuration failed: {e}")

try:
    if OPENROUTER_API_KEY:
        openrouter_client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=OPENROUTER_API_KEY
        )
        print(f"[OK] OpenRouter configured: {OPENROUTER_MODEL}")
except Exception as e:
    print(f"[ERROR] OpenRouter configuration failed: {e}")


# Models
class ChatContext(BaseModel):
    selectedText: str
    sourceUrl: str


class ChatMessageRequest(BaseModel):
    sessionId: str
    message: str
    languageMode: str = "en"
    context: Optional[ChatContext] = None


def get_query_embedding(query: str) -> List[float]:
    """Generate embedding for query using Gemini."""
    try:
        result = genai.embed_content(
            model="models/text-embedding-004",
            content=query,
            task_type="retrieval_query"
        )
        return result['embedding']
    except Exception as e:
        print(f"Embedding error: {e}")
        return None


def search_qdrant(query_vector: List[float], limit: int = 5) -> List[Dict[str, Any]]:
    """Search Qdrant for relevant chunks."""
    try:
        results = qdrant_client.query_points(
            collection_name=QDRANT_COLLECTION,
            query=query_vector,
            limit=limit,
            score_threshold=0.65,
            with_payload=True,
        )

        return [
            {
                "score": point.score,
                "chapter": point.payload.get("chapter", "Unknown"),
                "section": point.payload.get("section", "Unknown"),
                "page": point.payload.get("page_number", 0),
                "text": point.payload.get("chunk_text", "")
            }
            for point in results.points
        ]
    except Exception as e:
        print(f"Qdrant search error: {e}")
        return []


async def generate_answer_with_gemini(query: str, context_chunks: List[Dict], language: str = "en") -> str:
    """Generate answer using Gemini with retrieved context."""
    try:
        # Build context from chunks
        context_text = "\n\n".join([
            f"[Source: {chunk['chapter']}, {chunk['section']}, Page {chunk['page']}]\n{chunk['text']}"
            for chunk in context_chunks
        ])

        # Build prompt
        prompt = f"""You are an AI assistant helping learners understand technical book content.

CRITICAL RULES:
1. Answer ONLY using information from the provided sources below
2. NEVER use external knowledge or training data
3. Include citations in your response (e.g., "According to Chapter 3...")
4. If the sources don't contain enough information, say so explicitly
5. Never hallucinate or make up information

SOURCES:
{context_text}

USER QUESTION:
{query}

Provide a clear, accurate answer based ONLY on the sources above. Include citations to specific sources."""

        if language == "ur":
            prompt += "\n\nRespond in Urdu, but keep ALL technical terms in English."

        # Generate response with Gemini (using correct model name for v1beta API)
        model = genai.GenerativeModel('gemini-2.0-flash-exp')
        response = model.generate_content(prompt)

        return response.text

    except Exception as e:
        print(f"Gemini generation error: {e}")
        print(f"Error type: {type(e).__name__}")
        import traceback
        traceback.print_exc()
        return "I apologize, but I encountered an error generating a response. Please try again."


async def generate_answer_with_openrouter(query: str, context_chunks: List[Dict], language: str = "en") -> str:
    """Generate answer using OpenRouter with retrieved context."""
    try:
        # Build context from chunks
        context_text = "\n\n".join([
            f"[Source: {chunk['chapter']}, {chunk['section']}, Page {chunk['page']}]\n{chunk['text']}"
            for chunk in context_chunks
        ])

        # Build prompt
        system_prompt = """You are an AI assistant helping learners understand technical book content.

CRITICAL RULES:
1. Answer ONLY using information from the provided sources
2. NEVER use external knowledge or training data
3. Include citations in your response (e.g., "According to Chapter 3...")
4. If the sources don't contain enough information, say so explicitly
5. Never hallucinate or make up information"""

        user_prompt = f"""SOURCES:
{context_text}

USER QUESTION:
{query}

Provide a clear, accurate answer based ONLY on the sources above. Include citations to specific sources."""

        if language == "ur":
            user_prompt += "\n\nRespond in Urdu, but keep ALL technical terms in English."

        # Generate response with OpenRouter
        response = openrouter_client.chat.completions.create(
            model=OPENROUTER_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.7,
            max_tokens=500
        )

        return response.choices[0].message.content

    except Exception as e:
        print(f"OpenRouter generation error: {e}")
        print(f"Error type: {type(e).__name__}")
        import traceback
        traceback.print_exc()
        return "I apologize, but I encountered an error generating a response. Please try again."


async def generate_answer_with_local_llm(query: str, context_chunks: List[Dict], language: str = "en") -> str:
    """Generate answer using Local LLM (Kiro Gateway) with retrieved context."""
    try:
        # Build context from chunks
        context_text = "\n\n".join([
            f"[Source: {chunk['chapter']}, {chunk['section']}, Page {chunk['page']}]\n{chunk['text']}"
            for chunk in context_chunks
        ])

        # Build prompt
        system_prompt = """You are an AI assistant helping learners understand technical book content.

CRITICAL RULES:
1. Answer ONLY using information from the provided sources
2. NEVER use external knowledge or training data
3. Include citations in your response (e.g., "According to Chapter 3...")
4. If the sources don't contain enough information, say so explicitly
5. Never hallucinate or make up information"""

        user_prompt = f"""SOURCES:
{context_text}

USER QUESTION:
{query}

Provide a clear, accurate answer based ONLY on the sources above. Include citations to specific sources."""

        if language == "ur":
            user_prompt += "\n\nRespond in Urdu, but keep ALL technical terms in English."

        # Generate response with Local LLM
        response = local_llm_client.chat.completions.create(
            model=LOCAL_LLM_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.7,
            max_tokens=800
        )

        return response.choices[0].message.content

    except Exception as e:
        print(f"Local LLM generation error: {e}")
        print(f"Error type: {type(e).__name__}")
        import traceback
        traceback.print_exc()
        return "I apologize, but I encountered an error generating a response. Please try again."


# RAG-integrated streaming generator
async def generate_rag_stream(
    session_id: str,
    message: str,
    language_mode: str,
    context: Optional[Dict[str, Any]] = None
) -> AsyncGenerator[str, None]:
    """Generate streaming chat response using RAG pipeline."""
    try:
        # Check if RAG is available
        if not qdrant_client or not gemini_configured:
            error_msg = "RAG system is not configured. Please set QDRANT_URL and GOOGLE_API_KEY environment variables."
            words = error_msg.split()
            for word in words:
                chunk = {"type": "token", "content": word + " "}
                yield f"data: {json.dumps(chunk)}\n\n"
                await asyncio.sleep(0.05)

            complete_chunk = {"type": "complete", "content": "", "metadata": {"totalTokens": len(words)}}
            yield f"data: {json.dumps(complete_chunk)}\n\n"
            return

        # Step 1: Get query embedding
        query_vector = get_query_embedding(message)
        if not query_vector:
            raise Exception("Failed to generate query embedding")

        # Step 2: Search Qdrant for relevant chunks
        chunks = search_qdrant(query_vector, limit=5)

        if not chunks:
            error_msg = "I couldn't find relevant information in the book to answer your question. Could you try rephrasing?"
            words = error_msg.split()
            for word in words:
                chunk = {"type": "token", "content": word + " "}
                yield f"data: {json.dumps(chunk)}\n\n"
                await asyncio.sleep(0.05)

            complete_chunk = {"type": "complete", "content": "", "metadata": {"totalTokens": len(words)}}
            yield f"data: {json.dumps(complete_chunk)}\n\n"
            return

        # Step 3: Generate answer with Local LLM (priority: Local > OpenRouter > Gemini)
        if local_llm_client:
            answer = await generate_answer_with_local_llm(message, chunks, language_mode)
        elif openrouter_client:
            answer = await generate_answer_with_openrouter(message, chunks, language_mode)
        else:
            answer = await generate_answer_with_gemini(message, chunks, language_mode)

        # Step 4: Stream the response token by token
        words = answer.split()
        for word in words:
            chunk = {"type": "token", "content": word + " "}
            yield f"data: {json.dumps(chunk)}\n\n"
            await asyncio.sleep(0.05)

        # Step 5: Send citations
        for i, chunk_data in enumerate(chunks[:3]):  # Top 3 citations
            chapter_slug = chunk_data['chapter'].lower().replace(" ", "-")
            section_slug = chunk_data['section'].lower().replace(" ", "-")
            citation_url = f"/docs/{chapter_slug}/{section_slug}"

            citation_chunk = {
                "type": "citation",
                "content": f"{chunk_data['chapter']}, {chunk_data['section']}",
                "metadata": {
                    "targetUrl": citation_url,
                    "citationType": "internal"
                }
            }
            yield f"data: {json.dumps(citation_chunk)}\n\n"

        # Step 6: Send completion
        complete_chunk = {
            "type": "complete",
            "content": "",
            "metadata": {"totalTokens": len(words), "citationsCount": len(chunks)}
        }
        yield f"data: {json.dumps(complete_chunk)}\n\n"

    except Exception as e:
        print(f"RAG pipeline error: {e}")
        error_chunk = {
            "type": "error",
            "content": "I encountered an error processing your question. Please try again.",
            "metadata": {"errorCode": "RAG_ERROR"}
        }
        yield f"data: {json.dumps(error_chunk)}\n\n"


# Endpoints
@app.get("/")
async def root():
    """Root endpoint."""
    llm_configured = local_llm_client is not None or gemini_configured or (openrouter_client is not None)
    active_llm = "local" if local_llm_client else ("openrouter" if openrouter_client else ("gemini" if gemini_configured else "none"))
    return {
        "name": "Chatbot RAG API (Simple)",
        "version": "1.0.0",
        "status": "running",
        "rag_enabled": qdrant_client is not None and llm_configured,
        "active_llm": active_llm,
        "endpoints": {
            "health": "/api/health",
            "chat": "/api/chat/message",
            "docs": "/docs"
        }
    }


@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    qdrant_healthy = False
    try:
        if qdrant_client:
            qdrant_client.get_collections()
            qdrant_healthy = True
    except:
        pass

    llm_configured = local_llm_client is not None or gemini_configured or (openrouter_client is not None)
    active_llm = "local" if local_llm_client else ("openrouter" if openrouter_client else ("gemini" if gemini_configured else "none"))

    return {
        "status": "healthy" if (qdrant_healthy and llm_configured) else "degraded",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat(),
        "rag": {
            "qdrant": "connected" if qdrant_healthy else "disconnected",
            "gemini": "configured" if gemini_configured else "not configured",
            "local_llm": "configured" if local_llm_client else "not configured",
            "openrouter": "configured" if openrouter_client else "not configured",
            "active_llm": active_llm
        }
    }


@app.post("/api/chat/message")
async def chat_message(request: ChatMessageRequest):
    """Chat endpoint with RAG-powered streaming."""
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
    print("Starting Simplified Chatbot RAG API...")
    print("=" * 60)
    print(f"[OK] Qdrant: {'Connected' if qdrant_client else 'Not configured'}")
    print(f"[OK] Gemini: {'Configured' if gemini_configured else 'Not configured'}")
    print(f"[OK] Local LLM: {'Configured' if local_llm_client else 'Not configured'}")
    if local_llm_client:
        print(f"     URL: {LOCAL_LLM_BASE_URL}")
        print(f"     Model: {LOCAL_LLM_MODEL}")
    print(f"[OK] OpenRouter: {'Configured' if openrouter_client else 'Not configured'}")
    if openrouter_client:
        print(f"     Model: {OPENROUTER_MODEL}")

    active_llm = "Local LLM" if local_llm_client else ("OpenRouter" if openrouter_client else ("Gemini" if gemini_configured else "None"))
    print(f"[OK] Active LLM: {active_llm}")
    print("=" * 60)
    print("Server will be available at: http://localhost:8001")
    print("API docs at: http://localhost:8001/docs")
    print("Health check at: http://localhost:8001/api/health")
    print("=" * 60)

    llm_configured = local_llm_client is not None or gemini_configured or (openrouter_client is not None)
    if not qdrant_client or not llm_configured:
        print("\n[WARNING] RAG system not fully configured!")
        print("Set these environment variables:")
        if not qdrant_client:
            print("  - QDRANT_HOST")
            print("  - QDRANT_PORT")
        if not llm_configured:
            print("  - LOCAL_LLM_ENABLED=true + LOCAL_LLM_API_KEY (for Local LLM)")
            print("  - GOOGLE_API_KEY (for Gemini)")
            print("  - OPENROUTER_API_KEY (for OpenRouter)")
        print()

    uvicorn.run(app, host="0.0.0.0", port=8001)
