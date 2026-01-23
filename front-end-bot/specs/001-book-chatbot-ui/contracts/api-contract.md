# API Contract: Embedded Book Chatbot UI

**Feature**: 001-book-chatbot-ui
**Date**: 2026-01-18
**Purpose**: Define the contract between frontend and backend services

## Overview

This document defines the API contract between the embedded chatbot UI (frontend) and the backend services. The backend is responsible for:
- Processing user messages with RAG (Retrieval-Augmented Generation)
- Streaming responses with citations
- Handling Urdu translation
- Detecting safety-related queries
- Managing session validation

The frontend is responsible for:
- UI rendering and interaction
- Session persistence (LocalStorage)
- Rate limiting (client-side)
- Text selection detection

## Base Configuration

**Base URL**: Configurable via Docusaurus plugin config
**Protocol**: HTTPS (required for production)
**Content-Type**: `application/json`
**Streaming**: Server-Sent Events via Fetch Streams API

## Authentication

**Type**: None (public chatbot for educational content)
**Session ID**: Client-generated UUID v4, sent with each request

## Endpoints

### 1. Send Message (Streaming)

Send a user message and receive a streaming response.

**Endpoint**: `POST /api/chat/message`

**Request Headers**:
```
Content-Type: application/json
Accept: text/event-stream
```

**Request Body**:
```typescript
{
  sessionId: string;           // UUID v4, client-generated
  message: string;             // User message (max 5000 chars)
  context?: {
    selectedText: string;      // Text selected from book (10-5000 words)
    sourceUrl: string;         // URL where text was selected
  };
  languageMode: 'en' | 'ur';   // Response language preference
}
```

**Response**: Streaming (text/event-stream)

Each chunk is a JSON object with one of these types:

```typescript
// Token chunk (text content)
{
  type: 'token';
  content: string;             // Partial response text
}

// Citation chunk
{
  type: 'citation';
  content: string;             // Citation display text
  metadata: {
    targetUrl: string;         // URL to navigate to
    citationType: 'internal' | 'external';
  };
}

// Safety warning chunk
{
  type: 'warning';
  content: string;             // Warning message
  metadata: {
    warningType: 'safety';
    bookReferences: Array<{
      title: string;
      url: string;
    }>;
  };
}

// Completion chunk (end of stream)
{
  type: 'complete';
  content: '';
  metadata: {
    totalTokens: number;       // Total tokens in response
  };
}

// Error chunk
{
  type: 'error';
  content: string;             // Error message
  metadata: {
    errorCode: string;         // Error code for debugging
  };
}
```

**Example Request**:
```json
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "What is inverse kinematics?",
  "languageMode": "en"
}
```

**Example Response Stream**:
```
data: {"type":"token","content":"Inverse kinematics is "}

data: {"type":"token","content":"a method used in robotics "}

data: {"type":"citation","content":"Chapter 3: Kinematics","metadata":{"targetUrl":"/book/chapter-3","citationType":"internal"}}

data: {"type":"token","content":"to calculate joint angles "}

data: {"type":"complete","content":"","metadata":{"totalTokens":45}}
```

**Error Responses**:
- `400 Bad Request`: Invalid request body
- `429 Too Many Requests`: Rate limit exceeded (backend-side)
- `500 Internal Server Error`: Backend processing error
- `503 Service Unavailable`: Backend service down

**Timeout**: 30 seconds of inactivity closes stream

---

### 2. Validate Session

Check if a session ID is valid and not expired.

**Endpoint**: `GET /api/chat/session/:sessionId`

**Request Headers**:
```
Accept: application/json
```

**Path Parameters**:
- `sessionId`: UUID v4 string

**Response Body**:
```typescript
{
  sessionId: string;           // Echo of requested session ID
  isValid: boolean;            // True if session exists and not expired
  expiresAt: number;           // Unix timestamp (ms) when session expires
  messageCount?: number;       // Number of messages in session (optional)
}
```

**Example Request**:
```
GET /api/chat/session/550e8400-e29b-41d4-a716-446655440000
```

**Example Response**:
```json
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "isValid": true,
  "expiresAt": 1705680000000,
  "messageCount": 5
}
```

**Error Responses**:
- `404 Not Found`: Session ID not found or expired
- `400 Bad Request`: Invalid session ID format

**Note**: This endpoint is optional. Frontend manages session expiry locally (24 hours from last activity). Backend may implement for server-side session tracking.

---

## Frontend Events (Docusaurus Integration)

The chatbot emits custom events for Docusaurus site integration.

### Event: chatbot:open

Fired when the chat panel is opened.

```typescript
window.addEventListener('chatbot:open', (event: CustomEvent) => {
  console.log('Chat panel opened');
});
```

**Event Detail**: None

---

### Event: chatbot:close

Fired when the chat panel is closed.

```typescript
window.addEventListener('chatbot:close', (event: CustomEvent) => {
  console.log('Chat panel closed');
});
```

**Event Detail**: None

---

### Event: chatbot:message

Fired when a user sends a message.

```typescript
window.addEventListener('chatbot:message', (event: CustomEvent<{
  message: string;
  hasContext: boolean;
}>) => {
  console.log('Message sent:', event.detail.message);
  console.log('Has context:', event.detail.hasContext);
});
```

**Event Detail**:
```typescript
{
  message: string;             // User message content
  hasContext: boolean;         // True if message includes selected text context
}
```

---

### Event: chatbot:response

Fired when a bot response is complete.

```typescript
window.addEventListener('chatbot:response', (event: CustomEvent<{
  content: string;
  citationCount: number;
  hasWarning: boolean;
}>) => {
  console.log('Response received:', event.detail.content);
  console.log('Citations:', event.detail.citationCount);
});
```

**Event Detail**:
```typescript
{
  content: string;             // Full bot response content
  citationCount: number;       // Number of citations in response
  hasWarning: boolean;         // True if response included safety warning
}
```

---

## Plugin Configuration

The chatbot is configured via Docusaurus plugin options.

```typescript
// docusaurus.config.js
module.exports = {
  plugins: [
    [
      'docusaurus-plugin-chatbot',
      {
        apiBaseUrl: string;              // Backend API base URL (required)
        enableUrdu: boolean;             // Enable Urdu translation toggle (default: true)
        enableSafetyWarnings: boolean;   // Show safety warnings (default: true)
        customStyles?: {
          primaryColor?: string;         // Primary theme color
          iconPosition?: 'bottom-right' | 'bottom-left';
          panelWidth?: string;           // Desktop panel width (default: '35%')
        };
        welcomeMessage?: string;         // Custom welcome message
        placeholder?: string;            // Input placeholder text
      }
    ]
  ]
};
```

**Example Configuration**:
```javascript
{
  apiBaseUrl: 'https://api.example.com',
  enableUrdu: true,
  enableSafetyWarnings: true,
  customStyles: {
    primaryColor: '#0066cc',
    iconPosition: 'bottom-right',
    panelWidth: '40%'
  },
  welcomeMessage: 'Hi! I can help you understand robotics concepts.',
  placeholder: 'Ask me anything about robotics...'
}
```

---

## Error Handling

### Network Errors

**Scenario**: Backend unreachable or timeout

**Frontend Behavior**:
1. Display error message: "Unable to connect. Please check your internet connection and try again."
2. Show retry button
3. Keep partial response visible (if streaming was interrupted)

**User Action**: Click retry to resend message

---

### Streaming Errors

**Scenario**: Stream interrupted mid-response

**Frontend Behavior**:
1. Display partial response
2. Show error message: "Response incomplete. Connection lost."
3. Show retry button

**User Action**: Click retry to request response again

---

### Malformed Response

**Scenario**: Backend returns invalid JSON or unexpected format

**Frontend Behavior**:
1. Display error message: "Something went wrong. Please try rephrasing your question."
2. Log error to console for debugging
3. Show retry button

**User Action**: Rephrase question or retry

---

### Rate Limiting

**Scenario**: User exceeds 20 messages per minute

**Frontend Behavior** (client-side):
1. Disable send button
2. Display message: "Rate limit reached. Please wait {seconds}s"
3. Show countdown timer

**Backend Behavior** (if implemented):
- Return `429 Too Many Requests`
- Include `Retry-After` header with seconds to wait

---

## Data Flow Diagrams

### Message Send Flow

```
User Input
    ↓
[Frontend] Validate input (length, rate limit)
    ↓
[Frontend] Create user Message (status: pending)
    ↓
[Frontend] POST /api/chat/message
    ↓
[Backend] Process with RAG + OpenAI
    ↓
[Backend] Stream response chunks
    ↓
[Frontend] Receive chunks, update bot Message
    ↓
[Frontend] Parse citations, display links
    ↓
[Frontend] Mark Message complete
    ↓
[Frontend] Save session to LocalStorage
```

### Text Selection Flow

```
User selects text (>10 words)
    ↓
[Frontend] Detect via selectionchange event
    ↓
[Frontend] Count words
    ↓
[Frontend] Create SelectedContext
    ↓
[Frontend] Auto-open chat panel
    ↓
[Frontend] Display context in panel
    ↓
User types question
    ↓
[Frontend] Attach context to message
    ↓
[Frontend] POST /api/chat/message (with context)
    ↓
[Backend] Use context for RAG retrieval
    ↓
[Backend] Stream context-aware response
```

---

## Security Considerations

### Input Validation

**Frontend**:
- Message length: Max 5000 characters
- Selected text: Max 5000 characters
- Session ID: Valid UUID v4 format
- Language mode: Only 'en' or 'ur'

**Backend**:
- Sanitize all user input
- Validate session ID format
- Rate limiting (20 req/min per session)
- Content filtering for malicious input

### XSS Prevention

**Frontend**:
- Sanitize bot responses before rendering
- Use React's built-in XSS protection
- Escape HTML in citations
- Use `rel="noopener noreferrer"` for external links

**Backend**:
- Escape special characters in responses
- Validate citation URLs
- Filter potentially malicious content

### CORS

**Backend**:
- Allow requests from Docusaurus site origin
- Set appropriate CORS headers:
  ```
  Access-Control-Allow-Origin: https://book.example.com
  Access-Control-Allow-Methods: GET, POST
  Access-Control-Allow-Headers: Content-Type
  ```

---

## Performance Requirements

### Response Times

- **Initial connection**: < 1 second
- **First token**: < 1 second after connection
- **Streaming rate**: 20-50 tokens/second
- **Citation parsing**: < 100ms per citation

### Payload Sizes

- **Request**: < 10KB (typical message + context)
- **Response**: Variable (streaming), ~1-5KB total
- **Session validation**: < 1KB

### Concurrency

- **Backend**: Support 100+ concurrent streaming connections
- **Frontend**: Single connection per user session

---

## Versioning

**Current Version**: v1

**Version Header**: `X-API-Version: 1`

**Future Versions**:
- Breaking changes require new version number
- Frontend checks version compatibility
- Graceful degradation for unsupported features

---

## Testing

### Contract Testing

**Frontend Tests**:
- Mock backend responses
- Test all response chunk types
- Test error scenarios
- Test streaming interruption

**Backend Tests**:
- Validate request schemas
- Test streaming response format
- Test error responses
- Test rate limiting

### Integration Testing

- End-to-end message flow
- Text selection with context
- Urdu translation
- Safety warnings
- Citation navigation

---

## Summary

The API contract defines:
- **1 streaming endpoint**: POST /api/chat/message
- **1 validation endpoint**: GET /api/chat/session/:sessionId (optional)
- **4 custom events**: open, close, message, response
- **5 chunk types**: token, citation, warning, complete, error

All communication is JSON-based with streaming support. Frontend owns session state, backend provides intelligent responses.
