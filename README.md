# AI Book Chatbot - Vercel Deployment Ready

This project contains an AI-powered book chatbot with RAG (Retrieval Augmented Generation) capabilities.

## Project Structure

- **chat-bot/chatbot/** - FastAPI backend with Qdrant vector database and RAG
- **ai_book/website-v3/** - Docusaurus frontend for book documentation
- **api/** - Vercel serverless functions wrapper for the backend

## 🎥 Demo Video

https://raw.githubusercontent.com/HAMMADZAFAR02/Ai-Native-Book/main/AI_NATIVE_BOOK.mp4

## Deployment on Vercel

This project uses **separate Vercel deployments** for frontend and backend, allowing independent scaling and configuration.

### Architecture

- **Frontend**: Docusaurus static site (separate Vercel project)
- **Backend API**: FastAPI serverless functions (separate Vercel project)
- **Communication**: Cross-origin requests from frontend to backend

### Environment Variables

#### Backend Environment Variables

Set these in your **backend** Vercel project settings:

**Required:**
- `GOOGLE_API_KEY` - Your Google Gemini API key
- `QDRANT_URL` - Your Qdrant cloud instance URL
- `QDRANT_API_KEY` - Your Qdrant API key
- `QDRANT_COLLECTION` - Collection name (default: `book_content_v1`)
- `ALLOWED_ORIGINS` - Comma-separated list of allowed frontend origins (e.g., `https://your-frontend.vercel.app,https://www.yourdomain.com`)

**Optional:**
- `LOCAL_LLM_ENABLED` - Enable local LLM (default: `false`)
- `LOCAL_LLM_BASE_URL` - Local LLM API URL
- `LOCAL_LLM_API_KEY` - Local LLM API key
- `LOCAL_LLM_MODEL` - Local LLM model name
- `OPENROUTER_API_KEY` - OpenRouter API key
- `OPENROUTER_MODEL` - OpenRouter model name

#### Frontend Environment Variables

Set these in your **frontend** Vercel project settings:

**Required:**
- `CHATBOT_API_URL` - Full URL to your backend API (e.g., `https://your-backend.vercel.app`)

**Note:** Frontend environment variables must be set at build time as Docusaurus is a static site generator.

### Deploy to Vercel

#### Step 1: Deploy Backend First

**Via Vercel Dashboard:**

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Configure the project:
   - **Project Name**: `your-project-backend` (or any name you prefer)
   - **Root Directory**: `api`
   - **Framework Preset**: Other
5. Add backend environment variables (see Backend Environment Variables above)
6. Click **"Deploy"**
7. **Important**: Note your backend URL (e.g., `https://your-project-backend.vercel.app`)

**Via Vercel CLI:**

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Navigate to backend directory
cd api

# Deploy
vercel

# Deploy to production
vercel --prod
```

#### Step 2: Deploy Frontend

**Via Vercel Dashboard:**

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Import the **same** GitHub repository
4. Configure the project:
   - **Project Name**: `your-project-frontend` (or any name you prefer)
   - **Root Directory**: `ai_book/website-v3`
   - **Framework Preset**: Docusaurus 2
5. Add frontend environment variables:
   - `CHATBOT_API_URL` = `https://your-project-backend.vercel.app` (use your actual backend URL from Step 1)
6. Click **"Deploy"**

**Via Vercel CLI:**

```bash
# Navigate to frontend directory
cd ai_book/website-v3

# Deploy
vercel

# Deploy to production
vercel --prod
```

#### Step 3: Update Backend CORS

After deploying the frontend, update your backend's CORS configuration:

1. Go to your backend Vercel project settings
2. Update the `ALLOWED_ORIGINS` environment variable to include your frontend URL:
   - Example: `https://your-project-frontend.vercel.app`
3. Redeploy the backend to apply changes

### Verification

After deployment, verify everything works:

1. **Backend Health Check**: Visit `https://your-backend.vercel.app/api/health`
   - Expected: `{"status": "healthy", ...}`

2. **Frontend Loads**: Visit `https://your-frontend.vercel.app`
   - Verify the site loads correctly

3. **Chatbot Works**:
   - Click the chatbot icon on the frontend
   - Send a test message
   - Verify you receive a streaming response
   - Check browser console for any CORS errors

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

