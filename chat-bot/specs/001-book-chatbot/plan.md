# Implementation Plan: AI-Powered Book Chatbot

**Branch**: `001-book-chatbot` | **Date**: 2026-01-17 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-book-chatbot/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

This feature implements an AI-powered chatbot embedded in a technical book interface that enables learners to query and interact with book content using natural language. The system uses a RAG (Retrieval-Augmented Generation) architecture with Qdrant vector database for semantic search, Gemini models for embeddings and answer generation, and Neon Postgres for relational data storage. The chatbot operates strictly on indexed book content with citation tracking, supports multiple interaction modes (full-book search, selected-text contextual answering, personalized responses), includes Urdu translation capabilities, and enforces safety-first guidance for robotics content.

## Technical Context

**Language/Version**: Python 3.11+
**Primary Dependencies**: FastAPI 0.109+, Qdrant Client 1.7+, Google Generative AI SDK (text-embedding-004, Gemini 1.5 Flash), OpenAI Agent SDK, Pydantic 2.5+, SQLAlchemy 2.0+, Psycopg3 (async)
**Storage**: Qdrant (vector embeddings, 768-dim), Neon Postgres (user profiles, sessions, query logs, analytics)
**Testing**: pytest
**Target Platform**: Web API backend (FastAPI)
**Project Type**: Backend API
**Performance Goals**: <3 seconds response time for 95% of queries, top-5 chunk retrieval, 512 token chunks with 128 token overlap
**Constraints**: 100% content fidelity (no hallucinations), 100% citation accuracy, 30-minute session timeout, similarity score threshold >0.7
**Scale/Scope**: Full book indexing with semantic search, multi-user concurrent sessions, conversation context maintenance, multi-language support (English/Urdu)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Core Principles Alignment

**I. Content Fidelity (NON-NEGOTIABLE)**: ✅ PASS
- Feature spec explicitly requires FR-001: answers exclusively from indexed content
- Validator agent (FR-041) enforces no hallucinations or external knowledge leakage
- 100% content fidelity tracked in SC-002

**II. Source Verification**: ✅ PASS
- FR-002: explicit citations required with every response
- Citation entity tracks section, page, chapter references
- FR-024: citation mapping links chunks to original book locations

**III. Context Awareness**: ✅ PASS
- FR-004: full-book search mode supported
- FR-005: selected-text mode constrains responses to highlighted content
- FR-006/FR-007: user profile-based personalization
- FR-030: Qdrant payload filtering for scope control

**IV. Multilingual Support with Technical Integrity**: ✅ PASS
- FR-009: Urdu translation mode supported
- FR-010: technical terms, code, API references preserved in English
- SC-005: 100% accuracy for technical term preservation

**V. Safety-First Robotics Guidance**: ✅ PASS
- FR-011: robotics queries trigger safety warnings
- FR-012: simulation-first testing emphasized
- SC-006: 100% coverage for safety warnings on hardware queries

**VI. Requirements Alignment**: ✅ PASS
- FR-018: responses validated against SpecKitPlus specifications
- Specification Reference entity links to functional requirements
- Constitution principles directly mapped to functional requirements

### Technical Constraints Compliance

**Response Generation**: ✅ PASS
- Adaptive response length based on query complexity (constitution v1.1.0)
- FR-014: clarifying questions when ambiguous (fallback behavior)
- Performance target: <3 seconds for 95% of queries (SC-001)

**Content Boundaries**: ✅ PASS
- FR-003: explicit "not covered" message for out-of-scope queries
- FR-019: deprecated content marked as such
- SC-008: 95% accuracy identifying out-of-scope queries

### Quality Standards Compliance

**Answer Quality Gates**: ✅ PASS
- All five quality gates from constitution mapped to functional requirements:
  1. Source verification → FR-002 (citations)
  2. Completeness → FR-014 (clarifying questions)
  3. Accuracy → FR-041 (validator agent)
  4. Safety check → FR-011 (robotics warnings)
  5. Language consistency → FR-010 (technical term preservation)

**User Experience**: ✅ PASS
- FR-007: clarity through profile-based adaptation
- FR-015: actionability (offer to search full book when needed)
- FR-014: error handling with clarifying questions
- Analytics tracking for feedback loop (FR-053)

### Governance Compliance

**Auditability**: ✅ PASS
- FR-013: all queries, retrievals, and responses logged
- FR-051/FR-052: comprehensive logging for audit
- FR-056: anonymization/pseudonymization for privacy

**GATE STATUS**: ✅ ALL GATES PASSED - Proceed to Phase 0 Research

## Phase 0: Research & Technology Selection

**Status**: ✅ COMPLETED

**Artifacts Generated**:
- `research.md`: Technology stack decisions, best practices, and architectural patterns

**Key Decisions**:
- Embedding model: Google Gemini text-embedding-004 (768 dimensions)
- RAG configuration: 512 tokens with 128 token overlap
- Language model: Gemini 1.5 Flash for answer generation
- Retrieval: Top-5 chunks with similarity threshold >0.7
- Session timeout: 30 minutes of inactivity
- Vector database: Qdrant for semantic search
- Relational database: Neon serverless Postgres
- Backend framework: FastAPI with async/await
- Agent orchestration: OpenAI Agent SDK

## Phase 1: Design & Contracts

**Status**: ✅ COMPLETED

**Artifacts Generated**:
- `data-model.md`: Entity schemas, relationships, validation rules
- `contracts/openapi.yaml`: API contract specifications
- `quickstart.md`: Developer setup and onboarding guide

**Key Design Elements**:
- 8 core entities: BookContentChunk, UserProfile, Session, Query, Response, AnalyticsRecord, SafetyWarning, SpecificationReference
- Hybrid storage: Qdrant for vectors, Postgres for relational data
- Three-agent pipeline: Retriever → Answer → Validator
- Multi-level caching strategy for performance optimization

## Constitution Check (Post-Design)

*GATE: Re-evaluation after Phase 1 design completion*

### Core Principles Alignment (Re-check)

**I. Content Fidelity (NON-NEGOTIABLE)**: ✅ PASS
- Data model enforces validation_status on all responses
- Validator agent integrated into pipeline design
- BookContentChunk entity preserves source attribution

**II. Source Verification**: ✅ PASS
- Response entity requires citations array (NOT NULL)
- Citation schema includes chunk_id, chapter, section, page_number, excerpt
- API contracts enforce citation presence in response payload

**III. Context Awareness**: ✅ PASS
- Session entity stores interaction_mode and conversation_context
- UserProfile entity captures experience_level, role, learning_preferences
- API supports mode switching without session loss

**IV. Multilingual Support with Technical Integrity**: ✅ PASS
- Response entity includes language field
- Translation service designed to preserve technical terms
- API contracts specify language parameter

**V. Safety-First Robotics Guidance**: ✅ PASS
- SafetyWarning entity with trigger_keywords and severity levels
- Response entity includes safety_warnings array
- Safety service integrated into answer generation pipeline

**VI. Requirements Alignment**: ✅ PASS
- SpecificationReference entity links to functional requirements
- Validator agent uses spec references for compliance checking
- Data model aligns with all FR-XXX requirements from spec

### Technical Constraints Compliance (Re-check)

**Response Generation**: ✅ PASS
- Generation metadata tracks latency, tokens, model parameters
- Analytics entity captures query_latency for <3s target monitoring
- Streaming support designed into API contracts

**Content Boundaries**: ✅ PASS
- Query entity logs all requests for audit
- Response validation_status tracks out-of-scope handling
- Analytics tracks error_rate for out-of-scope queries

### Quality Standards Compliance (Re-check)

**Answer Quality Gates**: ✅ PASS
- All five quality gates enforced in data model and API design
- Validator agent verifies each gate before response delivery
- Analytics entity tracks compliance metrics

**User Experience**: ✅ PASS
- Session management with 30-minute sliding window
- Profile-based personalization in data model
- API supports feedback and rating mechanisms

### Governance Compliance (Re-check)

**Auditability**: ✅ PASS
- All entities include created_at timestamps
- Query and Response entities provide complete audit trail
- Analytics entity enables compliance reporting

**GATE STATUS**: ✅ ALL GATES PASSED - Design approved, ready for Phase 2 (Task Generation)

## Implementation Readiness

**Architecture**: ✅ Fully specified with chatbot/ backend structure
**Data Model**: ✅ Complete with 8 entities and relationships
**API Contracts**: ✅ OpenAPI specification generated
**Technology Stack**: ✅ All dependencies identified and justified
**Developer Onboarding**: ✅ Quickstart guide complete
**Constitution Compliance**: ✅ All principles and constraints satisfied

**Next Step**: Run `/speckit.tasks` to generate implementation task breakdown in `tasks.md`

## Scope & Boundaries

**Phase 1 Implementation**: Backend API Only

This plan focuses exclusively on the backend API implementation. The system provides RESTful endpoints that can be consumed by any frontend client.

**Frontend Integration**: The frontend (book reader UI) is implemented separately in the `book/` directory and is outside the scope of this plan. The frontend will consume the backend API endpoints.

**Selected-Text Mode**: The API accepts an optional `selected_text` parameter in query requests. When provided, the retrieval agent constrains its search to only the provided text content. This enables frontend clients to implement text selection features without backend changes.

**API-First Design**: All functionality is exposed through well-defined API endpoints with OpenAPI documentation, enabling multiple client implementations (web, mobile, CLI, etc.).

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
chatbot/
├── src/
│   ├── main.py                 # FastAPI app with CORS
│   ├── api/
│   │   ├── query.py            # POST /query endpoint (main chatbot interaction)
│   │   ├── auth.py             # Authentication endpoints (signup, login, logout)
│   │   ├── sessions.py         # Session management endpoints
│   │   ├── profiles.py         # User profile CRUD endpoints
│   │   └── health.py           # Health check endpoint
│   ├── auth/
│   │   ├── better_auth.py      # Better Auth integration
│   │   └── middleware.py       # JWT validation middleware
│   ├── agents/
│   │   ├── retriever.py        # Qdrant search (OpenAI Agent SDK)
│   │   ├── answer.py           # Gemini generation (Gemini 1.5 Flash)
│   │   └── validator.py        # Validation agent
│   ├── rag/
│   │   ├── chunker.py          # Text chunking (512 tokens, 128 overlap)
│   │   ├── embedder.py         # Gemini embeddings (text-embedding-004)
│   │   └── citation.py         # Book citations mapping
│   ├── services/
│   │   ├── indexing.py         # Book indexing pipeline
│   │   ├── translation.py      # Urdu translation service
│   │   └── safety.py           # Safety warnings for robotics
│   ├── db/
│   │   ├── postgres.py         # Neon Postgres client (SQLAlchemy + Psycopg3)
│   │   ├── qdrant.py           # Qdrant client (vector search)
│   │   └── migrations/         # Alembic database migrations
│   ├── config/
│   │   └── settings.py         # Configuration management (Pydantic Settings)
│   └── models.py               # Pydantic models (Query, Response, UserProfile, etc.)
├── scripts/
│   ├── index_book.py           # Book content indexing script
│   └── seed_data.py            # Seed test data for development
├── tests/
│   ├── unit/
│   │   ├── test_chunker.py
│   │   ├── test_embedder.py
│   │   ├── test_agents.py
│   │   └── test_services.py
│   ├── integration/
│   │   ├── test_rag_pipeline.py
│   │   ├── test_api_endpoints.py
│   │   └── test_db_operations.py
│   └── contract/
│       └── test_api_contracts.py
├── requirements.txt            # Python dependencies
├── requirements-dev.txt        # Development dependencies (pytest, black, etc.)
├── .env.example                # Environment variable template
├── .gitignore                  # Git ignore patterns
├── README.md                   # Project documentation
├── Dockerfile                  # Container image definition
├── docker-compose.yml          # Local development environment
└── alembic.ini                 # Alembic migration configuration
```

**Structure Decision**: Backend-only architecture using Python/FastAPI. The backend follows a layered architecture:
- **api/**: HTTP endpoints and request handling (query, auth, sessions, profiles, health)
- **auth/**: Better Auth integration and JWT middleware
- **agents/**: Three-agent orchestration (retriever → answer → validator)
- **rag/**: RAG pipeline components (chunking, embedding, citation)
- **services/**: Business logic (indexing, translation, safety)
- **db/**: Database clients (Qdrant for vectors, Postgres for relational data)
- **config/**: Configuration management using Pydantic Settings
- **models.py**: Shared Pydantic schemas for type safety
- **scripts/**: Utility scripts for indexing and data seeding

This structure separates concerns clearly: RAG pipeline logic is isolated from agent orchestration, database access is abstracted through dedicated clients, and services handle cross-cutting concerns like translation and safety checks.

## Authentication & Authorization

**Authentication Provider**: Better Auth

The system uses Better Auth for user authentication and session management. Better Auth provides a modern, secure authentication solution with built-in support for JWT tokens, session management, and user registration.

### Architecture

**Components**:
- `src/auth/better_auth.py`: Better Auth client initialization and configuration
- `src/auth/middleware.py`: FastAPI middleware for JWT token validation
- `src/api/auth.py`: Authentication endpoints (signup, login, logout, token refresh)

**Authentication Flow**:
1. User signs up via `POST /api/auth/signup` with email, password, and experience data
2. Better Auth creates user account and returns JWT access token (30-minute expiration)
3. Client includes JWT token in `Authorization: Bearer <token>` header for subsequent requests
4. Middleware validates JWT on each protected endpoint
5. Token refresh available via `POST /api/auth/refresh` before expiration

### Signup Data Collection

During user registration, the system collects additional profile information:

**Required Fields**:
- `email`: User email address
- `password`: Secure password (Better Auth handles hashing)
- `full_name`: User's full name
- `software_experience`: Enum ["beginner", "intermediate", "advanced"]
- `hardware_experience`: Enum ["beginner", "intermediate", "advanced"]
- `role`: Enum ["student", "educator", "professional"]

**Optional Fields**:
- `language_preference`: ISO 639-1 code (default: "en")
- `learning_preferences`: JSON object with user preferences

The software and hardware experience levels enable personalized response generation tailored to the user's technical background.

### Token Configuration

**Access Token**:
- Expiration: 30 minutes
- Algorithm: HS256 (HMAC with SHA-256)
- Claims: user_id, email, role, experience_level, issued_at, expires_at

**Refresh Token**:
- Expiration: 7 days
- Stored securely in HTTP-only cookie
- Used to obtain new access tokens without re-authentication

### Environment Configuration

Required environment variables in `.env`:

```env
# Better Auth Configuration
BETTER_AUTH_SECRET=your_secret_key_here_min_32_chars
BETTER_AUTH_URL=http://localhost:8000
BETTER_AUTH_TOKEN_EXPIRATION=1800  # 30 minutes in seconds

# Database (Better Auth uses same Postgres instance)
DATABASE_URL=postgresql://user:password@host/dbname
```

**Security Notes**:
- `BETTER_AUTH_SECRET` must be at least 32 characters for production
- Secret should be generated using cryptographically secure random generator
- Never commit secrets to version control
- Rotate secrets periodically in production

### Protected Endpoints

All API endpoints except `/auth/*` and `/health` require valid JWT authentication:

**Public Endpoints** (no auth required):
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/health`

**Protected Endpoints** (JWT required):
- `POST /api/query` - Submit chatbot queries
- `GET /api/sessions` - List user sessions
- `GET /api/profiles/me` - Get current user profile
- `PUT /api/profiles/me` - Update user profile

### Integration with User Profiles

Better Auth user data is synchronized with the `user_profiles` table in Postgres:

1. On signup, Better Auth creates auth record
2. System creates corresponding `UserProfile` record with experience levels
3. JWT token includes `user_id` that links to `UserProfile`
4. Profile updates sync between Better Auth and application database

This dual-storage approach separates authentication concerns (Better Auth) from application-specific user data (Postgres).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
