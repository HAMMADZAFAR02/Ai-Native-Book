# Implementation Tasks: AI-Powered Book Chatbot

**Feature**: 001-book-chatbot
**Branch**: `001-book-chatbot`
**Date**: 2026-01-17
**Total Tasks**: 20

## Overview

This document breaks down the implementation of the AI-Powered Book Chatbot into 20 executable tasks organized by user story priority. Each task follows a strict checklist format and includes specific file paths for implementation.

**Task Format**: `- [ ] [TaskID] [P?] [Story?] Description with file path`
- **[P]**: Parallelizable (can be done concurrently with other [P] tasks)
- **[Story]**: User story label (US1, US2, etc.)

## Implementation Strategy

**MVP Scope**: User Story 1 (Basic Content Query) provides the minimum viable product. Complete Phase 1-3 for a working chatbot.

**Incremental Delivery**: Each user story phase is independently testable and can be deployed separately.

## Phase 1: Setup & Project Initialization

**Goal**: Create project structure and configuration files

- [ ] T001 Create chatbot/ directory structure with src/, scripts/, tests/ folders per plan.md
- [ ] T002 Create requirements.txt with FastAPI, Qdrant, Gemini SDK, SQLAlchemy, Psycopg3, Better Auth dependencies
- [ ] T003 [P] Create .env.example with all required environment variables (GOOGLE_API_KEY, QDRANT_URL, DATABASE_URL, BETTER_AUTH_SECRET)
- [ ] T004 [P] Create .gitignore for Python project (venv/, __pycache__/, .env, *.pyc)

**⚠️ USER APPROVAL REQUIRED AFTER T001**
Please review the created directory structure before proceeding with remaining tasks.

---

## Phase 2: Foundational Infrastructure

**Goal**: Set up core infrastructure needed by all user stories

- [ ] T005 Implement configuration management in chatbot/src/config/settings.py using Pydantic Settings
- [ ] T006 [P] Implement Postgres database client in chatbot/src/db/postgres.py with async SQLAlchemy engine
- [ ] T007 [P] Implement Qdrant client in chatbot/src/db/qdrant.py with collection initialization
- [ ] T008 Create Pydantic models in chatbot/src/models.py (Query, Response, UserProfile, Session, Citation)
- [ ] T009 Implement Better Auth integration in chatbot/src/auth/better_auth.py with JWT configuration
- [ ] T010 [P] Implement JWT validation middleware in chatbot/src/auth/middleware.py
- [ ] T011 Create database migrations in chatbot/src/db/migrations/ for user_profiles, sessions, queries, responses tables

---

## Phase 3: User Story 1 - Basic Content Query (P1) 🎯 MVP

**Story Goal**: Enable learners to ask questions and receive accurate answers with citations from indexed book content.

**Independent Test**: Ask "What is inverse kinematics?" and verify response includes definition with chapter/page citation.

### Implementation Tasks

- [ ] T012 [P] [US1] Implement text chunker in chatbot/src/rag/chunker.py (512 tokens, 128 overlap, preserve code blocks)
- [ ] T013 [P] [US1] Implement Gemini embedder in chatbot/src/rag/embedder.py using text-embedding-004 model
- [ ] T014 [P] [US1] Implement citation mapper in chatbot/src/rag/citation.py to track chunk-to-book-location mapping
- [ ] T015 [US1] Implement retriever agent in chatbot/src/agents/retriever.py using OpenAI Agent SDK for Qdrant search (top-5, threshold >0.7)
- [ ] T016 [US1] Implement answer agent in chatbot/src/agents/answer.py using Gemini 1.5 Flash with citation enforcement
- [ ] T017 [US1] Implement validator agent in chatbot/src/agents/validator.py to verify response accuracy and prevent hallucinations
- [ ] T018 [US1] Implement query endpoint in chatbot/src/api/query.py (POST /api/query) with three-agent pipeline orchestration
- [ ] T019 [P] [US1] Create book indexing script in chatbot/scripts/index_book.py to chunk, embed, and upload to Qdrant

**US1 Completion Criteria**: ✅ Can query book content, receive accurate answers with citations, and handle out-of-scope queries

---

## Phase 4: User Story 2 - Selected-Text Mode (P2)

**Story Goal**: Enable learners to ask questions about highlighted text with responses constrained to that selection.

**Independent Test**: Highlight a paragraph, ask a question, verify response uses only highlighted content.

### Implementation Tasks

- [ ] T020 [US2] Add selected_text parameter handling to query endpoint in chatbot/src/api/query.py
- [ ] T021 [US2] Implement selected-text filtering in retriever agent (chatbot/src/agents/retriever.py) to constrain search to provided text

**US2 Completion Criteria**: ✅ Can query selected text and receive focused answers without broader context

---

## Phase 5: User Story 3 - Personalized Responses (P3)

**Story Goal**: Tailor response complexity based on user experience level (beginner/intermediate/advanced).

**Independent Test**: Ask same question from beginner and advanced profiles, verify response complexity differs.

### Implementation Tasks

- [ ] T022 [P] [US3] Implement profile endpoints in chatbot/src/api/profiles.py (GET/PUT /api/profiles/me)
- [ ] T023 [US3] Add profile-based personalization to answer agent (chatbot/src/agents/answer.py) using experience_level from JWT

**US3 Completion Criteria**: ✅ Responses adapt to user experience level with appropriate complexity

---

## Phase 6: User Story 4 - Urdu Translation (P4)

**Story Goal**: Provide responses in Urdu while preserving technical terms in English.

**Independent Test**: Enable Urdu mode, ask question, verify Urdu text with English technical terms.

### Implementation Tasks

- [ ] T024 [P] [US4] Implement translation service in chatbot/src/services/translation.py using Gemini for Urdu translation
- [ ] T025 [US4] Add language parameter to query endpoint and integrate translation service in answer agent

**US4 Completion Criteria**: ✅ Can receive Urdu responses with preserved English technical terms

---

## Phase 7: User Story 5 - Safety Warnings (P5)

**Story Goal**: Proactively include safety warnings for robotics hardware queries.

**Independent Test**: Ask "How do I control a robotic arm?" and verify safety warning appears before technical content.

### Implementation Tasks

- [ ] T026 [P] [US5] Implement safety service in chatbot/src/services/safety.py with robotics keyword detection
- [ ] T027 [US5] Integrate safety warnings into answer agent (chatbot/src/agents/answer.py) to prepend warnings for hardware queries

**US5 Completion Criteria**: ✅ Robotics queries include safety warnings before technical content

---

## Phase 8: Polish & Cross-Cutting Concerns

**Goal**: Complete authentication, health checks, and deployment readiness

- [ ] T028 [P] Implement auth endpoints in chatbot/src/api/auth.py (signup, login, logout) with Better Auth
- [ ] T029 [P] Implement session endpoints in chatbot/src/api/sessions.py (GET /api/sessions)
- [ ] T030 [P] Implement health check endpoint in chatbot/src/api/health.py (GET /api/health)
- [ ] T031 Create FastAPI application in chatbot/src/main.py with CORS, middleware, and all routers
- [ ] T032 Create README.md with setup instructions, API documentation, and deployment guide

---

## Task Dependencies

### Critical Path (Must Complete in Order)
1. **Setup** (T001-T004) → **Foundational** (T005-T011) → **US1** (T012-T019)
2. US1 must complete before US2-US5 (all depend on core RAG pipeline)

### User Story Dependencies
- **US1** (T012-T019): No dependencies on other stories ✅ Can start after Foundational
- **US2** (T020-T021): Depends on US1 (extends query endpoint)
- **US3** (T022-T023): Depends on US1 (extends answer agent)
- **US4** (T024-T025): Depends on US1 (extends answer agent)
- **US5** (T026-T027): Depends on US1 (extends answer agent)
- **Polish** (T028-T032): Can run in parallel with US2-US5

### Parallel Execution Opportunities

**Phase 1 Parallel**: T003, T004 (config files)
**Phase 2 Parallel**: T006, T007, T010 (database clients, middleware)
**Phase 3 Parallel**: T012, T013, T014, T019 (RAG components, indexing script)
**Phase 8 Parallel**: T028, T029, T030 (all API endpoints)

---

## Validation Checklist

After completing each phase, verify:

- [ ] **Phase 1**: All files created, dependencies installable with `pip install -r requirements.txt`
- [ ] **Phase 2**: Database connections work, migrations run successfully, JWT validation functional
- [ ] **Phase 3**: Can index book content, submit queries, receive responses with citations
- [ ] **Phase 4**: Selected-text parameter constrains responses correctly
- [ ] **Phase 5**: Response complexity varies by user experience level
- [ ] **Phase 6**: Urdu responses preserve English technical terms
- [ ] **Phase 7**: Safety warnings appear for robotics queries
- [ ] **Phase 8**: All endpoints documented, health check returns 200, authentication flow complete

---

## Next Steps

1. **Start with T001**: Create directory structure
2. **Wait for user approval** after T001 before proceeding
3. **Complete Phase 1-2**: Setup infrastructure
4. **Implement US1 (MVP)**: Core chatbot functionality
5. **Iterate on US2-US5**: Add advanced features incrementally
6. **Polish**: Complete authentication and deployment readiness

**Estimated MVP Completion**: Phase 1-3 (Tasks T001-T019)
**Full Feature Completion**: All phases (Tasks T001-T032)

---

## Notes

- Tasks marked **[P]** can be executed in parallel with other [P] tasks in the same phase
- Each user story phase is independently testable and deployable
- User approval required after T001 to validate directory structure
- Follow plan.md for exact file paths and architecture decisions
- Refer to data-model.md for entity schemas and validation rules
- See quickstart.md for testing procedures and development workflow
