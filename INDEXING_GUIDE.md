# How to Index Book Content into Qdrant

## What This Does

The indexing script will:
1. Read all markdown files from your book (`ai_book/website-v3/docs/`)
2. Split them into chunks (500 words with 100-word overlap)
3. Generate embeddings using Google Gemini (text-embedding-004)
4. Upload everything to your Qdrant database

**This is a ONE-TIME operation** that populates your vector database.

---

## Prerequisites

You need:
- ✅ Python 3.11+ installed
- ✅ Google Gemini API key
- ✅ Qdrant Cloud instance URL and API key
- ✅ Book markdown files (already in `ai_book/website-v3/docs/`)

---

## Step-by-Step Instructions

### Step 1: Navigate to the Indexing Directory

```bash
cd chat-bot/chatbot
```

### Step 2: Install Dependencies

```bash
pip install -r requirements-render.txt
```

Or install specific packages:
```bash
pip install qdrant-client google-generativeai python-dotenv
```

### Step 3: Create Environment File

Create a `.env` file in `chat-bot/chatbot/` directory:

```bash
# Windows Command Prompt
echo QDRANT_URL=your_qdrant_url > .env
echo QDRANT_API_KEY=your_qdrant_api_key >> .env
echo GOOGLE_API_KEY=your_google_api_key >> .env
```

**Or manually create `.env` file with:**
```env
QDRANT_URL=https://your-instance.cloud.qdrant.io
QDRANT_API_KEY=your_qdrant_api_key_here
GOOGLE_API_KEY=your_google_gemini_api_key_here
```

**IMPORTANT:** Use the SAME values you set in Vercel for your backend!

### Step 4: Run the Indexing Script

```bash
python index_book_simple.py
```

### Step 5: Wait for Completion

You'll see output like:
```
============================================================
Book Content Indexer
============================================================
Connecting to Qdrant Cloud: https://xxx.cloud.qdrant.io
Creating collection 'book_content_v1'...
Collection created!

Searching for markdown files in: D:\Agents\Claude\ai_book\website-v3\docs
Found 45 markdown files

[1/45] intro.md
Processing: ai_book\website-v3\docs\part-1-physical-ai\chapter-01\intro.md
  Created 12 chunks
  Generating embeddings...
  Uploaded 12 chunks

[2/45] what-is-physical-ai.md
...
```

**This will take 5-15 minutes** depending on how many files you have.

---

## Verification

After indexing completes, verify the data is in Qdrant:

### Option 1: Check Qdrant Dashboard

1. Go to https://cloud.qdrant.io/
2. Log in to your account
3. Click on your cluster
4. Click on "Collections"
5. You should see `book_content_v1` with points (chunks) in it

### Option 2: Test via Backend API

Visit your backend health endpoint:
```
https://your-backend.vercel.app/api/health
```

Should show:
```json
{
  "status": "healthy",
  "qdrant_connected": true,
  "gemini_configured": true
}
```

### Option 3: Test the Chatbot

1. Go to your frontend: `https://your-frontend.vercel.app`
2. Click the chatbot icon
3. Ask: **"What is Physical AI?"**
4. You should now get a detailed answer from the book! 🎉

---

## Troubleshooting

### Error: "Collection already exists"

This is fine! The script will use the existing collection. If you want to re-index:

```python
# Delete the collection first (in Python console)
from qdrant_client import QdrantClient
import os
from dotenv import load_dotenv

load_dotenv()
qdrant = QdrantClient(url=os.getenv("QDRANT_URL"), api_key=os.getenv("QDRANT_API_KEY"))
qdrant.delete_collection("book_content_v1")
```

Then run the indexing script again.

### Error: "No markdown files found"

The script looks for files in:
```
D:\Agents\Claude\ai_book\website-v3\docs\
```

Make sure you're running the script from `chat-bot/chatbot/` directory.

### Error: "Invalid API key"

Check that your `.env` file has the correct:
- `GOOGLE_API_KEY` - Get from https://makersuite.google.com/app/apikey
- `QDRANT_API_KEY` - Get from Qdrant Cloud dashboard

### Error: "Rate limit exceeded"

Google Gemini has rate limits. If you hit them:
- Wait a few minutes
- Run the script again (it will skip already-indexed files)

---

## What Gets Indexed

The script indexes:
- All `.md` files in `ai_book/website-v3/docs/`
- Extracts chapter and section from file paths
- Creates 500-word chunks with 100-word overlap
- Generates 768-dimensional embeddings
- Stores in Qdrant collection: `book_content_v1`

**Metadata stored with each chunk:**
- `chunk_text` - The actual text content
- `chapter` - Chapter name (e.g., "Chapter 01")
- `section` - Section name (e.g., "What Is Physical AI")
- `page_number` - Chunk number within the file
- `book_id` - "physical-ai-book"
- `book_version` - "1.0"
- `source_file` - Original file path

---

## After Indexing

Once indexing is complete:

1. ✅ Your Qdrant database has all book content
2. ✅ The chatbot can now retrieve relevant information
3. ✅ Users get book-specific answers instead of generic responses
4. ✅ Citations link back to the correct chapters/sections

**You only need to run this once!** (Unless you update the book content)

---

## Re-indexing (When You Update the Book)

If you add or modify book content:

1. Update the markdown files in `ai_book/website-v3/docs/`
2. Delete the old collection (see Troubleshooting above)
3. Run `python index_book_simple.py` again
4. Wait for completion
5. Test the chatbot

---

## Summary

```bash
# Quick command sequence
cd chat-bot/chatbot
pip install qdrant-client google-generativeai python-dotenv
# Create .env file with your credentials
python index_book_simple.py
# Wait 5-15 minutes
# Test chatbot - should now work!
```

---

**Next Step:** Run the indexing script now, then test your chatbot!
