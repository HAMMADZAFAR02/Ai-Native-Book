# Implementation Plan: Embedded Book Chatbot UI

**Branch**: `001-book-chatbot-ui` | **Date**: 2026-01-18 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-book-chatbot-ui/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Plan Clarifications

### Session 2026-01-18

- Q: What is the exact ChatKit package name and version? → A: @openai/chatkit-react@latest (OpenAI's official chat UI widgets SDK)
- Q: Should the chatbot target Docusaurus 2.x, 3.x, or both? → A: Docusaurus 3.9.2 (user's existing site version)
- Q: Should browser targets be updated to match React 19 requirements? → A: Yes, Chrome 94+, Firefox 91+, Safari 15+, Edge 94+ (React 19 requirements)
- Q: What is the backend API base URL configuration approach? → A: Environment variable configuration via plugin config (supports dev/staging/prod)
- Q: What is the minimum testing requirement? → A: Unit tests for critical paths + E2E for main user flow

## Summary

Build an embedded chatbot UI component for Docusaurus book websites that provides context-aware help to readers. The chatbot features a floating icon, auto-opens on text selection (>10 words), streams responses with citations, supports Urdu translation, maintains 24-hour session history (up to 200 messages), and displays safety warnings for robotics queries. The interface is fully responsive (desktop/mobile) and meets WCAG 2.1 Level AA accessibility standards.

## Technical Context

**Language/Version**: TypeScript 5.6.2 / JavaScript ES6+
**Primary Dependencies**:
- React 19.0.0 (user's existing Docusaurus site version)
- @openai/chatkit-react@latest (OpenAI's official chat UI widgets)
- Docusaurus 3.9.2 (user's existing site version)
- Browser APIs: LocalStorage, Fetch/Streams API, Selection API

**Storage**: Browser LocalStorage (session persistence, 200 message limit, 24-hour TTL)
**Testing**: Jest + React Testing Library (unit tests for critical paths: message send/receive, session persistence, text selection, rate limiting), Playwright (E2E for main user flow: open, send, receive, close)
**Target Platform**: Modern web browsers (Chrome 94+, Firefox 91+, Safari 15+, Edge 94+) - React 19 requirements
**Project Type**: Web frontend - single embedded React component for Docusaurus
**Performance Goals**:
- Initial load: <2s on 3G
- Panel open: <300ms
- Streaming start: <1s
- Scroll: 60fps with 200 messages
- Memory: <50MB typical, <100MB at limit

**Constraints**:
- WCAG 2.1 Level AA compliance
- No page reloads (SPA behavior)
- 200 message history limit
- 24-hour session expiration
- 20 messages/minute rate limit
- Mobile: 50-60% screen height panel
- Text selection: 10+ word minimum trigger

**Scale/Scope**:
- Single-page component integration
- Educational book website (robotics domain)
- Concurrent users: handled by backend (frontend is stateless per-user)
- Message volume: 200 messages max per session
- Supported languages: English, Urdu (RTL support)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Status**: Constitution file is template-only. Proceeding with standard frontend best practices:

✅ **Component Modularity**: Chatbot will be self-contained, independently testable React component
✅ **Accessibility First**: WCAG 2.1 Level AA is non-negotiable requirement (FR-044 through FR-048)
✅ **Performance Budget**: Explicit targets defined (2s load, 300ms interactions, 60fps scroll)
✅ **Browser Compatibility**: Modern browsers with graceful degradation for older versions
✅ **Privacy by Design**: Local-only storage, no tracking, 24-hour auto-expiry

**No violations identified** - This is a standard frontend component with clear boundaries.

## Project Structure

### Documentation (this feature)

```text
specs/001-book-chatbot-ui/
├── spec.md              # Feature specification (completed)
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (to be generated)
├── data-model.md        # Phase 1 output (to be generated)
├── quickstart.md        # Phase 1 output (to be generated)
├── contracts/           # Phase 1 output (to be generated)
│   ├── api-contract.md  # Backend API contract
│   └── types.ts         # TypeScript type definitions
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── ChatbotIcon/
│   │   ├── ChatbotIcon.tsx
│   │   ├── ChatbotIcon.test.tsx
│   │   └── ChatbotIcon.module.css
│   ├── ChatPanel/
│   │   ├── ChatPanel.tsx
│   │   ├── ChatPanel.test.tsx
│   │   ├── ChatPanel.module.css
│   │   ├── MessageList.tsx
│   │   ├── MessageInput.tsx
│   │   └── LanguageToggle.tsx
│   ├── Message/
│   │   ├── UserMessage.tsx
│   │   ├── BotMessage.tsx
│   │   ├── CitationLink.tsx
│   │   └── SafetyWarning.tsx
│   └── TextSelectionHandler/
│       ├── TextSelectionHandler.tsx
│       └── TextSelectionHandler.test.tsx
├── services/
│   ├── chatService.ts          # Backend API communication
│   ├── sessionStorage.ts       # LocalStorage management
│   ├── streamingService.ts     # SSE/streaming response handling
│   └── rateLimiter.ts          # Client-side rate limiting
├── hooks/
│   ├── useChatSession.ts       # Session state management
│   ├── useTextSelection.ts     # Text selection detection
│   ├── useStreamingResponse.ts # Streaming message handling
│   └── useLocalStorage.ts      # Storage with TTL
├── types/
│   ├── chat.ts                 # Chat-related types
│   ├── message.ts              # Message types
│   └── api.ts                  # API contract types
├── utils/
│   ├── wordCounter.ts          # Text selection word counting
│   ├── citationParser.ts       # Parse citations from responses
│   ├── rtlDetector.ts          # RTL text detection for Urdu
│   └── timestampManager.ts     # Session expiry management
└── index.ts                    # Main export (Docusaurus plugin)

tests/
├── unit/
│   ├── components/
│   ├── services/
│   ├── hooks/
│   └── utils/
├── integration/
│   ├── chat-flow.test.ts
│   ├── text-selection.test.ts
│   ├── session-persistence.test.ts
│   └── accessibility.test.ts
└── e2e/
    ├── basic-conversation.spec.ts
    ├── mobile-interaction.spec.ts
    └── urdu-translation.spec.ts

docusaurus-plugin/
├── index.js                    # Docusaurus plugin entry
├── theme/
│   └── ChatbotWrapper.tsx      # Theme component wrapper
└── package.json
```

**Structure Decision**: Single project structure chosen because this is a self-contained frontend component. The `docusaurus-plugin/` directory provides the integration layer for Docusaurus sites, while `src/` contains the core React components. This structure allows the chatbot to be:
1. Developed and tested independently
2. Packaged as a Docusaurus plugin
3. Integrated into any Docusaurus site via plugin configuration

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations identified. This is a straightforward frontend component with standard React patterns.

## Phase 0: Research & Technical Decisions

### Research Tasks

The following areas require research to resolve technical unknowns:

#### 1. OpenAI ChatKit React Integration with Docusaurus
**Unknown**: How to integrate @openai/chatkit-react with Docusaurus theme system
**Research needed**:
- @openai/chatkit-react API documentation and component structure
- Docusaurus theme swizzling and plugin architecture
- CSS compatibility between @openai/chatkit-react and Docusaurus
- Bundle size impact and code splitting strategies

**Decision criteria**: Must not conflict with Docusaurus theme, support SSR, and maintain <2s load time

#### 2. Streaming Response Implementation
**Unknown**: Best approach for handling streaming responses from backend
**Research needed**:
- Server-Sent Events (SSE) vs WebSocket vs Fetch Streams API
- Browser compatibility for streaming APIs
- Error recovery and reconnection strategies
- Backpressure handling for fast streams

**Decision criteria**: Must work in all target browsers, handle interruptions gracefully, support 20-50 tokens/second

#### 3. Text Selection Detection Across Browsers
**Unknown**: Reliable cross-browser text selection detection with word counting
**Research needed**:
- Selection API differences (Chrome, Firefox, Safari, mobile browsers)
- Word counting algorithms for different languages (English, Urdu)
- Performance impact of selection listeners on large documents
- Mobile touch selection behavior and timing

**Decision criteria**: Must detect 10+ word selections within 500ms, work on mobile, not impact scroll performance

#### 4. LocalStorage Session Management with TTL
**Unknown**: Efficient session storage with 24-hour expiry and 200 message limit
**Research needed**:
- LocalStorage size limits across browsers (typically 5-10MB)
- Efficient serialization for 200 messages with metadata
- TTL implementation patterns (timestamp-based vs interval-based)
- Storage quota exceeded error handling

**Decision criteria**: Must fit 200 messages in available storage, check expiry efficiently, handle quota errors

#### 5. RTL (Right-to-Left) Support for Urdu
**Unknown**: Implementing RTL layout for Urdu while preserving LTR for English technical terms
**Research needed**:
- CSS logical properties vs directional properties
- Unicode bidirectional algorithm (BiDi) behavior
- Mixed LTR/RTL content rendering
- ChatKit RTL support capabilities

**Decision criteria**: Must render Urdu correctly, preserve English terms in LTR, maintain layout integrity

#### 6. WCAG 2.1 Level AA Compliance for Chat Interface
**Unknown**: Specific ARIA patterns and keyboard navigation for streaming chat
**Research needed**:
- ARIA live regions for streaming messages
- Focus management for dynamic content
- Screen reader announcement timing
- Keyboard shortcuts that don't conflict with browser/Docusaurus

**Decision criteria**: Must pass automated accessibility tests (axe, WAVE), support keyboard-only navigation

#### 7. Mobile Panel Behavior (50-60% Screen Height)
**Unknown**: Implementing slide-up panel that doesn't interfere with mobile keyboard
**Research needed**:
- Mobile viewport height calculation (vh vs window.innerHeight)
- Keyboard appearance detection and panel adjustment
- Touch gesture handling (swipe to dismiss)
- iOS Safari bottom bar behavior

**Decision criteria**: Must maintain 50-60% height, adjust for keyboard, support swipe gestures

#### 8. Rate Limiting Implementation (20 msg/min)
**Unknown**: Client-side rate limiting with user feedback
**Research needed**:
- Sliding window vs fixed window rate limiting
- State persistence across page navigations
- User feedback patterns (countdown timer, progress bar)
- Synchronization with backend rate limits

**Decision criteria**: Must prevent >20 messages/minute, show clear feedback, persist across navigation

### Research Output

All research findings will be documented in `research.md` with the following structure:
- **Decision**: Technology/approach chosen
- **Rationale**: Why this choice was made
- **Alternatives Considered**: What else was evaluated and why rejected
- **Implementation Notes**: Key considerations for Phase 1

## Phase 1: Design & Contracts

### Data Model

The data model will be documented in `data-model.md` and will include:

**Core Entities**:
1. **ChatSession**
   - sessionId: string (UUID)
   - createdAt: timestamp
   - lastActivityAt: timestamp
   - languageMode: 'en' | 'ur'
   - messageCount: number
   - messages: Message[]

2. **Message**
   - id: string (UUID)
   - sender: 'user' | 'bot'
   - content: string
   - timestamp: timestamp
   - citations: Citation[]
   - context: SelectedContext | null
   - isStreaming: boolean

3. **SelectedContext**
   - text: string
   - sourceUrl: string
   - selectionTimestamp: timestamp
   - wordCount: number

4. **Citation**
   - displayText: string
   - targetUrl: string
   - type: 'internal' | 'external'

5. **UserPreferences**
   - languageMode: 'en' | 'ur'
   - sessionPersistence: boolean

**State Transitions**:
- Session: created → active → expired (24h)
- Message: pending → streaming → complete | error
- Panel: closed → opening → open → closing → closed

**Validation Rules**:
- Message content: max 5000 characters
- Selected context: 10-5000 words
- Session messages: max 200, FIFO removal
- Rate limit: max 20 messages per 60-second window

### API Contracts

API contracts will be documented in `contracts/api-contract.md` and `contracts/types.ts`:

**Backend Integration Requirements** (FastAPI + Agent SDK + Qdrant RAG):

**1. Session Identity**
- Frontend generates UUIDv4 sessionId on first load
- Persist sessionId in LocalStorage (tied to 24-hour TTL)
- Send sessionId with every request in request body
- Backend uses sessionId to bind short-term agent memory
- Session lifecycle: frontend-managed, backend stateless per-request

**2. Streaming Transport**
- Use HTTP chunked streaming via Fetch Streams API (no WebSocket)
- Backend must return `Content-Type: text/event-stream` compatible responses
- Frontend consumes ReadableStream with TextDecoder
- Each chunk is newline-delimited JSON: `data: {...}\n\n`
- Connection timeout: 30 seconds of inactivity

**3. RAG Citation Contract**
- Backend must return structured citations with:
  - `source_id`: Unique identifier for the source document
  - `source_title`: Human-readable title (e.g., "Chapter 3: Kinematics")
  - `page_anchor`: URL fragment or anchor (e.g., "#section-3-2")
- Frontend maps citations to book URLs: `{baseUrl}/{page_anchor}`
- Citation format in stream: `{"type":"citation","content":"...","metadata":{...}}`

**4. Error Handling Contract**
- Standardize HTTP error responses:
  - `429 Too Many Requests`: Rate limit exceeded (include Retry-After header)
  - `500 Internal Server Error`: Backend processing error
  - `503 Service Unavailable`: Service down or overloaded
- All errors include user-safe message in response body:
  ```json
  {
    "error": {
      "code": "RATE_LIMIT_EXCEEDED",
      "message": "Too many requests. Please wait before trying again.",
      "retry_after": 60
    }
  }
  ```
- Frontend displays error.message to user

**5. Health Endpoint**
- Add `GET /api/health` endpoint
- Response: `{"status": "ok", "timestamp": <unix_ms>}`
- Frontend checks health on initialization
- If unhealthy (non-200 or timeout), disable chatbot UI with message
- Health check timeout: 5 seconds

**Backend Endpoints** (consumed by frontend):

```typescript
// Health Check
GET /api/health
Response: {
  status: 'ok';
  timestamp: number;  // Unix timestamp (ms)
}

// Send Message (Streaming)
POST /api/chat/message
Request: {
  sessionId: string;  // UUIDv4 generated by frontend
  message: string;
  context?: {
    selectedText: string;
    sourceUrl: string;
  };
  languageMode: 'en' | 'ur';
}
Response: Stream<{
  type: 'token' | 'citation' | 'warning' | 'complete' | 'error';
  content: string;
  metadata?: {
    // For citations
    source_id?: string;
    source_title?: string;
    page_anchor?: string;
    citationType?: 'internal' | 'external';

    // For warnings
    warningType?: 'safety';

    // For completion
    totalTokens?: number;

    // For errors
    errorCode?: string;
  };
}>

// Error Response Format (non-streaming errors)
Error Response: {
  error: {
    code: string;  // e.g., 'RATE_LIMIT_EXCEEDED', 'INTERNAL_ERROR'
    message: string;  // User-safe message
    retry_after?: number;  // Seconds (for 429 errors)
  };
}
```

**Note**: The `GET /api/chat/session/:sessionId` endpoint is optional since the backend is stateless per-request. Session management is handled entirely by the frontend using LocalStorage.

**Frontend Events** (for Docusaurus integration):

```typescript
// Plugin configuration
interface ChatbotPluginConfig {
  apiBaseUrl: string;
  enableUrdu: boolean;
  enableSafetyWarnings: boolean;
  customStyles?: CSSProperties;
}

// Custom events
window.addEventListener('chatbot:open', (e: CustomEvent) => {
  // Panel opened
});

window.addEventListener('chatbot:message', (e: CustomEvent<{message: string}>) => {
  // Message sent
});
```

### Quickstart Guide

The `quickstart.md` will provide:
1. Installation instructions (npm/yarn)
2. Docusaurus plugin configuration
3. Basic usage example
4. Customization options
5. Troubleshooting common issues

## Phase 2: Task Breakdown

**Note**: Task breakdown is handled by the `/speckit.tasks` command and will generate `tasks.md`. This plan provides the foundation for task generation.

**Expected task categories**:
1. **Setup & Infrastructure** (P1)
   - Project scaffolding
   - Docusaurus plugin structure
   - Testing framework setup

2. **Core Chat Interface** (P1)
   - Floating icon component
   - Chat panel component
   - Message display components
   - Basic send/receive flow

3. **Text Selection Integration** (P2)
   - Selection detection
   - Word counting
   - Auto-open trigger

4. **Streaming & Citations** (P1)
   - Streaming response handler
   - Citation parsing
   - Link navigation

5. **Session Management** (P3)
   - LocalStorage service
   - TTL management
   - 200 message limit

6. **Urdu Translation** (P3)
   - Language toggle
   - RTL layout
   - Technical term preservation

7. **Safety Warnings** (P3)
   - Warning detection
   - Warning UI component
   - Acknowledgment flow

8. **Mobile Responsiveness** (P1)
   - Slide-up panel
   - Touch gestures
   - Keyboard handling

9. **Accessibility** (P1)
   - ARIA labels
   - Keyboard navigation
   - Screen reader support

10. **Error Handling & Rate Limiting** (P2)
    - Network error handling
    - Rate limiter
    - User feedback

## Next Steps

1. **Execute Phase 0**: Generate `research.md` by researching the 8 technical unknowns identified above
2. **Execute Phase 1**: Create `data-model.md`, `contracts/`, and `quickstart.md` based on research findings
3. **Update Agent Context**: Run `.specify/scripts/bash/update-agent-context.sh claude` to add technology decisions
4. **Generate Tasks**: Run `/speckit.tasks` to create detailed implementation tasks in `tasks.md`

## Success Criteria Mapping

The implementation must satisfy all success criteria from the spec:

- **SC-001**: <3s first response → Optimize bundle size, lazy load components
- **SC-002**: 320px-2560px responsive → CSS media queries, flexible layouts
- **SC-003**: 500ms text selection trigger → Debounced selection handler
- **SC-004**: <1s streaming start → Efficient API connection, minimal processing
- **SC-005**: No content obstruction → Fixed positioning, z-index management
- **SC-006**: 95% citation success → Robust URL parsing, error handling
- **SC-007**: 10 page navigation persistence → LocalStorage with page lifecycle hooks
- **SC-008**: WCAG 2.1 AA → Automated testing, manual audit
- **SC-009**: <30s conversation flow → Streamlined UX, minimal friction
- **SC-010**: <2s panel load → Code splitting, lazy loading
- **SC-011**: No mobile horizontal scroll → Responsive design, viewport constraints
- **SC-012**: <1s safety warning → Efficient keyword detection, pre-rendered UI

## Risk Assessment

**High Risk**:
- ChatKit integration complexity → Mitigation: Early prototype, fallback to custom components
- Streaming reliability across browsers → Mitigation: Polyfills, graceful degradation
- Mobile keyboard interference → Mitigation: Extensive mobile testing, viewport adjustments

**Medium Risk**:
- LocalStorage quota limits → Mitigation: Compression, message pruning, quota monitoring
- RTL layout complexity → Mitigation: CSS logical properties, BiDi testing
- Accessibility compliance → Mitigation: Automated testing, expert review

**Low Risk**:
- Text selection detection → Well-documented APIs, fallback strategies
- Rate limiting → Simple client-side implementation
- Session expiry → Standard timestamp-based approach
