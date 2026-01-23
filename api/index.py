"""
Vercel serverless function wrapper for FastAPI backend.
This adapts the standalone RAG API for Vercel's serverless environment.
"""
import sys
import os
from pathlib import Path

# Add the chatbot directory to Python path
current_dir = Path(__file__).parent
chatbot_dir = current_dir.parent / 'chat-bot' / 'chatbot'
sys.path.insert(0, str(chatbot_dir))

# Import the FastAPI app from standalone_rag_simple
from standalone_rag_simple import app
from mangum import Mangum

# Create Mangum handler for Vercel
handler = Mangum(app, lifespan="off")
