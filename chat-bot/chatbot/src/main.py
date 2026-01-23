"""
FastAPI main application.

Initializes the chatbot backend API with CORS, middleware, and all routers.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .config.settings import settings
from .db.postgres import init_db, close_db
from .db.qdrant import qdrant_service
from .api import query, auth, sessions, profiles, health, chat


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager.

    Handles startup and shutdown events.
    """
    # Startup
    print("🚀 Starting AI-Powered Book Chatbot API...")

    # Initialize databases
    print("📊 Initializing Postgres database...")
    await init_db()

    print("🔍 Initializing Qdrant collection...")
    qdrant_service.init_collection()

    print("✅ Application started successfully!")

    yield

    # Shutdown
    print("🛑 Shutting down application...")
    await close_db()
    qdrant_service.close()
    print("✅ Shutdown complete")


# Create FastAPI application
app = FastAPI(
    title="AI-Powered Book Chatbot API",
    description="Backend API for AI-powered chatbot that answers questions from indexed book content",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router)
app.include_router(chat.router)  # Chat streaming endpoint
app.include_router(auth.router)
app.include_router(query.router)
app.include_router(sessions.router)
app.include_router(profiles.router)


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "name": "AI-Powered Book Chatbot API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "health": "/api/health"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "src.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.app_debug
    )
