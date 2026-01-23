# Data Model: Embedded Book Chatbot UI

**Feature**: 001-book-chatbot-ui
**Date**: 2026-01-18
**Purpose**: Define frontend data structures and state management

## Overview

This document defines the data model for the embedded book chatbot UI. All entities are managed in the frontend using React state and LocalStorage for persistence. The model is designed to support:
- 200 message conversation history
- 24-hour session persistence
- Bilingual support (English/Urdu)
- Streaming message updates
- Citation tracking
- Rate limiting

## Core Entities

### 1. ChatSession

Represents a complete conversation session between the user and the chatbot.

**Structure**:
```typescript
interface ChatSession {
  sessionId: string;           // UUID v4
  createdAt: number;           // Unix timestamp (ms)
  lastActivityAt: number;      // Unix timestamp (ms)
  languageMode: LanguageMode;  // 'en' | 'ur'
  messageCount: number;        // Current message count (max 200)
  messages: Message[];         // Ordered array of messages
}

type LanguageMode = 'en' | 'ur';
```

**Validation Rules**:
- `sessionId`: Must be valid UUID v4 format
- `createdAt`: Must be <= current time
- `lastActivityAt`: Must be >= createdAt and <= current time
- `messageCount`: Must equal `messages.length`, max 200
- `messages`: Array length must not exceed 200

**State Transitions**:
```
[No Session] --create--> [Active]
[Active] --24h inactivity--> [Expired]
[Active] --user clear--> [Cleared]
[Expired] --load attempt--> [No Session]
```

**Storage**:
- Persisted in LocalStorage under key `chatbot_session`
- Serialized as JSON
- Estimated size: ~100KB for 200 messages
- TTL: 24 hours from `lastActivityAt`

**Lifecycle**:
1. Created when user first opens chat panel
2. Updated on every message send/receive
3. Loaded from storage on page load (if not expired)
4. Cleared on user action or 24h expiry

---

### 2. Message

Represents a single message in the conversation (user or bot).

**Structure**:
```typescript
interface Message {
  id: string;                  // UUID v4
  sender: MessageSender;       // 'user' | 'bot'
  content: string;             // Message text
  timestamp: number;           // Unix timestamp (ms)
  citations: Citation[];       // Array of citations (bot messages only)
  context: SelectedContext | null;  // Text selection context (optional)
  isStreaming: boolean;        // True while bot message is streaming
  status: MessageStatus;       // 'pending' | 'complete' | 'error'
}

type MessageSender = 'user' | 'bot';
type MessageStatus = 'pending' | 'complete' | 'error';
```

**Validation Rules**:
- `id`: Must be valid UUID v4 format
- `sender`: Must be 'user' or 'bot'
- `content`: Max 5000 characters, min 1 character
- `timestamp`: Must be <= current time
- `citations`: Empty array for user messages, may contain items for bot messages
- `context`: Only present on first user message after text selection
- `isStreaming`: Only true for bot messages, false for user messages
- `status`: 'pending' during send, 'complete' when done, 'error' on failure

**State Transitions**:
```
User Message:
[Created] --send--> [Pending] --success--> [Complete]
                              --failure--> [Error]

Bot Message:
[Created] --stream start--> [Streaming] --stream end--> [Complete]
                                       --stream error--> [Error]
```

**Display Rules**:
- User messages: Right-aligned, distinct background color
- Bot messages: Left-aligned, different background color
- Streaming messages: Show cursor/animation at end
- Error messages: Red border/icon, retry button
- Timestamps: Show on hover or always visible (configurable)

---

### 3. Citation

Represents a reference to a book section or external resource within a bot message.

**Structure**:
```typescript
interface Citation {
  id: string;                  // UUID v4
  displayText: string;         // Text to display as link
  targetUrl: string;           // URL to navigate to
  type: CitationType;          // 'internal' | 'external'
  position: number;            // Character position in message content
}

type CitationType = 'internal' | 'external';
```

**Validation Rules**:
- `id`: Must be valid UUID v4 format
- `displayText`: Max 200 characters, min 1 character
- `targetUrl`: Must be valid URL format
- `type`: 'internal' for book sections, 'external' for external links
- `position`: Must be >= 0 and < message content length

**Parsing**:
Citations are parsed from bot message content using patterns:
- Markdown links: `[text](url)`
- HTML links: `<a href="url">text</a>`
- Custom format: `{{cite:url|text}}`

**Navigation**:
- Internal citations: Navigate within Docusaurus site (no page reload)
- External citations: Open in new tab with `rel="noopener noreferrer"`

---

### 4. SelectedContext

Represents text selected by the user from the book page.

**Structure**:
```typescript
interface SelectedContext {
  text: string;                // Selected text content
  sourceUrl: string;           // URL of page where text was selected
  selectionTimestamp: number;  // Unix timestamp (ms)
  wordCount: number;           // Number of words in selection
}
```

**Validation Rules**:
- `text`: Min 10 words, max 5000 characters
- `sourceUrl`: Must be valid URL format
- `selectionTimestamp`: Must be <= current time
- `wordCount`: Must be >= 10 (trigger threshold)

**Word Counting**:
```typescript
function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}
```

**Lifecycle**:
1. Created when user selects text (>10 words)
2. Attached to next user message
3. Displayed as quoted block in chat panel
4. Sent to backend with message for context-aware response

---

### 5. UserPreferences

Represents user settings for the chatbot.

**Structure**:
```typescript
interface UserPreferences {
  languageMode: LanguageMode;      // 'en' | 'ur'
  sessionPersistence: boolean;     // Enable/disable session storage
  showTimestamps: boolean;         // Show message timestamps
  enableSafetyWarnings: boolean;   // Show safety warnings
}
```

**Validation Rules**:
- `languageMode`: Must be 'en' or 'ur'
- All boolean fields: Must be true or false

**Storage**:
- Persisted in LocalStorage under key `chatbot_preferences`
- Separate from session data (doesn't expire)
- Defaults:
  - `languageMode`: 'en'
  - `sessionPersistence`: true
  - `showTimestamps`: false
  - `enableSafetyWarnings`: true

---

### 6. SafetyWarning

Represents a safety warning displayed for robotics-related queries.

**Structure**:
```typescript
interface SafetyWarning {
  id: string;                  // UUID v4
  type: WarningType;           // 'safety' | 'caution'
  message: string;             // Warning message text
  bookReferences: BookReference[];  // Links to safety chapters
  acknowledged: boolean;       // User has acknowledged warning
  timestamp: number;           // Unix timestamp (ms)
}

type WarningType = 'safety' | 'caution';

interface BookReference {
  title: string;               // Chapter/section title
  url: string;                 // URL to book section
}
```

**Validation Rules**:
- `id`: Must be valid UUID v4 format
- `type`: Must be 'safety' or 'caution'
- `message`: Max 500 characters
- `bookReferences`: At least 1 reference for safety warnings
- `acknowledged`: False until user clicks "I Understand"
- `timestamp`: Must be <= current time

**Display Rules**:
- Shown as prominent banner/modal within chat
- Yellow/orange background (attention-grabbing but not alarming)
- Warning icon (triangle with exclamation)
- "I Understand" button required to proceed
- Book references displayed as clickable links

---

### 7. RateLimitState

Represents the current rate limiting state for message sending.

**Structure**:
```typescript
interface RateLimitState {
  timestamps: number[];        // Array of message send timestamps
  limit: number;               // Max messages per window (20)
  windowMs: number;            // Time window in ms (60000)
  canSend: boolean;            // Whether user can send now
  cooldownSeconds: number;     // Seconds until next message allowed
}
```

**Validation Rules**:
- `timestamps`: Max 20 entries, all must be within last 60 seconds
- `limit`: Fixed at 20
- `windowMs`: Fixed at 60000 (1 minute)
- `canSend`: True if timestamps.length < limit
- `cooldownSeconds`: 0 if canSend, otherwise time until oldest timestamp expires

**Algorithm** (Sliding Window):
```typescript
function canSendMessage(state: RateLimitState): boolean {
  const now = Date.now();

  // Remove timestamps outside window
  state.timestamps = state.timestamps.filter(
    ts => now - ts < state.windowMs
  );

  return state.timestamps.length < state.limit;
}

function recordMessageSend(state: RateLimitState): void {
  state.timestamps.push(Date.now());
}

function getCooldownSeconds(state: RateLimitState): number {
  if (state.timestamps.length < state.limit) return 0;

  const oldestTimestamp = state.timestamps[0];
  const timeUntilExpiry = (oldestTimestamp + state.windowMs) - Date.now();
  return Math.ceil(timeUntilExpiry / 1000);
}
```

---

## State Management

### React State Structure

```typescript
interface ChatbotState {
  // Session
  session: ChatSession | null;

  // UI State
  isPanelOpen: boolean;
  isStreaming: boolean;

  // Current interaction
  inputValue: string;
  selectedContext: SelectedContext | null;

  // Rate limiting
  rateLimitState: RateLimitState;

  // Preferences
  preferences: UserPreferences;

  // Active warning
  activeWarning: SafetyWarning | null;
}
```

### State Updates

**Message Send Flow**:
1. User types message → Update `inputValue`
2. User clicks send → Check `rateLimitState.canSend`
3. If allowed → Create user `Message` (status: 'pending')
4. Add to `session.messages`
5. Record send in `rateLimitState`
6. Clear `inputValue`
7. Send to backend → Update message status to 'complete' or 'error'

**Streaming Response Flow**:
1. Backend starts streaming → Create bot `Message` (isStreaming: true)
2. Add to `session.messages`
3. For each chunk → Append to message `content`
4. On complete → Set `isStreaming: false`, status: 'complete'
5. Parse citations → Add to message `citations` array

**Session Persistence Flow**:
1. On every state change → Update `session.lastActivityAt`
2. Debounce (1s) → Save to LocalStorage
3. On page load → Load from LocalStorage
4. Check TTL → If expired, clear and start new session

---

## Relationships

```
ChatSession (1) --has--> (0..200) Message
Message (1) --has--> (0..n) Citation
Message (1) --has--> (0..1) SelectedContext
Message (1) --has--> (0..1) SafetyWarning
ChatSession (1) --has--> (1) UserPreferences
ChatSession (1) --has--> (1) RateLimitState
```

---

## Storage Schema

### LocalStorage Keys

```typescript
const STORAGE_KEYS = {
  SESSION: 'chatbot_session',
  PREFERENCES: 'chatbot_preferences',
} as const;
```

### Serialization Format

**ChatSession** (stored as JSON):
```json
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "createdAt": 1705593600000,
  "lastActivityAt": 1705597200000,
  "languageMode": "en",
  "messageCount": 5,
  "messages": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "sender": "user",
      "content": "What is inverse kinematics?",
      "timestamp": 1705593600000,
      "citations": [],
      "context": null,
      "isStreaming": false,
      "status": "complete"
    },
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "sender": "bot",
      "content": "Inverse kinematics is...",
      "timestamp": 1705593602000,
      "citations": [
        {
          "id": "880e8400-e29b-41d4-a716-446655440003",
          "displayText": "Chapter 3: Kinematics",
          "targetUrl": "/book/chapter-3",
          "type": "internal",
          "position": 45
        }
      ],
      "context": null,
      "isStreaming": false,
      "status": "complete"
    }
  ]
}
```

---

## Performance Considerations

**Memory Usage**:
- Average message: ~500 bytes
- 200 messages: ~100KB
- Session metadata: ~1KB
- Total: ~101KB (well under 5MB LocalStorage limit)

**Serialization Performance**:
- JSON.stringify: ~1ms for 200 messages
- JSON.parse: ~1ms for 200 messages
- Acceptable for synchronous operations

**State Update Frequency**:
- Message send: ~1 per 3 seconds (rate limited)
- Streaming chunks: ~20-50 per second
- Session save: Debounced to 1 per second
- Total: Manageable with React state updates

---

## Migration Strategy

**Version 1.0** (Initial):
- All entities as defined above
- No migration needed

**Future Versions**:
If schema changes are needed:
1. Add version field to stored data
2. Implement migration functions
3. Run migrations on load
4. Fallback: Clear old data if migration fails

```typescript
interface StoredData {
  version: string;  // e.g., "1.0.0"
  data: ChatSession;
}

function migrateSession(stored: StoredData): ChatSession {
  if (stored.version === "1.0.0") {
    return stored.data;
  }
  // Future migrations here
  throw new Error(`Unsupported version: ${stored.version}`);
}
```

---

## Summary

The data model is designed for:
- **Simplicity**: Flat structure, minimal nesting
- **Performance**: Small payload, fast serialization
- **Extensibility**: Easy to add fields without breaking changes
- **Type Safety**: Full TypeScript definitions
- **Testability**: Clear validation rules and state transitions

All entities are frontend-only (no database). Backend API provides responses, but frontend owns the session state.
