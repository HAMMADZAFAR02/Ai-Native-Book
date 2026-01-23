"""
Vercel serverless function for FastAPI backend.
"""
from mangum import Mangum
from app import app

# Create Mangum handler for Vercel
handler = Mangum(app, lifespan="off")

