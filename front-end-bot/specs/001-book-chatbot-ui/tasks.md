# Tasks: Embedded Book Chatbot UI

**Input**: Design documents from `/specs/001-book-chatbot-ui/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Unit tests for critical paths (message send/receive, session persistence, text selection, rate limiting) + E2E for main user flow (open, send, receive, close)

**Organization**: Tasks are grouped by functional area with consolidated milestones for efficient implementation.

---

## Implementation Requirements

### Context7 MCP Server Usage

**MANDATORY**: All implementation tasks MUST use the **context7 MCP server** to retrieve up-to-date documentation and code examples for:
- React 19.0.0 (latest patterns, hooks, best practices)
- TypeScript 5.6.2 (type definitions, advanced types)
- Docusaurus 3.9.2 (plugin API, theme system, configuration)
- @openai/chatkit-react (component API, integration patterns)
- Browser APIs (Fetch Streams API, Selection API, LocalStorage)

**How to use context7**:
1. Before implementing any task, use `mcp__context7__resolve-library-id` to get the library ID
2. Then use `mcp__context7__query-docs` with specific queries about the implementation
3. Reference the retrieved documentation in your implementation

**Example workflow**:
```
Task: Implement streaming service in src/services/streamingService.ts
→ Query context7: "React 19 Fetch Streams API integration patterns"
→ Query context7: "TypeScript ReadableStream type definitions"
→ Implement based on retrieved documentation
```

### User Approval Policy

**CRITICAL**: Each task requires **explicit user approval** before proceeding to the next task. After completing a task:
1. Show the user what was implemented
2. Wait for user confirmation/approval
3. Only then proceed to the next task

This ensures quality control and allows for course correction at each step.

---

## Format: `[ID] [P?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- Docusaurus plugin integration: `docusaurus-plugin/`

---

## Phase 1: Setup & Infrastructure (P1)

**Purpose**: Project initialization and basic structure

- [ ] T001 Initialize project with TypeScript 5.6.2, React 19.0.0, Docusaurus 3.9.2, and @openai/chatkit-react@latest (create directory structure per plan.md: src/, tests/, docusaurus-plugin/, configure tsconfig.json, package.json)
  - **User approval required before proceeding**
- [ ] T002 [P] Setup development tooling (Jest + React Testing Library, Playwright for E2E, ESLint + Prettier, .gitignore, CSS modules configuration)
  - **User approval required before proceeding**

**Checkpoint**: Project structure ready for development

---

## Phase 2: Foundational Types & Utilities (P1)

**Purpose**: Core infrastructure that MUST be complete before ANY feature implementation

**⚠️ CRITICAL**: No feature work can begin until this phase is complete

- [ ] T003 Create all TypeScript types and base utilities (src/types/chat.ts, message.ts, api.ts with all interfaces; src/utils/constants.ts with validation limits; src/utils/uuidGenerator.ts for sessionId generation)
  - **User approval required before proceeding**

**Checkpoint**: Foundation ready - feature implementation can now begin

---

## Phase 3: Plugin Bootstrapping (P1)

**Purpose**: Docusaurus integration layer with SSR-safe mounting and configuration

- [ ] T004 Implement Docusaurus plugin with SSR-safe mounting (docusaurus-plugin/index.js with config schema and validation; docusaurus-plugin/theme/ChatbotWrapper.tsx with typeof window check; src/utils/clientOnly.ts hydration guard)
  - **User approval required before proceeding**
- [ ] T005 [P] Create environment config loader with tests (src/config/envConfig.ts for apiBaseUrl, enableUrdu, enableSafetyWarnings; tests/unit/config/envConfig.test.ts)
  - **User approval required before proceeding**

**Checkpoint**: Plugin can be safely loaded in Docusaurus without SSR errors

---

## Phase 4: Backend Contract Validation (P1)

**Purpose**: Validate backend responses and handle contract violations gracefully

- [ ] T006 [P] Implement streaming chunk parser and validators (src/services/chunkParser.ts with type/content/metadata validation; src/validators/citationValidator.ts for targetUrl/citationType; src/utils/contractLogger.ts for malformed responses; tests for both)
  - **User approval required before proceeding**
- [ ] T007 Implement error handling and health check (src/services/errorHandler.ts for error schema parsing; src/services/healthCheck.ts for GET /api/health with 5s timeout)
  - **User approval required before proceeding**

**Checkpoint**: Backend contract violations are caught and handled gracefully

---

## Phase 5: Streaming Engine (P1)

**Purpose**: Core streaming infrastructure for real-time response delivery

- [ ] T008 [P] Implement Fetch Streams API wrapper with connection management (src/services/streamingService.ts with ReadableStream handling, TextDecoder, backpressure; src/services/streamConnection.ts with 30s timeout, reconnection logic, interruption recovery; tests for both)
  - **User approval required before proceeding**
- [ ] T009 Create useStreamingResponse hook with tests (src/hooks/useStreamingResponse.ts to handle streaming chunks and update message state; tests/unit/hooks/useStreamingResponse.test.ts)
  - **User approval required before proceeding**

**Checkpoint**: Streaming responses work reliably with error recovery

---

## Phase 6: Citation Rendering System (P1)

**Purpose**: Parse and render citations as clickable, navigable links

- [ ] T010 [P] Implement citation parser and CitationLink component (src/utils/citationParser.ts to extract targetUrl/citationType; src/components/Message/CitationLink.tsx with clickable link, icon, tooltip, error handling; CitationLink.module.css with superscript/badge styling; tests for both)
  - **User approval required before proceeding**

**Checkpoint**: Citations are rendered correctly and navigate to book sections

---

## Phase 7: Core Chat Interface (P1)

**Purpose**: Basic chat UI with icon, panel, messages, and input

- [ ] T011 [P] Create message components with styling (src/components/Message/UserMessage.tsx right-aligned with timestamp; src/components/Message/BotMessage.tsx left-aligned with streaming cursor; include CSS modules for both)
  - **User approval required before proceeding**
- [ ] T012 Implement ChatbotIcon with styling and tests (src/components/ChatbotIcon/ChatbotIcon.tsx with floating icon and click handler; ChatbotIcon.module.css with fixed position bottom-right, z-index, animations; tests/unit/components/ChatbotIcon.test.tsx)
  - **User approval required before proceeding**
- [ ] T013 Implement ChatPanel with MessageList and MessageInput (src/components/ChatPanel/ChatPanel.tsx with header/body/footer; MessageList.tsx with scrollable container, ARIA live region, auto-scroll; MessageInput.tsx with textarea, send button, Enter key, 5000 char limit; ChatPanel.module.css with desktop 30-40% width slide-in and mobile 50-60% height slide-up; tests for MessageInput)
  - **User approval required before proceeding**
- [ ] T014 Implement chat service and session management (src/services/chatService.ts for POST /api/chat/message with sessionId; src/hooks/useChatSession.ts to manage messages array; src/index.ts to integrate ChatbotIcon and ChatPanel with state management; add health check on init; tests for chatService)
  - **User approval required before proceeding**
- [ ] T015 E2E test for basic conversation flow (tests/e2e/basic-conversation.spec.ts covering open, send, receive, citations, close)
  - **User approval required before proceeding**

**Checkpoint**: Core chat interface functional - users can send/receive messages with citations

---

## Phase 8: Text Selection Integration (P2)

**Purpose**: Auto-open chat panel when user selects >10 words from book

- [ ] T016 [P] Implement word counter and text selection hook (src/utils/wordCounter.ts to split by whitespace and count; src/hooks/useTextSelection.ts with selectionchange event, 300ms debounce, 10+ word filter; tests for both)
  - **User approval required before proceeding**
- [ ] T017 Implement TextSelectionHandler with context display (src/components/TextSelectionHandler/TextSelectionHandler.tsx to detect selection and trigger panel open; add SelectedContext display in ChatPanel with quoted block and dismiss button; update chatService to include context in request; handle multiple selections and mobile touch; tests/integration/text-selection.test.ts)
  - **User approval required before proceeding**

**Checkpoint**: Text selection triggers chat with context

---

## Phase 9: Session Management (P3)

**Purpose**: Persist conversation history with 24-hour TTL and 200 message limit

- [ ] T018 [P] Implement session storage utilities (src/utils/timestampManager.ts for TTL check and expiry calculation; src/services/sessionStorage.ts for save/load/clear with JSON serialization, TTL check, 200 message FIFO limit, quota exceeded handling; tests for both)
  - **User approval required before proceeding**
- [ ] T019 Integrate session persistence with UI (src/hooks/useLocalStorage.ts wrapper with TTL support; update useChatSession hook to persist on every message; add session restore on mount; add "New Conversation" button in ChatPanel header; tests/integration/session-persistence.test.ts)
  - **User approval required before proceeding**

**Checkpoint**: Session history persists across pages and browser restarts

---

## Phase 10: Urdu Translation (P3)

**Purpose**: Language toggle for Urdu mode with RTL layout

- [ ] T020 [P] Implement RTL utilities and UI strings (src/utils/rtlDetector.ts to detect Urdu text and apply dir attribute; src/i18n/urdu.ts with interface labels, placeholders, messages; tests/unit/utils/rtlDetector.test.ts)
  - **User approval required before proceeding**
- [ ] T021 Implement LanguageToggle and RTL support (src/components/ChatPanel/LanguageToggle.tsx with switch button and visual indicator; update ChatPanel.module.css with CSS logical properties for RTL; update ChatPanel to apply dir="rtl" when Urdu active; update chatService to send languageMode; preserve LTR for technical terms in BotMessage; tests/e2e/urdu-translation.spec.ts)
  - **User approval required before proceeding**

**Checkpoint**: Urdu translation works with RTL layout

---

## Phase 11: Safety Warnings (P3)

**Purpose**: Display prominent safety warnings for safety-critical queries

- [ ] T022 Implement SafetyWarning component (src/components/Message/SafetyWarning.tsx with banner, acknowledge button, book references; SafetyWarning.module.css with yellow/orange background and warning icon; handle warning chunk type in useStreamingResponse hook; display before bot response with required acknowledgment; tests/unit/components/SafetyWarning.test.tsx)
  - **User approval required before proceeding**

**Checkpoint**: Safety warnings display correctly for robotics queries

---

## Phase 12: Mobile Responsiveness (P1)

**Purpose**: Optimize for mobile devices with touch gestures and keyboard handling

- [ ] T023 [P] Implement mobile keyboard and gesture handling (handle mobile keyboard appearance with visualViewport API to adjust panel height; implement swipe-to-dismiss gesture for mobile panel)
  - **User approval required before proceeding**
- [ ] T024 Test mobile behavior across devices (test 50-60% height slide-up animation; test on iOS Safari for bottom bar and viewport height; test on Android Chrome for keyboard overlay and touch selection; tests/e2e/mobile-interaction.spec.ts)
  - **User approval required before proceeding**

**Checkpoint**: Mobile experience is smooth and responsive

---

## Phase 13: Accessibility Compliance (P1)

**Purpose**: WCAG 2.1 Level AA compliance with keyboard navigation and screen reader support

- [ ] T025 [P] Implement keyboard navigation and focus management (add keyboard shortcut Alt+C / Cmd+K to open panel; implement focus trap in panel when open with restore on close; add keyboard navigation for Tab, Enter, Escape with ARIA labels)
  - **User approval required before proceeding**
- [ ] T026 Implement screen reader support and visual accessibility (add ARIA live regions for streaming messages with aria-live="polite"; ensure 4.5:1 contrast ratio for all text; support browser zoom up to 200%; respect prefers-reduced-motion for animations; test with NVDA/JAWS and fix issues; tests/integration/accessibility.test.ts)
  - **User approval required before proceeding**

**Checkpoint**: WCAG 2.1 Level AA compliance achieved

---

## Phase 14: Error Handling & Rate Limiting (P2)

**Purpose**: Graceful error handling and client-side rate limiting

- [ ] T027 [P] Implement rate limiter with UI integration (src/services/rateLimiter.ts with sliding window, 20 msg/min, 15s cooldown; src/hooks/useRateLimiter.ts with canSend, recordSend, cooldownSeconds; integrate in ChatPanel to disable send button and show countdown; handle backend 429 error with Retry-After header; tests/unit/services/rateLimiter.test.ts)
  - **User approval required before proceeding**
- [ ] T028 [P] Implement comprehensive error handling (src/components/ErrorBoundary.tsx; handle network errors 429, 500, 503 with user-safe messages; handle malformed backend responses; handle streaming timeout 30s; handle rapid icon clicks with debounce; handle very long text selections >5000 chars with error)
  - **User approval required before proceeding**

**Checkpoint**: Error handling and rate limiting work correctly

---

## Phase 15: Developer Diagnostics (P3)

**Purpose**: Development-only debugging tools for troubleshooting

- [ ] T029 [P] Implement developer diagnostics suite (src/utils/devLogger.ts with conditional NODE_ENV structured logs; src/debug/streamDebugger.ts to log chunk types, timing, metadata; src/debug/sessionTracer.ts to log create, update, expire events; src/components/Debug/DebugPanel.tsx to show session state, message count, rate limit status; add enableDebugMode flag in plugin config)
  - **User approval required before proceeding**

**Checkpoint**: Developer diagnostics available for troubleshooting

---

## Phase 16: Performance Optimization & Polish

**Purpose**: Final optimizations and production readiness

- [ ] T030 [P] Optimize performance and finalize documentation (implement lazy loading for ChatPanel with React.lazy and code splitting; optimize message list rendering with virtualization for 200 messages; minimize bundle size with tree shaking and webpack-bundle-analyzer; test performance targets: 2s load, 300ms panel open, 60fps scroll; update quickstart.md with installation instructions; add inline code comments for complex logic; create README.md with usage examples; add JSDoc comments to public APIs; build Docusaurus plugin package with npm pack; test plugin integration with user's Docusaurus 3.9.2 site at D:/ai-book/website-v3)
  - **User approval required before proceeding**

**Checkpoint**: Production-ready chatbot plugin

---

## Summary

**Total Tasks**: 30 consolidated tasks organized into 16 phases

**Task Breakdown by Phase**:
- Phase 1: Setup & Infrastructure (2 tasks)
- Phase 2: Foundational Types & Utilities (1 task)
- Phase 3: Plugin Bootstrapping (2 tasks)
- Phase 4: Backend Contract Validation (2 tasks)
- Phase 5: Streaming Engine (2 tasks)
- Phase 6: Citation Rendering System (1 task)
- Phase 7: Core Chat Interface (5 tasks)
- Phase 8: Text Selection Integration (2 tasks)
- Phase 9: Session Management (2 tasks)
- Phase 10: Urdu Translation (2 tasks)
- Phase 11: Safety Warnings (1 task)
- Phase 12: Mobile Responsiveness (2 tasks)
- Phase 13: Accessibility Compliance (2 tasks)
- Phase 14: Error Handling & Rate Limiting (2 tasks)
- Phase 15: Developer Diagnostics (1 task)
- Phase 16: Performance Optimization & Polish (1 task)

**Parallel Opportunities**: Tasks marked [P] can run in parallel within their phase

**Critical Path**: Phases 1-7 must complete sequentially for MVP functionality

**MVP Scope**: Phases 1-7 (15 tasks) deliver core chatbot with streaming, citations, and basic UI

**Dependencies**:
- Phase 2 blocks all other phases
- Phases 3-4 should complete before Phase 5-6
- Phases 5-6 must complete before Phase 7
- Phases 8-15 can proceed in parallel after Phase 7
- Phase 16 depends on completion of desired features

**Implementation Strategy**:
1. Complete Phases 1-2 (foundation) - 3 tasks
2. Complete Phases 3-4 (plugin & contract validation) - 4 tasks
3. Complete Phases 5-6 (streaming & citations) - 3 tasks
4. Complete Phase 7 (core UI) - 5 tasks → **MVP READY** (15 tasks total)
5. Add Phases 8-15 incrementally based on priority - 14 tasks
6. Complete Phase 16 (polish) for production - 1 task

**Key Consolidations**:
- Combined setup tasks into 2 milestone tasks
- Merged all foundational types into 1 comprehensive task
- Grouped related implementation + styling + testing into single tasks
- Combined parallel tasks working on similar components
- Consolidated documentation and polish into final task

---

## Notes

- [P] tasks = different files, no dependencies within phase
- Each consolidated task represents a complete, testable milestone
- Tests are included within implementation tasks where specified
- Commit after completing each task milestone
- Backend API must be available for integration testing (FastAPI + Agent SDK + Qdrant RAG)
- Test with user's actual Docusaurus site at D:/ai-book/website-v3
- All tasks require user approval before proceeding to next task
- Use context7 MCP server for all implementation tasks
- Each task now encompasses multiple related subtasks for efficiency
