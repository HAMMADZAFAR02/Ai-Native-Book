# AI Book Chatbot - Vercel Deployment Ready

This project contains an AI-powered book chatbot with RAG (Retrieval Augmented Generation) capabilities.

## Project Structure

- **chat-bot/chatbot/** - FastAPI backend with Qdrant vector database and RAG
- **ai_book/website-v3/** - Docusaurus frontend for book documentation
- **api/** - Vercel serverless functions wrapper for the backend

## Deployment on Vercel

This project is configured for deployment on Vercel with a **single public URL**.

### Architecture

- **Frontend**: Docusaurus static site (served at root `/`)
- **Backend API**: FastAPI serverless functions (served at `/api/*`)
- **Single URL**: Both frontend and backend accessible from one domain

### Environment Variables Required

Set these in your Vercel project settings:

- `GOOGLE_API_KEY` - Your Google Gemini API key
- `QDRANT_URL` - Your Qdrant cloud instance URL
- `QDRANT_API_KEY` - Your Qdrant API key
- `QDRANT_COLLECTION` - `book_content_v1` (default)

### Deploy to Vercel

#### Option 1: Deploy via Vercel Dashboard

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Import your GitHub repository: `HAMMADZAFAR02/Ai-Native-Book`
4. Vercel will auto-detect the configuration from `vercel.json`
5. Add environment variables in project settings
6. Click **"Deploy"**

#### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Deploy to production
vercel --prod
```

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
- Single URL deployment on Vercel
- Serverless backend with FastAPI

## API Endpoints

Once deployed, your API will be available at:

- `https://your-app.vercel.app/api/health` - Health check
- `https://your-app.vercel.app/api/chat/message` - Chat endpoint
- `https://your-app.vercel.app/` - Docusaurus frontend

## Indexing Book Content

Before using the chatbot, index your book content into Qdrant:

```bash
cd chat-bot/chatbot
python index_book_simple.py
```

## License

[Your License Here]

