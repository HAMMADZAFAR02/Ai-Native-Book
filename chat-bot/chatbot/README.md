# AI-Powered Book Chatbot - Backend API

Backend API for an AI-powered chatbot that enables learners to query and interact with technical book content using natural language. Built with FastAPI, Qdrant, Gemini, and Neon Postgres.

## Features

- 🤖 **OpenAI Agents SDK**: Production-ready agent framework with Gemini 2.0 Flash
- 🛠️ **Function Tools**: Automatic schema generation from Python type hints
- 📚 **Citation Tracking**: Every answer includes citations to specific book locations
- 🎯 **Selected-Text Mode**: Ask questions about highlighted text selections
- 👤 **Personalized Responses**: Adapts complexity based on user experience level
- 🌐 **Urdu Translation**: Multilingual support with technical term preservation
- ⚠️ **Safety Warnings**: Proactive safety guidance for robotics hardware queries
- 🔒 **Better Auth**: Secure JWT-based authentication
- 🧠 **Smart Query Understanding**: Agent extracts filters and reformulates queries automatically

## Tech Stack

- **Framework**: FastAPI 0.109+
- **AI Agents**: OpenAI Agents SDK with Gemini 2.0 Flash (official agent framework)
- **Vector DB**: Qdrant 1.7+ (semantic search)
- **Relational DB**: Neon Postgres (user data, sessions, logs)
- **AI Models**: Google Gemini (text-embedding-004 for embeddings, Gemini 2.0 Flash for all agents)
- **Auth**: Better Auth with JWT
- **Language**: Python 3.11+

## Project Structure

```
chatbot/
├── src/
│   ├── main.py              # FastAPI application
│   ├── api/                 # API endpoints
│   ├── auth/                # Authentication & JWT
│   ├── agents/              # RAG agents (retriever, answer, validator)
│   ├── rag/                 # RAG components (chunker, embedder, citation)
│   ├── services/            # Business logic (safety, translation)
│   ├── db/                  # Database clients
│   ├── config/              # Configuration
│   └── models.py            # Pydantic models
├── scripts/                 # Utility scripts
├── tests/                   # Test suites
├── requirements.txt         # Dependencies
└── .env.example             # Environment template
```

## Quick Start

### Prerequisites

- Python 3.11+
- Google Cloud account (Gemini API)
- Qdrant Cloud account or local instance
- Neon Postgres account

### Installation

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd chat-bot/chatbot
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys and database URLs
   ```

5. **Run database migrations**
   ```bash
   alembic upgrade head
   ```

6. **Index book content**
   ```bash
   python scripts/index_book.py \
     --book-id "robotics-book" \
     --book-version "1.0" \
     --content-path "data/sample_content.txt" \
     --chapter "Chapter 3: Kinematics" \
     --section "3.2 Inverse Kinematics" \
     --start-page 45
   ```

7. **Start server**
   ```bash
   uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
   ```

8. **Access API**
   - API: http://localhost:8000
   - Docs: http://localhost:8000/docs
   - Health: http://localhost:8000/api/health

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `POST /api/auth/logout` - Logout

### Query
- `POST /api/query` - Submit chatbot query (requires auth)
- `GET /api/query/{query_id}` - Retrieve previous query

### User Profile
- `GET /api/profiles/me` - Get current user profile
- `PUT /api/profiles/me` - Update user profile

### Sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions` - List user sessions
- `GET /api/sessions/{session_id}` - Get session details

### Health
- `GET /api/health` - System health check

## Usage Examples

### 1. Signup
```bash
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepass123",
    "full_name": "John Doe",
    "software_experience": "intermediate",
    "hardware_experience": "beginner",
    "role": "student"
  }'
```

### 2. Query Chatbot
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{
    "query_text": "What is inverse kinematics?",
    "interaction_mode": "full_book",
    "language": "en"
  }'
```

### 3. Selected-Text Query
```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{
    "query_text": "What does this mean?",
    "selected_text": "Inverse kinematics is the process...",
    "interaction_mode": "selected_text"
  }'
```

## Configuration

### Environment Variables

See `.env.example` for all configuration options. Key variables:

- `GOOGLE_API_KEY` - Gemini API key (used for all AI operations)
- `GEMINI_BASE_URL` - Gemini OpenAI-compatible endpoint
- `GEMINI_MODEL_RETRIEVER` - Model for retriever agent (default: gemini-2.0-flash)
- `GEMINI_MODEL_ANSWER` - Model for answer agent (default: gemini-2.0-flash)
- `GEMINI_MODEL_VALIDATOR` - Model for validator agent (default: gemini-2.0-flash)
- `QDRANT_URL` - Qdrant cluster URL
- `QDRANT_API_KEY` - Qdrant API key
- `DATABASE_URL` - Neon Postgres connection string
- `BETTER_AUTH_SECRET` - JWT secret (min 32 chars)

### RAG Configuration

- `CHUNK_SIZE=512` - Chunk size in tokens
- `CHUNK_OVERLAP=128` - Overlap between chunks
- `TOP_K_CHUNKS=5` - Number of chunks to retrieve
- `SIMILARITY_THRESHOLD=0.7` - Minimum similarity score

## Development

### Run Tests
```bash
pytest
pytest --cov=src --cov-report=html
```

### Code Formatting
```bash
black src/ tests/
flake8 src/ tests/
mypy src/
```

### Database Migrations
```bash
# Create migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback
alembic downgrade -1
```

## Architecture

### Intelligent RAG Pipeline with Gemini Agents

1. **Query Analysis (Gemini Agent)**: Gemini 2.0 Flash analyzes user query and extracts:
   - Search intent and reformulated query
   - Chapter/section filters from natural language
   - Optimal search parameters (top_k, threshold)

2. **Chunking**: Split book content into 512-token chunks with 128-token overlap
3. **Embedding**: Generate 768-dim vectors using Gemini text-embedding-004
4. **Retrieval**: Agent calls Qdrant with intelligent parameters
5. **Generation**: Synthesize answer using Gemini 2.0 Flash
6. **Validation**: Verify response accuracy using Gemini 2.0 Flash

### Three-Agent System (All Gemini 2.0 Flash)

- **Retriever Agent**: Intelligently queries vector database with function calling
- **Answer Agent**: Generates responses with citations
- **Validator Agent**: Verifies accuracy and detects hallucinations using LLM-based fact-checking

### Example: How the Agent Works

**User Query**: "What is inverse kinematics in chapter 3?"

**Gemini Agent Analysis**:
```json
{
  "search_query": "inverse kinematics",
  "chapter_filter": "Chapter 3",
  "top_k": 5,
  "score_threshold": 0.7
}
```

**Result**: Agent automatically extracts "Chapter 3" filter and searches only that chapter!

## Deployment

### Docker
```bash
docker build -t chatbot-api .
docker run -p 8000:8000 --env-file .env chatbot-api
```

### Production Checklist
- [ ] Set `APP_ENV=production`
- [ ] Generate secure `BETTER_AUTH_SECRET` (32+ chars)
- [ ] Configure production database URLs
- [ ] Set up HTTPS/TLS
- [ ] Configure CORS for production domains
- [ ] Set up monitoring (Sentry, Prometheus)
- [ ] Configure log aggregation
- [ ] Set up automated backups

## Troubleshooting

### Qdrant Connection Failed
- Verify `QDRANT_URL` and `QDRANT_API_KEY` in `.env`
- Check Qdrant cluster status

### Database Connection Failed
- Verify `DATABASE_URL` format: `postgresql://user:pass@host/db`
- Check Neon Postgres connection limits

### Gemini API Errors
- Verify `GOOGLE_API_KEY` is valid
- Check API quota limits
- Ensure Generative AI API is enabled

## Contributing

1. Create feature branch from `001-book-chatbot`
2. Implement changes with tests
3. Run linting and tests
4. Submit pull request

## License

[Your License Here]

## Support

For issues or questions:
- Check API documentation: http://localhost:8000/docs
- Review specification: `specs/001-book-chatbot/spec.md`
- See implementation plan: `specs/001-book-chatbot/plan.md`
