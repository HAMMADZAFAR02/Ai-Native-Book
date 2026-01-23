# Data Model

**Feature**: AI-Powered Book Chatbot
**Date**: 2026-01-17
**Phase**: 1 (Design & Contracts)

## Overview

This document defines the data model for the AI-Powered Book Chatbot, including entity schemas, relationships, validation rules, and storage locations. The system uses a hybrid storage approach: Qdrant for vector embeddings and Neon Postgres for relational data.

## Storage Architecture

**Qdrant (Vector Database)**:
- Book content chunks with embeddings
- Semantic search and similarity matching

**Neon Postgres (Relational Database)**:
- User profiles, sessions, query/response logs
- Analytics data and performance metrics
- Transactional data requiring ACID guarantees

## Entity Schemas

### 1. BookContentChunk (Qdrant)

**Purpose**: Represents a chunk of book content with embedding for semantic search.

**Storage**: Qdrant collection `book_content_v1`

**Schema**:
```python
{
    "id": "uuid",                    # Unique chunk identifier
    "vector": [float] * 768,         # Gemini text-embedding-004 (768 dimensions)
    "payload": {
        "chunk_text": "string",      # Original text content (512 tokens)
        "chapter": "string",          # Chapter title
        "section": "string",          # Section title
        "page_number": "integer",     # Page number in book
        "content_type": "enum",       # text | code | diagram | equation | table
        "book_id": "string",          # Book identifier
        "book_version": "string",     # Book version (e.g., "1.0", "2.0")
        "language": "string",         # Content language (default: "en")
        "metadata": {                 # Additional metadata
            "author": "string",
            "publication_date": "date",
            "tags": ["string"],       # Topic tags
            "difficulty_level": "enum" # beginner | intermediate | advanced
        },
        "created_at": "timestamp",
        "updated_at": "timestamp"
    }
}
```

**Indexes**:
- HNSW vector index (m=16, ef_construct=100)
- Payload filters: chapter, section, content_type, book_id, book_version

**Validation Rules**:
- `chunk_text`: 1-2048 characters (approximately 512 tokens)
- `vector`: Exactly 768 dimensions, all floats
- `content_type`: Must be one of [text, code, diagram, equation, table]
- `page_number`: Positive integer
- `book_version`: Semantic versioning format (e.g., "1.0.0")

---

### 2. UserProfile (Postgres)

**Purpose**: Stores learner information for personalized responses.

**Storage**: Postgres table `user_profiles`

**Schema**:
```sql
CREATE TABLE user_profiles (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    experience_level VARCHAR(20) NOT NULL CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'educator', 'professional')),
    learning_preferences JSONB DEFAULT '{}',  -- Flexible preferences storage
    language_preference VARCHAR(10) DEFAULT 'en',  -- ISO 639-1 code
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_user_profiles_email ON user_profiles(email);
CREATE INDEX idx_user_profiles_last_active ON user_profiles(last_active_at);
```

**Validation Rules**:
- `email`: Valid email format, unique
- `experience_level`: Must be one of [beginner, intermediate, advanced]
- `role`: Must be one of [student, educator, professional]
- `language_preference`: ISO 639-1 code (e.g., "en", "ur")
- `learning_preferences`: JSON object with optional keys:
  - `preferred_response_length`: "brief" | "detailed"
  - `show_code_examples`: boolean
  - `difficulty_filter`: "beginner" | "intermediate" | "advanced"

**Relationships**:
- One-to-many with `sessions`
- One-to-many with `queries` (via sessions)

---

### 3. Session (Postgres)

**Purpose**: Maintains conversation context across multiple queries.

**Storage**: Postgres table `sessions`

**Schema**:
```sql
CREATE TABLE sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_profiles(user_id) ON DELETE CASCADE,
    conversation_context JSONB DEFAULT '[]',  -- Array of {query, response} objects
    interaction_mode VARCHAR(20) DEFAULT 'full_book' CHECK (interaction_mode IN ('full_book', 'selected_text', 'translation')),
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 minutes')
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_active ON sessions(active) WHERE active = TRUE;
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
```

**Validation Rules**:
- `interaction_mode`: Must be one of [full_book, selected_text, translation]
- `expires_at`: Must be > created_at, default 30 minutes from last_activity_at
- `conversation_context`: JSON array, max 50 entries (sliding window)
- `active`: Automatically set to FALSE when expires_at < NOW()

**Relationships**:
- Many-to-one with `user_profiles`
- One-to-many with `queries`

**Lifecycle**:
- Created: On first query from user
- Updated: On each query (last_activity_at, expires_at extended)
- Expired: Automatically after 30 minutes of inactivity
- Deleted: Cascade delete when user deleted, or after 7 days of expiration

---

### 4. Query (Postgres)

**Purpose**: Logs all user queries for audit and analytics.

**Storage**: Postgres table `queries`

**Schema**:
```sql
CREATE TABLE queries (
    query_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES sessions(session_id) ON DELETE CASCADE,
    query_text TEXT NOT NULL,
    selected_text TEXT,  -- NULL for full_book mode, populated for selected_text mode
    interaction_mode VARCHAR(20) NOT NULL,
    language VARCHAR(10) DEFAULT 'en',
    retrieval_metadata JSONB,  -- {top_k, similarity_threshold, chunks_retrieved, etc.}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_queries_session_id ON queries(session_id);
CREATE INDEX idx_queries_created_at ON queries(created_at);
CREATE INDEX idx_queries_interaction_mode ON queries(interaction_mode);
```

**Validation Rules**:
- `query_text`: 1-2000 characters
- `selected_text`: 1-10000 characters (if provided)
- `interaction_mode`: Must match session's interaction_mode
- `retrieval_metadata`: JSON object with keys:
  - `chunks_retrieved`: integer (0-10)
  - `similarity_scores`: array of floats
  - `retrieval_latency_ms`: integer

**Relationships**:
- Many-to-one with `sessions`
- One-to-one with `responses`

---

### 5. Response (Postgres)

**Purpose**: Stores generated responses with citations and validation results.

**Storage**: Postgres table `responses`

**Schema**:
```sql
CREATE TABLE responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    query_id UUID UNIQUE NOT NULL REFERENCES queries(query_id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    citations JSONB NOT NULL,  -- Array of citation objects
    safety_warnings JSONB,  -- Array of safety warning objects (NULL if none)
    validation_status VARCHAR(20) NOT NULL CHECK (validation_status IN ('passed', 'failed', 'warning')),
    generation_metadata JSONB,  -- {model, temperature, tokens_used, latency_ms, etc.}
    language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_responses_query_id ON responses(query_id);
CREATE INDEX idx_responses_validation_status ON responses(validation_status);
CREATE INDEX idx_responses_created_at ON responses(created_at);
```

**Validation Rules**:
- `response_text`: 1-10000 characters
- `validation_status`: Must be one of [passed, failed, warning]
- `citations`: JSON array, at least 1 citation required, format:
  ```json
  [
    {
      "chunk_id": "uuid",
      "chapter": "string",
      "section": "string",
      "page_number": integer,
      "excerpt": "string"
    }
  ]
  ```
- `safety_warnings`: JSON array (if robotics-related), format:
  ```json
  [
    {
      "type": "hardware_risk | physical_harm | equipment_damage",
      "severity": "low | medium | high",
      "message": "string"
    }
  ]
  ```
- `generation_metadata`: JSON object with keys:
  - `model`: "gemini-1.5-flash"
  - `temperature`: float (0.0-1.0)
  - `tokens_used`: integer
  - `generation_latency_ms`: integer

**Relationships**:
- One-to-one with `queries`

---

### 6. AnalyticsRecord (Postgres)

**Purpose**: Stores performance metrics and analytics data.

**Storage**: Postgres table `analytics_records`

**Schema**:
```sql
CREATE TABLE analytics_records (
    record_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    query_id UUID REFERENCES queries(query_id) ON DELETE SET NULL,
    metric_type VARCHAR(50) NOT NULL,  -- query_latency | retrieval_accuracy | cache_hit | error | etc.
    metric_value NUMERIC NOT NULL,
    metric_unit VARCHAR(20),  -- ms | percentage | count | etc.
    dimensions JSONB,  -- Additional dimensions for grouping/filtering
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_analytics_metric_type ON analytics_records(metric_type);
CREATE INDEX idx_analytics_recorded_at ON analytics_records(recorded_at);
CREATE INDEX idx_analytics_query_id ON analytics_records(query_id);
```

**Validation Rules**:
- `metric_type`: One of predefined types [query_latency, retrieval_accuracy, user_satisfaction, cache_hit_rate, error_rate]
- `metric_value`: Non-negative number
- `metric_unit`: Appropriate unit for metric_type
- `dimensions`: JSON object with optional keys:
  - `user_id`: UUID
  - `session_id`: UUID
  - `interaction_mode`: string
  - `book_id`: string

**Relationships**:
- Many-to-one with `queries` (optional, NULL for aggregate metrics)

**Partitioning**: Consider time-based partitioning (monthly) for large-scale deployments

---

### 7. SafetyWarning (Postgres)

**Purpose**: Predefined safety warnings for robotics-related queries.

**Storage**: Postgres table `safety_warnings`

**Schema**:
```sql
CREATE TABLE safety_warnings (
    warning_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    warning_type VARCHAR(50) NOT NULL,  -- hardware_risk | physical_harm | equipment_damage
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
    trigger_keywords TEXT[],  -- Array of keywords that trigger this warning
    message_template TEXT NOT NULL,
    language VARCHAR(10) DEFAULT 'en',
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_safety_warnings_active ON safety_warnings(active) WHERE active = TRUE;
CREATE INDEX idx_safety_warnings_type ON safety_warnings(warning_type);
```

**Validation Rules**:
- `severity`: Must be one of [low, medium, high]
- `trigger_keywords`: Array of lowercase strings
- `message_template`: Supports placeholders like {topic}, {action}

**Relationships**:
- Referenced by `responses.safety_warnings` (embedded as JSON)

---

### 8. SpecificationReference (Postgres)

**Purpose**: Links to SpecKitPlus functional requirements for validation.

**Storage**: Postgres table `specification_references`

**Schema**:
```sql
CREATE TABLE specification_references (
    spec_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requirement_id VARCHAR(20) NOT NULL UNIQUE,  -- e.g., "FR-001", "SC-002"
    requirement_type VARCHAR(20) NOT NULL CHECK (requirement_type IN ('functional', 'success_criteria', 'acceptance')),
    description TEXT NOT NULL,
    validation_rule TEXT,  -- Optional validation logic description
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_spec_references_requirement_id ON specification_references(requirement_id);
CREATE INDEX idx_spec_references_type ON specification_references(requirement_type);
```

**Validation Rules**:
- `requirement_id`: Format "FR-XXX" or "SC-XXX" or "AC-XXX"
- `requirement_type`: Must be one of [functional, success_criteria, acceptance]

**Relationships**:
- Referenced by validator agent for compliance checking

---

## Entity Relationships Diagram

```
┌─────────────────┐
│  UserProfile    │
│  (Postgres)     │
└────────┬────────┘
         │ 1:N
         ▼
┌─────────────────┐
│    Session      │
│  (Postgres)     │
└────────┬────────┘
         │ 1:N
         ▼
┌─────────────────┐       ┌──────────────────┐
│     Query       │──1:1──│    Response      │
│  (Postgres)     │       │   (Postgres)     │
└────────┬────────┘       └──────────────────┘
         │ N:1
         ▼
┌─────────────────┐
│ AnalyticsRecord │
│  (Postgres)     │
└─────────────────┘

┌──────────────────────┐
│ BookContentChunk     │
│    (Qdrant)          │
│                      │
│ Referenced by:       │
│ - Response.citations │
└──────────────────────┘

┌──────────────────────┐
│   SafetyWarning      │
│    (Postgres)        │
│                      │
│ Referenced by:       │
│ - Response.safety_   │
│   warnings           │
└──────────────────────┘

┌──────────────────────┐
│ SpecificationRef     │
│    (Postgres)        │
│                      │
│ Used by:             │
│ - Validator agent    │
└──────────────────────┘
```

## Data Flow

### Query Processing Flow

1. **User submits query** → `Query` record created in Postgres
2. **Retriever agent** → Searches Qdrant for top-5 `BookContentChunk` matches
3. **Answer agent** → Generates response using Gemini 1.5 Flash
4. **Validator agent** → Verifies response against retrieved chunks
5. **Response stored** → `Response` record created with citations
6. **Analytics logged** → `AnalyticsRecord` entries for latency, accuracy
7. **Session updated** → `Session.last_activity_at` and `expires_at` updated

### Session Lifecycle

1. **Creation**: First query from user creates `Session`
2. **Active**: Each query extends `expires_at` by 30 minutes
3. **Expiration**: Background job marks `active=FALSE` when `expires_at < NOW()`
4. **Cleanup**: Expired sessions deleted after 7 days

### Book Content Indexing Flow

1. **Book content ingested** → Chunked at 512 tokens with 128 overlap
2. **Embeddings generated** → Gemini text-embedding-004 (768 dimensions)
3. **Stored in Qdrant** → `BookContentChunk` with vector and payload
4. **Metadata indexed** → Chapter, section, page, content_type for filtering

## Database Migrations

**Tool**: Alembic for Postgres schema versioning

**Migration Strategy**:
- Version-controlled migrations in `chatbot/src/db/migrations/`
- Automated migration on deployment
- Rollback support for failed migrations
- Zero-downtime migrations using blue-green deployment

**Initial Migrations**:
1. `001_create_user_profiles.py`
2. `002_create_sessions.py`
3. `003_create_queries_responses.py`
4. `004_create_analytics.py`
5. `005_create_safety_warnings.py`
6. `006_create_specification_references.py`

## Data Retention Policy

**User Data**:
- User profiles: Retained until user deletion request
- Sessions: Deleted 7 days after expiration
- Queries/Responses: Retained for 90 days, then archived or anonymized

**Analytics Data**:
- Raw analytics: Retained for 30 days
- Aggregated metrics: Retained indefinitely

**Book Content**:
- Qdrant chunks: Retained until book version deprecated
- Version history: Maintain last 3 versions

## Privacy & Compliance

**GDPR Compliance**:
- User data export: API endpoint for user data download
- Right to deletion: Cascade delete on user_profiles
- Anonymization: PII removed from logs after 90 days

**Data Anonymization**:
- Query logs: User IDs hashed after 90 days
- Analytics: Aggregated without PII
- Audit logs: Retain user_id for compliance (encrypted)

## Performance Considerations

**Postgres Indexes**:
- B-tree indexes on foreign keys, timestamps
- GIN indexes on JSONB fields for fast JSON queries
- Partial indexes on active sessions, recent queries

**Qdrant Optimization**:
- HNSW indexing for fast similarity search
- Payload filtering for metadata-based constraints
- Quantization for storage efficiency at scale

**Caching Strategy**:
- Query cache: Redis for frequent queries (1-hour TTL)
- Embedding cache: Redis for common query embeddings (24-hour TTL)
- Session cache: Redis for active sessions (30-minute TTL)

## Next Steps

1. Generate API contracts in `contracts/` directory
2. Create `quickstart.md` for developer setup
3. Implement database migrations
4. Create seed data for testing
