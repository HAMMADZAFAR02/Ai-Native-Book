# AI Book Chatbot - Deployment Ready

This project contains an AI-powered book chatbot with RAG (Retrieval Augmented Generation) capabilities.

## Project Structure

- **chat-bot/chatbot/** - FastAPI backend with Qdrant vector database and RAG
- **ai_book/website-v3/** - Docusaurus frontend for book documentation

## Deployment on Render

This project is configured for deployment on Render using the `render.yaml` blueprint.

### Services

1. **Backend API** (`ai-book-chatbot-api`)
   - FastAPI application with RAG capabilities
   - Qdrant vector database integration
   - Google Gemini AI for embeddings and generation

2. **Frontend** (`ai-book-docusaurus`)
   - Docusaurus static site
   - Book documentation and chat interface

### Environment Variables Required

Set these in your Render dashboard:

- `GOOGLE_API_KEY` - Your Google Gemini API key
- `QDRANT_URL` - Your Qdrant cloud instance URL
- `QDRANT_API_KEY` - Your Qdrant API key

### Local Development

#### Backend
```bash
cd chat-bot/chatbot
pip install -r requirements-render.txt
python standalone_rag_simple.py
```

#### Frontend
```bash
cd ai_book/website-v3
npm install
npm start
```

## Features

- RAG-powered chatbot for book content
- Vector similarity search with Qdrant
- Google Gemini AI integration
- Docusaurus documentation site
- CORS-enabled API for frontend integration

## License

[Your License Here]
