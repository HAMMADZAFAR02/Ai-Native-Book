#!/usr/bin/env python
"""
Render startup script for standalone RAG API.
This script reads the PORT environment variable and starts the server.
"""
import os
import uvicorn

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8001))

    # Import the FastAPI app from standalone_rag_simple
    from standalone_rag_simple import app

    print(f"Starting server on port {port}...")
    uvicorn.run(app, host="0.0.0.0", port=port)
