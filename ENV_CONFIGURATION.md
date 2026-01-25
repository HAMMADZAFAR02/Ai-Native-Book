# Environment Variable Configuration Summary

## ✅ Verification Complete - All URLs Use Environment Variables

Your code is **fully configured** to use environment variables for all backend and frontend URLs. No hardcoded production URLs exist.

---

## Backend Configuration (`api/app.py`)

### Frontend URL (CORS)

**Environment Variable:** `ALLOWED_ORIGINS`

**Code:**
```python
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**How it works:**
- ✅ Reads from `ALLOWED_ORIGINS` environment variable
- ✅ Supports multiple origins (comma-separated)
- ✅ Fallback: localhost URLs for local development
- ✅ No hardcoded production URLs

**Example values:**
```bash
# Local development
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

# Production
ALLOWED_ORIGINS=https://your-frontend.vercel.app

# Multiple production domains
ALLOWED_ORIGINS=https://frontend1.vercel.app,https://frontend2.vercel.app,https://custom-domain.com
```

---

## Frontend Configuration (`ai_book/website-v3/docusaurus.config.ts`)

### Backend URL

**Environment Variable:** `CHATBOT_API_URL`

**Code:**
```typescript
plugins: [
  [
    path.resolve(__dirname, './plugins/chatbot-plugin'),
    {
      // IMPORTANT: Set CHATBOT_API_URL environment variable in Vercel
      // This should point to your backend deployment URL
      apiBaseUrl: process.env.CHATBOT_API_URL || 'http://localhost:8000',
      enableUrdu: true,
      enableSafetyWarnings: true,
      // ... other config
    },
  ],
],
```

**How it works:**
- ✅ Reads from `CHATBOT_API_URL` environment variable
- ✅ Fallback: localhost:8000 for local development
- ✅ No hardcoded production URLs

**Example values:**
```bash
# Local development (default)
CHATBOT_API_URL=http://localhost:8000

# Production
CHATBOT_API_URL=https://your-backend.vercel.app
```

---

## Other Backend Environment Variables

All other configurations also use environment variables:

```python
# Qdrant Configuration
QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", "")
QDRANT_COLLECTION = os.getenv("QDRANT_COLLECTION", "book_content_v1")

# Google Gemini API
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")

# Local LLM (Optional)
LOCAL_LLM_ENABLED = os.getenv("LOCAL_LLM_ENABLED", "false").lower() == "true"
LOCAL_LLM_BASE_URL = os.getenv("LOCAL_LLM_BASE_URL", "http://localhost:8000/v1")
LOCAL_LLM_API_KEY = os.getenv("LOCAL_LLM_API_KEY", "")
LOCAL_LLM_MODEL = os.getenv("LOCAL_LLM_MODEL", "anthropic/claude-3.5-sonnet")

# OpenRouter (Optional)
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "anthropic/claude-3.5-sonnet")
```

---

## Deployment Workflow

### Step 1: Deploy Backend

1. Create Vercel project with Root Directory: `api`
2. Set environment variables:
   ```bash
   GOOGLE_API_KEY=your_key
   QDRANT_URL=https://your-qdrant.cloud.qdrant.io
   QDRANT_API_KEY=your_key
   QDRANT_COLLECTION=book_content_v1
   ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
   ```
3. Deploy
4. Copy backend URL: `https://your-backend.vercel.app`

### Step 2: Deploy Frontend

1. Create Vercel project with Root Directory: `ai_book/website-v3`
2. Set environment variable:
   ```bash
   CHATBOT_API_URL=https://your-backend.vercel.app
   ```
3. Deploy
4. Copy frontend URL: `https://your-frontend.vercel.app`

### Step 3: Update Backend CORS

1. Update backend environment variable:
   ```bash
   ALLOWED_ORIGINS=https://your-frontend.vercel.app
   ```
2. Redeploy backend

### Step 4: Test

- Visit frontend URL
- Chatbot should work with no CORS errors

---

## Environment Variable Summary

### Backend (Vercel Project Settings)

| Variable | Required | Example | Purpose |
|----------|----------|---------|---------|
| `GOOGLE_API_KEY` | ✅ Yes | `AIza...` | Google Gemini API access |
| `QDRANT_URL` | ✅ Yes | `https://xxx.cloud.qdrant.io` | Qdrant vector database |
| `QDRANT_API_KEY` | ✅ Yes | `xxx...` | Qdrant authentication |
| `QDRANT_COLLECTION` | ✅ Yes | `book_content_v1` | Collection name |
| `ALLOWED_ORIGINS` | ✅ Yes | `https://frontend.vercel.app` | Frontend URL for CORS |
| `LOCAL_LLM_ENABLED` | ❌ No | `false` | Enable local LLM |
| `LOCAL_LLM_API_KEY` | ❌ No | `xxx...` | Local LLM API key |
| `OPENROUTER_API_KEY` | ❌ No | `xxx...` | OpenRouter API key |

### Frontend (Vercel Project Settings)

| Variable | Required | Example | Purpose |
|----------|----------|---------|---------|
| `CHATBOT_API_URL` | ✅ Yes | `https://backend.vercel.app` | Backend API URL |

---

## Local Development

### Backend

```bash
cd chat-bot/chatbot

# Create .env file
cat > .env << EOF
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=
QDRANT_COLLECTION=book_content_v1
GOOGLE_API_KEY=your_key_here
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
EOF

# Run backend
python standalone_rag_simple.py
```

Backend runs at: `http://localhost:8000`

### Frontend

```bash
cd ai_book/website-v3

# No .env needed - uses default localhost:8000
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## Verification Checklist

- [x] Backend CORS uses `ALLOWED_ORIGINS` environment variable
- [x] Frontend uses `CHATBOT_API_URL` environment variable
- [x] No hardcoded production URLs in code
- [x] Localhost fallbacks for local development
- [x] All other configs use environment variables
- [x] Documentation complete (DEPLOYMENT_GUIDE.md)

---

## Key Points

1. ✅ **Fully Environment-Based**: All URLs configured via environment variables
2. ✅ **No Hardcoded URLs**: No production URLs in the codebase
3. ✅ **Development-Friendly**: Localhost fallbacks for local development
4. ✅ **Flexible**: Can deploy to any domain by changing env vars
5. ✅ **Secure**: CORS properly configured per environment

---

## Example: Multiple Environments

You can deploy to multiple environments by using different environment variables:

### Staging Environment

**Backend:**
```bash
ALLOWED_ORIGINS=https://staging-frontend.vercel.app
```

**Frontend:**
```bash
CHATBOT_API_URL=https://staging-backend.vercel.app
```

### Production Environment

**Backend:**
```bash
ALLOWED_ORIGINS=https://production-frontend.vercel.app,https://www.yourdomain.com
```

**Frontend:**
```bash
CHATBOT_API_URL=https://production-backend.vercel.app
```

---

## Conclusion

Your code is **100% deployment-ready** with full environment variable support:

- ✅ Backend takes frontend URL from `ALLOWED_ORIGINS`
- ✅ Frontend takes backend URL from `CHATBOT_API_URL`
- ✅ No hardcoded production URLs
- ✅ Works in development and production
- ✅ Fully documented

**You can now deploy to Vercel following the DEPLOYMENT_GUIDE.md!**
