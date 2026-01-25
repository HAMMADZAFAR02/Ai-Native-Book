# Deployment Guide - AI Book Chatbot

## Overview

This project consists of two separate deployments:
1. **Backend** - FastAPI with RAG (Retrieval Augmented Generation)
2. **Frontend** - Docusaurus documentation site with embedded chatbot

Both deploy to Vercel from the same Git repository using different Root Directories.

---

## Prerequisites

Before deploying, ensure you have:

- ✅ GitHub account with this repository
- ✅ Vercel account (free tier works)
- ✅ Google Gemini API key ([Get it here](https://makersuite.google.com/app/apikey))
- ✅ Qdrant Cloud instance ([Create free account](https://cloud.qdrant.io/))
- ✅ Book content indexed in Qdrant (run `chat-bot/chatbot/index_book_simple.py`)

---

## Part 1: Deploy Backend (API)

### Step 1: Create Backend Project on Vercel

1. Go to https://vercel.com/new
2. Click **"Import Git Repository"**
3. Select your repository: `HAMMADZAFAR02/Ai-Native-Book`
4. Click **"Import"**

### Step 2: Configure Backend Project

**Project Settings:**
- **Project Name:** `ai-book-backend` (or any name you prefer)
- **Framework Preset:** `Other`
- **Root Directory:** `api` ⚠️ **CRITICAL - Must be exactly "api"**
- **Build Command:** Leave default (auto-detected)
- **Output Directory:** Leave default
- **Install Command:** Leave default

### Step 3: Add Backend Environment Variables

Click **"Environment Variables"** and add these:

| Variable Name | Value | Environment | Required |
|--------------|-------|-------------|----------|
| `GOOGLE_API_KEY` | Your Google Gemini API key | All | ✅ Yes |
| `QDRANT_URL` | Your Qdrant cloud URL | All | ✅ Yes |
| `QDRANT_API_KEY` | Your Qdrant API key | All | ✅ Yes |
| `QDRANT_COLLECTION` | `book_content_v1` | All | ✅ Yes |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://localhost:5173` | All | ✅ Yes |

**Note:** We'll update `ALLOWED_ORIGINS` later with your frontend URL.

### Step 4: Deploy Backend

1. Click **"Deploy"**
2. Wait 2-3 minutes for deployment to complete
3. **IMPORTANT:** Copy your backend URL (e.g., `https://ai-book-backend-xyz.vercel.app`)

### Step 5: Test Backend

Visit: `https://your-backend-url.vercel.app/api/health`

**Expected Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-01-25T...",
  "qdrant_connected": true,
  "gemini_configured": true
}
```

If you see this, your backend is working! ✅

---

## Part 2: Deploy Frontend (Docusaurus Site)

### Step 1: Create Frontend Project on Vercel

1. Go to https://vercel.com/new
2. Click **"Import Git Repository"**
3. Select the **SAME** repository: `HAMMADZAFAR02/Ai-Native-Book`
4. Click **"Import"**

### Step 2: Configure Frontend Project

**Project Settings:**
- **Project Name:** `ai-book-frontend` (or any name you prefer)
- **Framework Preset:** `Docusaurus 2` or `Other`
- **Root Directory:** `ai_book/website-v3` ⚠️ **CRITICAL - Must be exactly "ai_book/website-v3"**
- **Build Command:** `npm install && npm run build` (auto-detected)
- **Output Directory:** `build` (auto-detected)
- **Install Command:** `npm install` (auto-detected)

### Step 3: Add Frontend Environment Variable

Click **"Environment Variables"** and add:

| Variable Name | Value | Environment | Required |
|--------------|-------|-------------|----------|
| `CHATBOT_API_URL` | `https://your-backend-url.vercel.app` | All | ✅ Yes |

**IMPORTANT:** Use your actual backend URL from Part 1, Step 4!

**Example:**
```
CHATBOT_API_URL = https://ai-book-backend-xyz.vercel.app
```

**Must include:**
- ✅ `https://` protocol
- ✅ Full domain name
- ❌ NO trailing slash

### Step 4: Deploy Frontend

1. Click **"Deploy"**
2. Wait 3-5 minutes for deployment to complete
3. **IMPORTANT:** Copy your frontend URL (e.g., `https://ai-book-frontend-abc.vercel.app`)

### Step 5: Test Frontend

Visit: `https://your-frontend-url.vercel.app`

You should see:
- ✅ Docusaurus documentation site loads
- ✅ Chatbot icon in bottom-right corner
- ⚠️ Chatbot may not work yet (CORS not configured)

---

## Part 3: Connect Frontend and Backend (CORS)

### Step 1: Update Backend CORS

1. Go to https://vercel.com/dashboard
2. Click on your **backend project**
3. Click **"Settings"** → **"Environment Variables"**
4. Find `ALLOWED_ORIGINS`
5. Click **"..."** → **"Edit"**
6. **Replace the value with your frontend URL:**
   ```
   https://your-frontend-url.vercel.app
   ```
   **Example:**
   ```
   https://ai-book-frontend-abc.vercel.app
   ```
7. Click **"Save"**

### Step 2: Redeploy Backend

1. Click **"Deployments"** tab
2. Click **"..."** on the latest deployment
3. Click **"Redeploy"**
4. Wait 2 minutes

---

## Part 4: Final Testing

### Test 1: Backend Health Check

Visit: `https://your-backend-url.vercel.app/api/health`

**Expected:** JSON response with `"status": "healthy"`

### Test 2: Frontend Loads

Visit: `https://your-frontend-url.vercel.app`

**Expected:** Docusaurus site loads correctly

### Test 3: Chatbot Works

1. Click the **chatbot icon** (bottom-right corner)
2. Type a message: **"What is this book about?"**
3. **Expected:** You should see a streaming response from the AI

### Test 4: No CORS Errors

1. Open browser DevTools (F12)
2. Go to **Console** tab
3. Send a chatbot message
4. **Expected:** No CORS errors in console

---

## Troubleshooting

### Problem: "Backend health check failed: Health check timed out"

**Solution:**
- Check that `CHATBOT_API_URL` in frontend matches your backend URL exactly
- Ensure backend URL includes `https://`
- Redeploy frontend after updating environment variable

### Problem: CORS errors in browser console

**Solution:**
- Check that `ALLOWED_ORIGINS` in backend includes your frontend URL
- Ensure frontend URL includes `https://`
- Redeploy backend after updating CORS

### Problem: "apiBaseUrl must be a valid URL"

**Solution:**
- `CHATBOT_API_URL` must be a complete URL with protocol
- Correct: `https://backend.vercel.app`
- Wrong: `backend.vercel.app`

### Problem: Chatbot input field is disabled

**Solution:**
- Frontend can't connect to backend
- Check browser console for errors
- Verify `CHATBOT_API_URL` is set correctly
- Hard refresh browser (Ctrl+Shift+R)

---

## Environment Variables Summary

### Backend Environment Variables

```bash
# Required
GOOGLE_API_KEY=your_google_gemini_api_key
QDRANT_URL=https://your-qdrant-instance.cloud.qdrant.io
QDRANT_API_KEY=your_qdrant_api_key
QDRANT_COLLECTION=book_content_v1
ALLOWED_ORIGINS=https://your-frontend-url.vercel.app

# Optional (for advanced features)
LOCAL_LLM_ENABLED=false
LOCAL_LLM_BASE_URL=http://localhost:8000/v1
LOCAL_LLM_API_KEY=
LOCAL_LLM_MODEL=anthropic/claude-3.5-sonnet
OPENROUTER_API_KEY=
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet
```

### Frontend Environment Variables

```bash
# Required
CHATBOT_API_URL=https://your-backend-url.vercel.app
```

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    GitHub Repository                     │
│                 HAMMADZAFAR02/Ai-Native-Book            │
└────────────┬────────────────────────────┬───────────────┘
             │                            │
             │                            │
    ┌────────▼────────┐          ┌───────▼────────┐
    │  Vercel Project │          │ Vercel Project │
    │    (Backend)    │          │   (Frontend)   │
    │                 │          │                │
    │ Root: api/      │          │ Root: ai_book/ │
    │                 │          │      website-v3│
    │ FastAPI + RAG   │◄─────────┤                │
    │ Qdrant + Gemini │   CORS   │  Docusaurus    │
    └─────────────────┘          │  + Chatbot UI  │
                                 └────────────────┘
```

---

## Local Development

### Backend (Local)

```bash
cd chat-bot/chatbot
pip install -r requirements-render.txt
python standalone_rag_simple.py
```

Backend runs at: `http://localhost:8000`

### Frontend (Local)

```bash
cd ai_book/website-v3
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

**Note:** Update `CHATBOT_API_URL` to `http://localhost:8000` for local development.

---

## Deployment Checklist

Before deploying:

- [ ] Book content indexed in Qdrant
- [ ] Google Gemini API key obtained
- [ ] Qdrant cloud instance created
- [ ] Repository pushed to GitHub

Backend deployment:

- [ ] Backend project created on Vercel
- [ ] Root Directory set to `api`
- [ ] All environment variables added
- [ ] Backend deployed successfully
- [ ] Health check endpoint returns 200 OK
- [ ] Backend URL copied

Frontend deployment:

- [ ] Frontend project created on Vercel
- [ ] Root Directory set to `ai_book/website-v3`
- [ ] `CHATBOT_API_URL` environment variable added
- [ ] Frontend deployed successfully
- [ ] Frontend URL copied

Final configuration:

- [ ] Backend `ALLOWED_ORIGINS` updated with frontend URL
- [ ] Backend redeployed
- [ ] Chatbot tested and working
- [ ] No CORS errors in browser console

---

## Support

If you encounter issues:

1. Check the Vercel deployment logs
2. Check browser console for errors
3. Verify all environment variables are set correctly
4. Ensure Root Directory is correct for each project
5. Try clearing browser cache and hard refresh

---

## Notes

- Both projects deploy from the same Git repository
- Changes to `api/` folder trigger backend redeployment only
- Changes to `ai_book/website-v3/` folder trigger frontend redeployment only
- Environment variables are set per-project in Vercel dashboard
- Frontend environment variables are baked in at build time (static site)
- Backend environment variables are read at runtime (serverless functions)

---

**Last Updated:** January 25, 2026
