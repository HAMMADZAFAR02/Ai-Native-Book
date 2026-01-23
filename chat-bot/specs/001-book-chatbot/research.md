# Research & Technology Decisions

**Feature**: AI-Powered Book Chatbot
**Date**: 2026-01-17
**Phase**: 0 (Research & Technology Selection)

## Overview

This document captures research findings and technology decisions for the AI-Powered Book Chatbot implementation. All decisions are based on functional requirements, constitution compliance, and clarifications gathered during specification phase.

## Technology Stack Decisions

### 1. Embedding Model: Google Gemini text-embedding-004

**Decision**: Use Google Gemini text-embedding-004 (models/text-embedding-004) for generating book content embeddings.

**Rationale**:
- **Dimension**: 768 dimensions provides good balance between accuracy and storage efficiency
- **Performance**: Optimized for semantic search with strong performance on technical content
- **Multilingual Support**: Native support for English and Urdu, critical for translation mode (User Story 4)
- **Cost Efficiency**: Competitive pricing compared to OpenAI alternatives
- **Ecosystem Integration**: Works seamlessly with Gemini 1.5 Flash for answer generation
- **Quality**: State-of-the-art retrieval performance on technical documentation benchmarks

**Alternatives Considered**:
- OpenAI text-embedding-3-small (1536 dim): Higher dimensions, higher cost, no significant quality advantage for our use case
- OpenAI text-embedding-3-large (3072 dim): Excessive dimensions for our scale, 4x storage cost
- Sentence-transformers (open-source): Requires self-hosting infrastructure, maintenance overhead, less optimized for multilingual

**Implementation Notes**:
- Qdrant configured for 768-dimension vectors
- Batch embedding generation for book indexing (up to 100 chunks per batch)
- Embedding cache to avoid redundant API calls for common queries

### 2. RAG Chunking Configuration: 512 tokens, 128 token overlap

**Decision**: Chunk book content at 512 tokens with 128 token overlap (25%).

**Rationale**:
- **Semantic Coherence**: 512 tokens captures complete paragraphs, code examples, or concept explanations
- **Context Preservation**: 128-token overlap (25%) ensures important context isn't lost at boundaries
- **Retrieval Precision**: Smaller chunks improve relevance matching compared to 1024+ token chunks
- **Generation Quality**: 5 chunks × 512 tokens = 2560 tokens of context fits comfortably in Gemini 1.5 Flash context window
- **Technical Content**: Optimal for technical books with mixed text, code, equations, and diagrams
- **Citation Granularity**: Chunk size aligns with typical section/subsection length for accurate citations

**Alternatives Considered**:
- 256 tokens / 64 overlap: Too granular, increases storage 2x, may split concepts across too many chunks
- 1024 tokens / 256 overlap: Loses precision, harder to extract specific citations, may include irrelevant content
- 2048 tokens / 512 overlap: Excessive context, dilutes relevance signals, increases latency

**Implementation Notes**:
- Respect natural boundaries: section breaks, paragraph boundaries, code block boundaries
- Special handling for tables, equations, and diagrams (keep intact within single chunk when possible)
- Metadata tagging: chapter, section, page number, content type (text/code/diagram)

### 3. Language Model: Gemini 1.5 Flash

**Decision**: Use Gemini 1.5 Flash for answer generation (answer agent).

**Rationale**:
- **Latency**: Fast inference meets <3s response time requirement (SC-001)
- **Context Window**: 1M tokens supports processing 5 retrieved chunks + conversation history
- **Quality**: Strong reasoning capabilities for technical content synthesis
- **Citation Handling**: Excellent at maintaining source attribution in generated text
- **Cost Efficiency**: Lower cost than Gemini 1.5 Pro while maintaining quality for RAG use case
- **Streaming Support**: Native streaming for progressive response rendering (FR-046)
- **Ecosystem Consistency**: Same provider as embeddings simplifies API management

**Alternatives Considered**:
- Gemini 1.5 Pro: Higher quality but 3-5x cost, slower inference, overkill for RAG synthesis
- GPT-4o: Different ecosystem, no embedding consistency, higher cost
- GPT-4o-mini: Lower quality for technical content, weaker citation handling

**Implementation Notes**:
- Temperature: 0.1 (low creativity, high factual accuracy)
- System prompt: Strict instructions for citation inclusion and hallucination prevention
- Streaming enabled for all responses
- Fallback to Gemini 1.5 Pro for complex queries if Flash quality insufficient (configurable)

### 4. Retrieval Top-K: 5 chunks

**Decision**: Retrieve top-5 most relevant chunks for each query.

**Rationale**:
- **Context Sufficiency**: 5 chunks × 512 tokens = 2560 tokens provides comprehensive context
- **Redundancy**: More than minimum 3 chunks (acceptance criteria) provides fallback if some chunks less relevant
- **Latency**: 5 chunks balances context quality with retrieval/generation speed
- **Technical Content**: Typically covers 2-3 related concepts or complete explanation with examples
- **Re-ranking**: Sufficient candidates for effective re-ranking based on query intent

**Alternatives Considered**:
- top-3: Minimum viable, but insufficient for complex queries spanning multiple concepts
- top-10: Excessive noise, slower generation, may dilute relevance
- top-20: Significant latency impact, context window concerns, diminishing returns

**Implementation Notes**:
- Similarity threshold: >0.7 (chunks below threshold discarded even if in top-5)
- Re-ranking: Apply query-intent based re-ranking after initial retrieval
- Dynamic adjustment: Consider adaptive top-k based on query complexity (future enhancement)

### 5. Session Expiration: 30 minutes inactivity

**Decision**: Sessions expire after 30 minutes of inactivity.

**Rationale**:
- **User Experience**: Balances convenience with resource efficiency
- **Learning Patterns**: Allows breaks, material review, context switching without losing conversation
- **Industry Standard**: Aligns with common web application session timeouts
- **Resource Management**: Prevents excessive memory/storage consumption from abandoned sessions
- **Security**: Reasonable timeout for educational content (not financial/sensitive data)

**Alternatives Considered**:
- 15 minutes: Too aggressive, frustrates users during deep learning sessions
- 60 minutes: Higher resource usage, minimal UX benefit
- 24 hours: Excessive resource overhead, stale context issues

**Implementation Notes**:
- Sliding window: Activity resets timeout (not fixed from session start)
- Graceful expiration: Warning before expiration, option to extend
- Session recovery: Store last N queries for session restoration if user returns quickly

## Vector Database: Qdrant

**Decision**: Use Qdrant for vector storage and semantic search.

**Rationale**:
- **Payload Filtering**: Native support for metadata filtering (chapter, section, content type) critical for selected-text mode
- **Incremental Indexing**: Built-in support for adding/updating content without full re-index
- **Performance**: HNSW indexing provides sub-second query latency at scale
- **Collection Versioning**: Supports embedding versioning for book updates
- **Snapshot Backup**: Native snapshot-based backup/recovery for data durability
- **Open Source**: Self-hostable with cloud options, no vendor lock-in
- **Python SDK**: Excellent Python client library for FastAPI integration

**Implementation Notes**:
- Collection per book or book version
- Payload schema: {chapter, section, page, content_type, chunk_text, metadata}
- HNSW parameters: m=16, ef_construct=100 (balanced accuracy/speed)
- Quantization: Consider scalar quantization for storage optimization at scale

## Relational Database: Neon Serverless Postgres

**Decision**: Use Neon serverless Postgres for relational data.

**Rationale**:
- **Serverless Autoscaling**: Eliminates capacity planning, handles variable loads automatically
- **ACID Transactions**: Ensures data consistency for related records (query + response + analytics)
- **Rich SQL**: Complex analytics queries, reporting, aggregations
- **JSON/JSONB**: Flexible storage for conversation context, metadata
- **Mature Ecosystem**: Extensive tooling (Alembic migrations, SQLAlchemy ORM, pgAdmin)
- **Cost Efficiency**: Pay-per-use pricing aligns with actual usage
- **Separation of Compute/Storage**: Neon architecture provides instant scaling

**Implementation Notes**:
- Connection pooling: PgBouncer or SQLAlchemy pool for serverless efficiency
- Indexes: B-tree on user_id, session_id, query timestamps; GIN on JSONB fields
- Partitioning: Consider time-based partitioning for query_logs table at scale
- Migrations: Alembic for schema versioning

## Backend Framework: FastAPI

**Decision**: Use FastAPI for REST API backend.

**Rationale**:
- **Performance**: Async/await support, high throughput for concurrent requests
- **Type Safety**: Pydantic integration for request/response validation
- **OpenAPI**: Automatic API documentation generation
- **Streaming**: Native SSE (Server-Sent Events) support for streaming responses
- **Dependency Injection**: Clean architecture for database connections, auth
- **Python Ecosystem**: Seamless integration with Qdrant, Postgres, Gemini SDKs

**Implementation Notes**:
- ASGI server: Uvicorn with multiple workers
- Middleware: CORS, authentication, rate limiting, request logging
- Error handling: Structured error responses with proper HTTP status codes

## Agent Orchestration: OpenAI Agent SDK

**Decision**: Use OpenAI Agent SDK for agent orchestration framework.

**Rationale**:
- **Agent Patterns**: Built-in patterns for multi-agent workflows
- **Tool Integration**: Easy integration of retrieval, validation tools
- **Observability**: Logging, tracing, debugging support
- **Flexibility**: Works with any LLM provider (using Gemini via API)

**Implementation Notes**:
- Three agents: Retriever (Qdrant search), Answer (Gemini synthesis), Validator (hallucination check)
- Sequential pipeline: retriever → answer → validator
- Fallback: Validation failure triggers re-retrieval or regeneration

## Deployment Architecture

**Decision**: Containerized deployment with Docker + Docker Compose (dev), Kubernetes (production).

**Rationale**:
- **Portability**: Consistent environments across dev/staging/prod
- **Scalability**: Kubernetes horizontal pod autoscaling for backend
- **Isolation**: Separate containers for API server and background workers
- **CI/CD**: GitHub Actions for automated testing and deployment

**Implementation Notes**:
- Backend: Python 3.11 slim image
- Databases: Managed services (Qdrant Cloud, Neon Postgres)
- Monitoring: Prometheus + Grafana for metrics, Sentry for error tracking

## Security Considerations

**Authentication**: JWT tokens with 1-hour expiration, refresh tokens for session extension
**Authorization**: Role-based access control (learner, educator, admin)
**Rate Limiting**: 100 requests/minute per user, 1000 requests/minute per IP
**Data Privacy**: User data anonymization in logs, GDPR compliance for EU users
**API Security**: HTTPS only, CORS restrictions, input validation, SQL injection prevention

## Performance Optimization

**Caching Strategy**:
- Query cache: Redis for frequently asked questions (1-hour TTL)
- Embedding cache: Redis for common query embeddings (24-hour TTL)
- Response cache: Postgres for full responses (invalidate on book updates)

**Database Optimization**:
- Qdrant: HNSW indexing, payload filtering, quantization
- Postgres: Indexes on foreign keys, JSONB GIN indexes, connection pooling

## Monitoring & Observability

**Metrics**: Query latency (p50, p95, p99), retrieval accuracy, cache hit rates, error rates
**Logging**: Structured JSON logs with correlation IDs, log levels (DEBUG/INFO/WARN/ERROR)
**Tracing**: OpenTelemetry for distributed tracing across agents
**Alerting**: PagerDuty for critical errors, Slack for warnings

## Next Steps

1. **Phase 1**: Create data-model.md with entity schemas
2. **Phase 1**: Generate API contracts in contracts/ directory
3. **Phase 1**: Write quickstart.md for developer onboarding
4. **Phase 2**: Generate tasks.md with implementation task breakdown
