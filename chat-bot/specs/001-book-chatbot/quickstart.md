# Quickstart Guide

**Feature**: AI-Powered Book Chatbot
**Date**: 2026-01-17
**Audience**: Developers setting up local development environment

## Overview

This guide walks you through setting up the AI-Powered Book Chatbot development environment, running the application locally, and testing the core functionality.

## Prerequisites

### Required Software

- **Python**: 3.11 or higher
- **Docker**: 24.x or higher (for local databases)
- **Git**: Latest version

### Required Accounts & API Keys

- **Google Cloud Account**: For Gemini API access
  - Enable Generative AI API
  - Create API key at https://makersuite.google.com/app/apikey
- **Qdrant Cloud Account** (or local Qdrant instance)
  - Sign up at https://cloud.qdrant.io
  - Create a cluster and get API key
- **Neon Account**: For serverless Postgres
  - Sign up at https://neon.tech
  - Create a project and get connection string

## Project Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd chat-bot
git checkout 001-book-chatbot
```

### 2. Backend Setup

```bash
cd chatbot

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
pip install -r requirements-dev.txt
```

### 3. Environment Configuration

Create `.env` file in `chatbot/` directory:

```bash
# Copy example environment file
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Application
APP_ENV=development
APP_DEBUG=True
LOG_LEVEL=DEBUG

# Google Gemini API
GOOGLE_API_KEY=your_gemini_api_key_here

# Qdrant
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your_qdrant_api_key_here
QDRANT_COLLECTION=book_content_v1

# Neon Postgres
DATABASE_URL=postgresql://user:password@your-project.neon.tech/dbname?sslmode=require

# Redis (for caching)
REDIS_URL=redis://localhost:6379/0

# Security
JWT_SECRET_KEY=your_secret_key_here_change_in_production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_MINUTES=60

# Rate Limiting
RATE_LIMIT_PER_MINUTE=100
RATE_LIMIT_PER_IP=1000

# RAG Configuration
CHUNK_SIZE=512
CHUNK_OVERLAP=128
TOP_K_CHUNKS=5
SIMILARITY_THRESHOLD=0.7

# Session Configuration
SESSION_TIMEOUT_MINUTES=30
```

### 4. Database Setup

#### Run Postgres Migrations

```bash
# Initialize Alembic (first time only)
alembic init alembic

# Run migrations
alembic upgrade head
```

#### Seed Test Data

```bash
# Seed sample user profiles and safety warnings
python scripts/seed_test_data.py
```

### 5. Index Sample Book Content

```bash
# Index sample book content into Qdrant
python scripts/index_book_content.py \
  --book-id "sample-robotics-book" \
  --book-version "1.0" \
  --content-path "tests/fixtures/sample_book_content.txt"
```

### 6. Start Backend Server

```bash
# Start FastAPI server with hot reload
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

Backend API will be available at: http://localhost:8000

API documentation: http://localhost:8000/docs

## Testing the Application

### 1. Create a User Profile

```bash
curl -X POST http://localhost:8000/api/v1/profiles/me \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "full_name": "Test User",
    "experience_level": "intermediate",
    "role": "student",
    "language_preference": "en"
  }'
```

### 2. Create a Session

```bash
curl -X POST http://localhost:8000/api/v1/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "<user_id_from_step_1>",
    "interaction_mode": "full_book"
  }'
```

### 3. Submit a Query

```bash
curl -X POST http://localhost:8000/api/v1/query \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "What is inverse kinematics?",
    "session_id": "<session_id_from_step_2>",
    "interaction_mode": "full_book"
  }'
```

Expected response:
```json
{
  "query_id": "uuid",
  "response_text": "Inverse kinematics is...",
  "citations": [
    {
      "chunk_id": "uuid",
      "chapter": "Chapter 3: Robotics Fundamentals",
      "section": "3.2 Kinematics",
      "page_number": 45,
      "excerpt": "Inverse kinematics refers to..."
    }
  ],
  "validation_status": "passed"
}
```

### 4. Test Streaming Response

```bash
curl -X POST http://localhost:8000/api/v1/query/stream \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "Explain PID controllers",
    "session_id": "<session_id>",
    "interaction_mode": "full_book"
  }'
```

## Running Tests

### Backend Tests

```bash
cd chatbot

# Run all tests
pytest

# Run with coverage
pytest --cov=src --cov-report=html

# Run specific test categories
pytest tests/unit/          # Unit tests only
pytest tests/integration/   # Integration tests only
pytest tests/contract/      # API contract tests only
```

## Development Workflow

### 1. Code Style & Linting

```bash
# Format code
black src/ tests/

# Lint code
flake8 src/ tests/

# Type checking
mypy src/
```

### 2. Database Migrations

```bash
# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1
```

### 3. Adding New Book Content

```bash
# Index new book or chapter
python scripts/index_book_content.py \
  --book-id "your-book-id" \
  --book-version "1.0" \
  --content-path "path/to/content.txt" \
  --chunk-size 512 \
  --chunk-overlap 128
```

### 4. Clearing Caches

```bash
# Clear all caches
curl -X POST http://localhost:8000/api/v1/admin/cache/clear \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin_token>" \
  -d '{"cache_type": "all"}'
```

## Troubleshooting

### Issue: "Connection refused" to Qdrant

**Solution**: Ensure Qdrant is running and accessible. Check `QDRANT_URL` in `.env`.

```bash
# Test Qdrant connection
curl https://your-cluster.qdrant.io/collections
```

### Issue: "Database connection failed"

**Solution**: Verify Neon Postgres connection string in `.env`.

```bash
# Test database connection
python -c "from src.db.postgres import engine; print(engine.connect())"
```

### Issue: "Gemini API quota exceeded"

**Solution**: Check your Google Cloud quota limits. Consider using a different API key or requesting quota increase.

### Issue: Embeddings not generating

**Solution**: Verify `GOOGLE_API_KEY` is set correctly and Generative AI API is enabled in Google Cloud Console.

## Useful Commands

### View Logs

```bash
# Backend logs
tail -f logs/app.log
```

### Monitor Database

```bash
# Connect to Neon Postgres
psql $DATABASE_URL

# View active sessions
SELECT * FROM sessions WHERE active = TRUE;

# View recent queries
SELECT * FROM queries ORDER BY created_at DESC LIMIT 10;
```

### Monitor Qdrant

```bash
# View collection info
curl https://your-cluster.qdrant.io/collections/book_content_v1
```

### Check API Health

```bash
curl http://localhost:8000/health
```

## Next Steps

1. **Read Architecture Documentation**: See `docs/architecture.md` for system design details
2. **Review API Reference**: See `docs/api-reference.md` for complete API documentation
3. **Implement Tasks**: Run `/speckit.tasks` to generate implementation task breakdown
4. **Set Up CI/CD**: Configure GitHub Actions workflows in `.github/workflows/`

## Additional Resources

- **Specification**: `specs/001-book-chatbot/spec.md`
- **Implementation Plan**: `specs/001-book-chatbot/plan.md`
- **Data Model**: `specs/001-book-chatbot/data-model.md`
- **API Contracts**: `specs/001-book-chatbot/contracts/openapi.yaml`
- **Research Decisions**: `specs/001-book-chatbot/research.md`

## Support

For issues or questions:
- Check existing issues in the repository
- Review the specification and plan documents
- Consult the constitution at `.specify/memory/constitution.md`
