"""
Vercel serverless function entrypoint for FastAPI backend.
Vercel natively supports FastAPI - just export the 'app' variable.
"""
from app import app

# Vercel will automatically detect and serve the FastAPI app
# No Mangum wrapper needed - Vercel has native ASGI support

