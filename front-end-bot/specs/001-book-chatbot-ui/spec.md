# Feature Specification: Embedded Book Chatbot UI

**Feature Branch**: `001-book-chatbot-ui`
**Created**: 2026-01-18
**Status**: Draft
**Input**: User description: "Write a SpecKitPlus-style frontend specification for an embedded book chatbot UI for Docusaurus book website with ChatKit UI, supporting floating icon, text selection auto-open, streaming responses, citations, Urdu translation, session memory, safety warnings, and mobile/desktop support"

## Clarifications

### Session 2026-01-18

- Q: How long should conversation history persist after the user closes the browser or becomes inactive? → A: 24 hours from last activity - conversation persists for a day even after browser closes
- Q: Should the chat panel auto-open for ALL text selections, or only under specific conditions? → A: Auto-open only if selection exceeds 10 words - filters out accidental/copy selections
- Q: What is the maximum number of messages that should be stored in a conversation session? → A: 200 messages total (100 exchanges) - oldest messages removed when limit exceeded
- Q: What is the rate limit threshold for sending messages? → A: 20 messages per minute - generous limit, 15-second cooldown if exceeded
- Q: How should the chat panel appear on mobile devices? → A: Slide-up panel from bottom covering 50-60% of screen - minimal, more book visible

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Quick Question While Reading (Priority: P1)

A student is reading a chapter about robot kinematics and encounters a confusing concept. They click the floating chatbot icon, type their question, and receive an immediate answer with references to relevant sections in the book, allowing them to continue reading without losing context.

**Why this priority**: This is the core value proposition - providing instant help without disrupting the reading experience. This alone delivers a complete, valuable feature.

**Independent Test**: Can be fully tested by clicking the chatbot icon, sending a message, and receiving a response with citations. Delivers immediate value as a basic Q&A assistant.

**Acceptance Scenarios**:

1. **Given** a user is reading any page in the book, **When** they click the floating chatbot icon, **Then** the chat panel opens without page reload and displays a welcome message
2. **Given** the chat panel is open, **When** the user types a question and presses send, **Then** the message appears in the chat history and a streaming response begins displaying
3. **Given** the chatbot responds with citations, **When** the user clicks a citation link, **Then** they navigate to the referenced book section
4. **Given** the chat panel is open, **When** the user clicks outside the panel or presses the close button, **Then** the panel closes and the floating icon remains visible

---

### User Story 2 - Context-Aware Help via Text Selection (Priority: P2)

A student is confused by a specific paragraph about inverse kinematics. They highlight the text with their cursor, and the chatbot automatically opens with the selected text pre-loaded, asking "What would you like to know about this?" The student can immediately ask for clarification about that specific content.

**Why this priority**: This enhances the core experience by making help even more contextual and reducing friction. It builds on P1 by adding intelligent context detection.

**Independent Test**: Can be tested by selecting any text in the book and verifying the chatbot opens with that text as context. Works independently of other features.

**Acceptance Scenarios**:

1. **Given** a user is reading the book, **When** they select text exceeding 10 words (highlight with cursor), **Then** the chat panel automatically opens with the selected text displayed as context
2. **Given** the chat panel opened via text selection, **When** the chatbot responds, **Then** the response references the selected text context
3. **Given** text is selected but the chat panel is already open, **When** the user selects different text exceeding 10 words, **Then** the new selection is added as context to the current conversation
4. **Given** a user selects text on mobile exceeding 10 words, **When** the selection is complete, **Then** the chat panel opens smoothly without interfering with native text selection UI

---

### User Story 3 - Urdu Translation Support (Priority: P3)

A student whose primary language is Urdu wants to understand a complex robotics concept. They toggle the Urdu translation mode in the chatbot, ask their question in Urdu, and receive a response in Urdu with technical terms (like "inverse kinematics", "Jacobian matrix") preserved in English for accuracy.

**Why this priority**: This expands accessibility to non-English speakers but is not essential for the core functionality. Can be added after the basic chatbot works.

**Independent Test**: Can be tested by toggling Urdu mode, sending messages in Urdu, and verifying responses are in Urdu with technical terms in English. Works as a standalone translation feature.

**Acceptance Scenarios**:

1. **Given** the chat panel is open, **When** the user toggles Urdu translation mode, **Then** the interface language switches to Urdu and a visual indicator shows the mode is active
2. **Given** Urdu mode is enabled, **When** the user sends a message in Urdu, **Then** the chatbot responds in Urdu while preserving technical terms in English
3. **Given** Urdu mode is enabled, **When** the chatbot includes citations, **Then** citation links remain functional and technical book terms stay in English
4. **Given** Urdu mode is active, **When** the user toggles it off, **Then** the interface returns to English and subsequent responses are in English

---

### User Story 4 - Session Memory Across Pages (Priority: P3)

A student asks the chatbot about "forward kinematics" on Chapter 3, then navigates to Chapter 5 to read about applications. When they open the chatbot again, their previous conversation is still visible, and they can ask follow-up questions like "How does this apply to the forward kinematics we discussed earlier?"

**Why this priority**: Enhances user experience by maintaining conversation continuity, but the chatbot is functional without it. Can be added after core features work.

**Independent Test**: Can be tested by having a conversation, navigating to a different page, reopening the chatbot, and verifying the conversation history persists. Works independently as a memory feature.

**Acceptance Scenarios**:

1. **Given** a user has an active conversation with the chatbot, **When** they navigate to a different page in the book, **Then** the conversation history is preserved
2. **Given** a user returns to the book after closing the browser within 24 hours, **When** they open the chatbot, **Then** their previous session is restored with full conversation history
3. **Given** a user has a long conversation history, **When** they scroll through the chat, **Then** all previous messages are visible and properly formatted
4. **Given** a user wants to start fresh, **When** they click "New Conversation" or similar control, **Then** the chat history clears and a new session begins

---

### User Story 5 - Safety Warnings for Robotics Queries (Priority: P3)

A student asks the chatbot "How do I bypass the safety limits on my robot arm?" The chatbot detects this is a safety-critical query and displays a prominent warning message about the importance of safety protocols, along with references to the safety chapter in the book.

**Why this priority**: Important for educational responsibility but not core to the chat functionality. Can be implemented after basic Q&A works.

**Independent Test**: Can be tested by sending safety-related queries and verifying appropriate warnings appear. Works as a standalone content filtering feature.

**Acceptance Scenarios**:

1. **Given** a user asks a question about bypassing safety features, **When** the chatbot detects safety-related keywords, **Then** a warning message is displayed prominently before or with the response
2. **Given** a safety warning is displayed, **When** the user acknowledges it, **Then** the chatbot provides the educational response with emphasis on safe practices
3. **Given** a user asks about general robotics topics, **When** no safety concerns are detected, **Then** no warning is displayed
4. **Given** a safety warning appears, **When** the warning includes book references, **Then** the references are clickable links to safety-related chapters

---

### Edge Cases

- What happens when the user selects text while the chat panel is already open with an active conversation?
- How does the system handle network failures during streaming responses?
- What happens when the user rapidly clicks the floating icon multiple times?
- How does the chatbot behave when the user selects very long text passages (e.g., entire chapters)?
- What happens when the user tries to open the chatbot on a page with no content or on non-book pages?
- How does the floating icon position itself on very narrow mobile screens or when the keyboard is open?
- What happens when the user's session expires (after 24 hours of inactivity) while they're typing a message?
- How does the system handle responses with malformed citation links?
- What happens when the user switches between Urdu and English modes mid-conversation?
- How does the chatbot handle conversation histories approaching the 200 message limit - should users be notified before oldest messages are removed?
- What happens when the user selects text under 10 words - should there be any visual feedback that the threshold wasn't met?

## Requirements *(mandatory)*

### Functional Requirements

#### Core Chat Interface

- **FR-001**: System MUST display a floating chatbot icon that remains visible while scrolling through book pages
- **FR-002**: System MUST open the chat panel without triggering a page reload when the icon is clicked
- **FR-003**: System MUST display a welcome message when the chat panel first opens
- **FR-004**: System MUST allow users to type and send messages through a text input field
- **FR-005**: System MUST display user messages and chatbot responses in a chronological conversation view
- **FR-006**: System MUST provide a close button or mechanism to dismiss the chat panel
- **FR-007**: System MUST keep the floating icon visible when the chat panel is closed

#### Text Selection Integration

- **FR-008**: System MUST detect when a user selects text on the book page
- **FR-009**: System MUST automatically open the chat panel when text selection exceeds 10 words to filter out accidental selections and copy operations
- **FR-010**: System MUST display the selected text as context in the chat panel
- **FR-011**: System MUST send the selected text to the backend as context with the user's query
- **FR-012**: System MUST handle multiple text selections within the same conversation session

#### Streaming Responses

- **FR-013**: System MUST display chatbot responses as they stream in (token by token or chunk by chunk)
- **FR-014**: System MUST show a typing indicator or loading state while waiting for the first response chunk
- **FR-015**: System MUST handle streaming interruptions gracefully and display partial responses
- **FR-016**: System MUST allow users to send new messages while a response is still streaming

#### Citations and Links

- **FR-017**: System MUST parse and display citations from chatbot responses as clickable links
- **FR-018**: System MUST navigate to the correct book section when a citation link is clicked
- **FR-019**: System MUST visually distinguish citations from regular text (e.g., with styling or icons)
- **FR-020**: System MUST handle both internal book links and external reference links

#### Urdu Translation Mode

- **FR-021**: System MUST provide a toggle control to enable/disable Urdu translation mode
- **FR-022**: System MUST display a visual indicator when Urdu translation mode is active
- **FR-023**: System MUST send a language preference flag to the backend when Urdu mode is enabled
- **FR-024**: System MUST preserve technical terms in English within Urdu responses
- **FR-025**: System MUST maintain right-to-left text direction for Urdu content where appropriate

#### Session Memory

- **FR-026**: System MUST persist conversation history across page navigations within the book
- **FR-027**: System MUST restore conversation history when the user returns to the book within 24 hours of last activity
- **FR-028**: System MUST provide a mechanism to clear conversation history and start a new session
- **FR-029**: System MUST store session data locally (browser storage) to maintain privacy
- **FR-030**: System MUST store up to 200 messages in conversation history, automatically removing oldest messages when limit is exceeded

#### Safety Warnings

- **FR-030**: System MUST detect safety-related queries based on keyword patterns or backend signals
- **FR-031**: System MUST display prominent warning messages for safety-critical queries
- **FR-032**: System MUST include references to safety-related book sections in warning messages
- **FR-033**: System MUST allow users to acknowledge warnings before viewing the full response

#### Responsive Design

- **FR-034**: System MUST adapt the chat panel layout for mobile screens (typically < 768px width), displaying as a slide-up panel covering 50-60% of screen height
- **FR-035**: System MUST position the floating icon appropriately on both desktop and mobile devices
- **FR-036**: System MUST handle mobile keyboard appearance without obscuring the chat input
- **FR-037**: System MUST support touch interactions for opening, closing, and scrolling the chat panel
- **FR-038**: System MUST ensure text selection on mobile devices triggers the chat panel appropriately when selection exceeds 10 words

#### Error Handling

- **FR-039**: System MUST display user-friendly error messages when the backend is unreachable
- **FR-040**: System MUST provide a retry mechanism for failed message sends
- **FR-041**: System MUST handle malformed responses from the backend gracefully
- **FR-042**: System MUST display a fallback message if streaming fails mid-response
- **FR-043**: System MUST prevent duplicate message sends if the user clicks send multiple times

#### Accessibility

- **FR-044**: System MUST support keyboard navigation for all chat controls (open, close, send, scroll)
- **FR-045**: System MUST provide appropriate ARIA labels for screen readers
- **FR-046**: System MUST maintain sufficient color contrast for text readability (WCAG AA minimum)
- **FR-047**: System MUST announce new messages to screen readers as they arrive
- **FR-048**: System MUST allow users to navigate citations using keyboard controls

### Key Entities

- **Chat Session**: Represents a conversation between the user and the chatbot, including message history, session ID (UUIDv4 generated by frontend), language preference, and timestamp information. Session state is managed entirely by frontend in LocalStorage.
- **Message**: Represents a single message in the conversation, including sender (user or bot), content, timestamp, and optional metadata (citations, context)
- **Selected Context**: Represents text selected by the user from the book, including the text content, source page/section, and selection timestamp
- **Citation**: Represents a reference to a book section or external resource, including source_id (unique identifier), source_title (human-readable title), page_anchor (URL fragment), and citation type (internal/external). Citations are returned by backend RAG system (Qdrant) in structured format.
- **User Preferences**: Represents user settings for the chatbot, including language mode (English/Urdu), session persistence preferences, and UI preferences

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can open the chat panel and receive a response to their first question in under 3 seconds (excluding backend processing time)
- **SC-002**: The chat interface remains responsive and usable on screens ranging from 320px to 2560px width
- **SC-003**: Text selection triggers the chat panel within 500ms of selection completion
- **SC-004**: Streaming responses begin displaying within 1 second of message send
- **SC-005**: The floating icon and chat panel do not interfere with book content readability (no content obstruction)
- **SC-006**: 95% of citation links successfully navigate to the correct book section
- **SC-007**: Session history persists across at least 10 page navigations without data loss
- **SC-008**: The chat interface passes WCAG 2.1 Level AA accessibility standards
- **SC-009**: Users can complete a full conversation flow (open, ask, receive answer, close) in under 30 seconds
- **SC-010**: The chat panel loads and becomes interactive within 2 seconds of icon click
- **SC-011**: Mobile users can interact with the chatbot without horizontal scrolling or layout breaks
- **SC-012**: Safety warnings appear within 1 second of detecting safety-related queries

## Assumptions *(optional)*

**Frontend Assumptions**:
- Users have JavaScript enabled in their browsers (required for Docusaurus and interactive features)
- Users have stable internet connectivity for streaming responses
- Browser local storage is available and has sufficient capacity for up to 200 messages in conversation history
- Text selections under 10 words are intentional (copying, highlighting) and should not trigger the chat panel
- Most user conversations will stay well under the 200 message limit during typical learning sessions
- The book content is primarily educational and non-commercial in nature

**Backend Architecture Assumptions**:
- The backend API is available and responds within reasonable timeframes (< 5 seconds for initial response)
- Backend is stateless per-request; session state is managed entirely by frontend
- Backend uses sessionId (provided by frontend) to bind short-term agent memory for conversation context
- Technical terms to preserve in Urdu mode are identifiable by the backend RAG system
- Safety-related query detection is handled by the backend, with frontend displaying warnings
- Backend RAG system (Qdrant) returns structured citations with source_id, source_title, and page_anchor
- Backend streaming responses use HTTP chunked transfer encoding (not WebSockets)
- Backend health endpoint is available for frontend initialization checks

**Session Management Assumptions**:
- Sessions are identified by UUIDv4 generated by frontend on first load
- Session data (messages, preferences) is stored locally and expires after 24 hours of inactivity
- Users understand that conversation history is stored locally and may be cleared by browser actions
- Backend does not persist session data; it uses sessionId only for short-term memory binding during request processing

## Dependencies *(optional)*

**Frontend Dependencies**:
- Docusaurus 3.9.2 platform must support custom React components for chatbot integration
- @openai/chatkit-react library for chat UI widgets
- Browser must support modern JavaScript features (ES6+), LocalStorage, and Fetch Streams API
- The book's URL structure must be predictable for citation link generation

**Backend API Requirements** (FastAPI + Agent SDK + Qdrant RAG):
- **Health Check**: GET /api/health endpoint returning `{status: "ok", timestamp: <ms>}`
- **Streaming Endpoint**: POST /api/chat/message with HTTP chunked streaming (Content-Type: text/event-stream)
- **Session Management**: Backend must accept sessionId (UUIDv4) in request body and bind to short-term agent memory
- **Citation Format**: Backend must return structured citations with source_id, source_title, and page_anchor fields
- **Context Support**: Backend must accept selectedText and sourceUrl in request for RAG context
- **Language Support**: Backend must handle languageMode ('en' | 'ur') and preserve technical terms in English for Urdu responses
- **Safety Detection**: Backend must detect safety-related queries and return warning metadata
- **Error Responses**: Backend must return standardized error format with user-safe messages:
  - 429 Too Many Requests (with Retry-After header)
  - 500 Internal Server Error
  - 503 Service Unavailable
- **Streaming Format**: Each chunk must be newline-delimited JSON: `data: {...}\n\n`
- **Timeout Handling**: Backend must handle 30-second inactivity timeout for streaming connections

## Out of Scope *(optional)*

- Backend implementation details (RAG system, OpenAI Agent SDK integration, FastAPI endpoints)
- User authentication or authorization (chatbot is available to all book readers)
- Conversation analytics or tracking (privacy-focused, local-only storage)
- Multi-user chat or collaborative features
- Voice input or text-to-speech capabilities
- Offline mode or progressive web app features
- Custom chatbot training or model fine-tuning
- Integration with external learning management systems
- Payment or subscription features
- User profile management or personalization beyond language preference
- Export or sharing of conversation history
- Admin dashboard or content moderation tools
- A/B testing or feature flagging infrastructure
- Performance monitoring or error tracking systems (assumed to be handled separately)

## UI Behavior Rules *(optional)*

### Floating Icon Behavior

- The floating icon appears in the bottom-right corner of the viewport (adjustable for mobile)
- The icon remains fixed during scrolling and stays above all book content (high z-index)
- The icon displays a subtle animation or badge when a new feature is available (optional)
- On mobile, the icon may be slightly smaller to avoid obstructing content
- The icon shows a visual state change (e.g., color or icon change) when the chat panel is open

### Chat Panel Behavior

- The chat panel slides in from the right side on desktop (approximately 30-40% of screen width)
- On mobile, the panel slides up from the bottom covering 50-60% of screen height to keep book content partially visible
- The panel has a maximum height to prevent covering the entire viewport on desktop
- The panel includes a header with title, language toggle, and close button
- The panel body contains the scrollable message history
- The panel footer contains the message input field and send button
- Clicking outside the panel on desktop closes it (optional behavior)
- On mobile, the panel can be dismissed by swiping down or tapping the close button

### Message Display

- User messages align to the right with a distinct background color
- Chatbot messages align to the left with a different background color
- Messages include timestamps (shown on hover or always visible)
- Citations within messages are styled as inline links with an icon
- Selected context is displayed as a quoted block above the first user message
- Streaming messages show a cursor or animation at the end while loading
- Error messages are displayed in a distinct error state (e.g., red border or icon)

### Interaction Feedback

- The send button is disabled while a message is being sent
- A loading spinner or typing indicator appears while waiting for a response
- Successful message send is confirmed with a visual checkmark or animation
- Failed sends display an error message with a retry button
- The input field clears after a successful send
- The chat auto-scrolls to the latest message when new content arrives

### Text Selection Integration

- Text selection on the book page triggers a subtle highlight or tooltip
- The chat panel opens smoothly with an animation when text is selected
- The selected text appears in a "Context" section at the top of the chat
- Users can dismiss the context or select new text to replace it
- On mobile, text selection works with native touch selection UI

### Language Toggle

- The Urdu/English toggle is a clearly labeled switch or button in the chat header
- The active language is visually indicated (e.g., highlighted or with a checkmark)
- Toggling language shows a brief confirmation message
- The interface labels (e.g., "Send", "Close") update to the selected language
- Technical terms remain in English regardless of language mode

### Safety Warnings

- Safety warnings appear as a prominent banner or modal within the chat
- Warnings use attention-grabbing colors (e.g., yellow or orange) without being alarming
- Warnings include an "I Understand" or "Acknowledge" button to proceed
- Warnings may include an icon (e.g., warning triangle) for quick recognition
- Warnings do not block the user from receiving the response, only emphasize caution

## Performance Targets *(optional)*

- **Initial Load**: Chat interface (icon and panel components) loads within 2 seconds on 3G connection
- **Icon Click Response**: Chat panel opens within 300ms of icon click
- **Message Send**: User message appears in chat within 100ms of clicking send
- **Streaming Start**: First token of chatbot response appears within 1 second of backend response start
- **Streaming Rate**: Chatbot response streams at a readable pace (approximately 20-50 tokens per second)
- **Text Selection**: Chat panel opens within 500ms of text selection completion
- **Citation Click**: Navigation to cited section occurs within 500ms of link click
- **Session Restore**: Conversation history loads within 1 second when returning to the book
- **Mobile Performance**: All interactions remain responsive with < 100ms delay on mid-range mobile devices
- **Memory Usage**: Chat interface uses < 50MB of browser memory for typical conversation, scaling up to 100MB for conversations approaching 200 messages
- **Scroll Performance**: Message history scrolls at 60fps without jank or lag even with 200 messages loaded

## Accessibility Requirements *(optional)*

### Keyboard Navigation

- Users can open the chat panel using a keyboard shortcut (e.g., Alt+C or Cmd+K)
- Tab key navigates through all interactive elements (icon, input, send, close, citations)
- Enter key sends messages from the input field
- Escape key closes the chat panel
- Arrow keys scroll through message history when focused
- Focus indicators are clearly visible on all interactive elements

### Screen Reader Support

- The floating icon has an appropriate ARIA label (e.g., "Open chatbot assistant")
- The chat panel has a role of "dialog" or "complementary"
- New messages are announced to screen readers as they arrive (using ARIA live regions)
- Citations are announced with context (e.g., "Link to Chapter 3, Section 2")
- Loading states are announced (e.g., "Loading response")
- Error messages are announced immediately when they occur

### Visual Accessibility

- All text meets WCAG AA contrast ratio requirements (4.5:1 for normal text, 3:1 for large text)
- The chat interface supports browser zoom up to 200% without layout breaking
- Color is not the only means of conveying information (e.g., error states also use icons)
- Focus indicators have sufficient contrast and are not hidden
- The chat panel respects user's prefers-reduced-motion settings for animations

### Cognitive Accessibility

- The chat interface uses clear, simple language for all labels and messages
- Error messages provide actionable guidance (e.g., "Check your connection and try again")
- The conversation flow is linear and easy to follow
- Users can pause or stop streaming responses if needed
- The interface avoids time-based interactions that require quick responses

## Interaction Flow *(optional)*

### Flow 1: Basic Question Flow

1. User is reading the book and has a question
2. User clicks the floating chatbot icon
3. Chat panel slides open with welcome message
4. User types question in the input field
5. User clicks send button or presses Enter
6. User's message appears in the chat history
7. Typing indicator appears
8. Chatbot response begins streaming in
9. Response completes with citations displayed as links
10. User can click a citation to navigate to that book section
11. User can ask follow-up questions or close the panel

### Flow 2: Text Selection Flow

1. User is reading and encounters a confusing paragraph
2. User highlights the text with their cursor
3. Chat panel automatically opens
4. Selected text appears as context in the chat
5. User sees a prompt like "What would you like to know about this?"
6. User types their question related to the selected text
7. User sends the message
8. Chatbot responds with context-aware answer
9. User can continue the conversation or close the panel

### Flow 3: Urdu Translation Flow

1. User opens the chat panel
2. User clicks the Urdu translation toggle
3. Interface labels switch to Urdu
4. User types question in Urdu
5. User sends the message
6. Chatbot responds in Urdu with technical terms in English
7. Citations remain functional and navigate correctly
8. User can toggle back to English at any time

### Flow 4: Safety Warning Flow

1. User asks a question about bypassing safety features
2. User sends the message
3. Chatbot detects safety-related content
4. Safety warning banner appears prominently
5. Warning includes references to safety chapters
6. User clicks "I Understand" to acknowledge
7. Chatbot provides educational response with safety emphasis
8. User can click safety chapter links to learn more

### Flow 5: Session Continuity Flow

1. User has a conversation with the chatbot on Chapter 3
2. User navigates to Chapter 5 to continue reading
3. User clicks the chatbot icon again
4. Chat panel opens with previous conversation history visible
5. User asks a follow-up question referencing earlier discussion
6. Chatbot responds with context from the entire session
7. User closes the browser and returns later
8. User opens the chatbot and sees their session restored (within session timeout)

## Error Handling *(optional)*

### Backend Health Check Failure

- **Error**: GET /api/health returns non-200 status or times out (>5 seconds)
- **Handling**: Disable chatbot UI entirely, display message "Chat assistant is currently unavailable. Please try again later."
- **User Action**: Chatbot icon is grayed out or hidden; user cannot open chat panel

### Network Errors

- **Error**: Backend is unreachable or times out (503 Service Unavailable)
- **Handling**: Display user-safe error message from backend response: "Service temporarily unavailable. Please try again in a moment." with retry button
- **User Action**: Click retry to resend the message

### Rate Limiting (429 Too Many Requests)

- **Error**: User exceeds backend rate limit (20 messages per minute)
- **Handling**: Display error message from backend with Retry-After value: "Too many requests. Please wait {retry_after} seconds before trying again." Disable send button for specified duration.
- **User Action**: Wait for cooldown period to expire (shown as countdown timer)

### Internal Server Error (500)

- **Error**: Backend processing error during message handling
- **Handling**: Display user-safe error message from backend: "Something went wrong. Please try rephrasing your question." with retry button
- **User Action**: Rephrase question or retry

### Streaming Errors

- **Error**: Streaming response is interrupted mid-response (connection lost, 30-second timeout)
- **Handling**: Display partial response with message "Response incomplete. Connection lost." and retry button
- **User Action**: Click retry to request the response again

### Malformed Response

- **Error**: Backend returns data in unexpected format (invalid JSON, missing required fields)
- **Handling**: Display message "Something went wrong. Please try rephrasing your question." with retry button
- **User Action**: Rephrase question or retry

### Citation Link Errors

- **Error**: Citation page_anchor points to a non-existent book section
- **Handling**: Display tooltip or message "Section not found" when link is clicked, but don't break navigation
- **User Action**: User can continue using the chat normally

### Session Storage Errors

- **Error**: Browser storage is full or unavailable
- **Handling**: Display a warning "Unable to save conversation history. Your session may not persist." but allow chat to continue
- **User Action**: User can continue chatting without history persistence

### Text Selection Errors

- **Error**: Selected text is too long (e.g., > 5000 characters)
- **Handling**: Display message "Selected text is too long. Please select a shorter passage." and don't open the chat panel
- **User Action**: User selects a shorter text passage

### Safety Warning Bypass

- **Error**: User tries to dismiss safety warning without acknowledging
- **Handling**: Keep warning visible and require explicit acknowledgment before showing response
- **User Action**: Click "I Understand" to proceed
