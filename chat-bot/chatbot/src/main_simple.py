"""
Simplified FastAPI application for chatbot testing.

This is a minimal version that only includes health and chat endpoints
without database dependencies.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import chat

# Create FastAPI application
app = FastAPI(
    title="AI-Powered Book Chatbot API (Test Mode)",
    description="Minimal backend for testing chatbot UI",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include chat router
app.include_router(chat.router)


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "name": "AI-Powered Book Chatbot API (Test Mode)",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "health": "/api/health"
    }


@app.get("/api/health")
async def health_check():
    """Simple health check endpoint."""
    return {
        "status": "healthy",
        "version": "1.0.0"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "src.main_simple:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
