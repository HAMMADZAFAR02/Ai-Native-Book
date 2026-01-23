# Research: Embedded Book Chatbot UI

**Feature**: 001-book-chatbot-ui
**Date**: 2026-01-18
**Purpose**: Resolve technical unknowns identified in implementation plan

## 1. ChatKit Integration with Docusaurus

### Decision
Use ChatKit as a UI component library but wrap it in custom React components for Docusaurus integration. Implement as a Docusaurus theme component with swizzling support.

### Rationale
- ChatKit provides pre-built chat UI components (message bubbles, input fields, typing indicators)
- Docusaurus theme swizzling allows customization without forking
- Custom wrapper provides control over styling and behavior
- Lazy loading via React.lazy() keeps initial bundle small

### Alternatives Considered
1. **Build custom chat UI from scratch**
   - Rejected: Reinventing the wheel, longer development time
   - Would need to implement message rendering, scrolling, animations manually

2. **Use iframe embedding**
   - Rejected: Poor performance, styling conflicts, accessibility issues
   - Cannot access parent page for text selection

3. **Direct ChatKit integration without wrapper**
   - Rejected: Tight coupling, harder to customize, theme conflicts

### Implementation Notes
- Create `docusaurus-plugin/theme/ChatbotWrapper.tsx` as entry point
- Use CSS modules to scope styles and prevent conflicts
- Implement code splitting: `const ChatPanel = React.lazy(() => import('./ChatPanel'))`
- Target bundle size: <50KB gzipped for initial load
- Use Docusaurus `useDocusaurusContext()` hook for configuration
- Test with Docusaurus 2.x and 3.x for compatibility

## 2. Streaming Response Implementation

### Decision
Use Fetch Streams API with ReadableStream for streaming responses. Implement with polyfill for older browsers.

### Rationale
- Fetch Streams API is standard, well-supported in modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
- More lightweight than WebSockets (no persistent connection overhead)
- Better for unidirectional data flow (server → client)
- Easier error handling and reconnection logic
- Works with standard HTTP/HTTPS (no special server configuration)

### Alternatives Considered
1. **Server-Sent Events (SSE)**
   - Rejected: Limited browser support for custom headers
   - Cannot send POST data in SSE connection
   - Would require separate POST + SSE connection

2. **WebSockets**
   - Rejected: Overkill for unidirectional streaming
   - Requires WebSocket server infrastructure
   - More complex connection management

3. **Long polling**
   - Rejected: High latency, inefficient, poor UX for streaming

### Implementation Notes
```typescript
// Streaming service implementation
async function* streamResponse(url: string, body: any) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    yield chunk;
  }
}
```

- Implement exponential backoff for reconnection (1s, 2s, 4s, 8s max)
- Handle network errors gracefully with partial response display
- Add timeout (30s) for stream inactivity
- Use AbortController for cancellation support
- Polyfill: `web-streams-polyfill` for Safari 13 and below

## 3. Text Selection Detection Across Browsers

### Decision
Use `document.addEventListener('selectionchange')` with debouncing (300ms) and word counting via regex split.

### Rationale
- `selectionchange` event is well-supported across all target browsers
- Debouncing prevents excessive triggers during selection
- Regex word counting is fast and works for English/Urdu
- Mobile touch selection works with same API

### Alternatives Considered
1. **mouseup event listener**
   - Rejected: Doesn't work for keyboard selection (Shift+Arrow)
   - Misses touch selection on mobile

2. **MutationObserver on selection**
   - Rejected: Overkill, performance overhead
   - Not designed for selection tracking

3. **Polling getSelection()**
   - Rejected: Inefficient, battery drain on mobile
   - Adds unnecessary CPU load

### Implementation Notes
```typescript
// Text selection handler
function useTextSelection(minWords: number = 10) {
  const [selectedText, setSelectedText] = useState('');

  useEffect(() => {
    const handleSelection = debounce(() => {
      const selection = window.getSelection();
      const text = selection?.toString().trim() || '';

      if (text) {
        const wordCount = text.split(/\s+/).length;
        if (wordCount >= minWords) {
          setSelectedText(text);
        }
      }
    }, 300);

    document.addEventListener('selectionchange', handleSelection);
    return () => document.removeEventListener('selectionchange', handleSelection);
  }, [minWords]);

  return selectedText;
}
```

- Word counting: `text.split(/\s+/).length` (handles multiple spaces, newlines)
- For Urdu: Same regex works (spaces separate words in Urdu)
- Mobile: Test on iOS Safari (selection behavior differs)
- Performance: Debounce prevents excessive re-renders
- Edge case: Handle selection across multiple DOM nodes

## 4. LocalStorage Session Management with TTL

### Decision
Use LocalStorage with JSON serialization, timestamp-based TTL, and LRU (Least Recently Used) eviction for 200 message limit.

### Rationale
- LocalStorage is synchronous, simple API, 5-10MB available
- JSON serialization is fast and human-readable for debugging
- Timestamp-based TTL is simple and reliable
- LRU eviction ensures most recent messages are kept

### Alternatives Considered
1. **IndexedDB**
   - Rejected: Async API adds complexity
   - Overkill for simple key-value storage
   - Larger API surface, more error cases

2. **SessionStorage**
   - Rejected: Clears on tab close (doesn't meet 24h requirement)
   - Cannot persist across browser restarts

3. **Cookies**
   - Rejected: 4KB limit, sent with every request (overhead)
   - Not designed for large data storage

### Implementation Notes
```typescript
interface StoredSession {
  sessionId: string;
  createdAt: number;
  lastActivityAt: number;
  languageMode: 'en' | 'ur';
  messages: Message[]; // Max 200
}

class SessionStorage {
  private readonly KEY = 'chatbot_session';
  private readonly TTL = 24 * 60 * 60 * 1000; // 24 hours
  private readonly MAX_MESSAGES = 200;

  save(session: StoredSession): void {
    session.lastActivityAt = Date.now();

    // Enforce message limit (FIFO)
    if (session.messages.length > this.MAX_MESSAGES) {
      session.messages = session.messages.slice(-this.MAX_MESSAGES);
    }

    try {
      localStorage.setItem(this.KEY, JSON.stringify(session));
    } catch (e) {
      // QuotaExceededError: Clear old messages
      session.messages = session.messages.slice(-100);
      localStorage.setItem(this.KEY, JSON.stringify(session));
    }
  }

  load(): StoredSession | null {
    const data = localStorage.getItem(this.KEY);
    if (!data) return null;

    const session = JSON.parse(data);
    const age = Date.now() - session.lastActivityAt;

    if (age > this.TTL) {
      this.clear();
      return null;
    }

    return session;
  }

  clear(): void {
    localStorage.removeItem(this.KEY);
  }
}
```

- Estimated size: ~500 bytes per message × 200 = 100KB (well under 5MB limit)
- Check TTL on every load (no background timers needed)
- Handle QuotaExceededError by pruning messages
- Compression: Not needed for 100KB payload
- Test: Private browsing mode (storage may be disabled)

## 5. RTL (Right-to-Left) Support for Urdu

### Decision
Use CSS logical properties (`inline-start`, `inline-end`) with `dir="rtl"` attribute on chat panel when Urdu mode is active. Wrap English technical terms in `<span dir="ltr">`.

### Rationale
- CSS logical properties automatically flip layout for RTL
- `dir` attribute triggers browser's BiDi algorithm
- Inline `dir="ltr"` preserves LTR for English terms
- Modern browser support is excellent (Chrome 89+, Firefox 68+, Safari 12+)

### Alternatives Considered
1. **Manual CSS with `[dir="rtl"]` selectors**
   - Rejected: Requires duplicating all directional styles
   - Error-prone, hard to maintain

2. **JavaScript-based layout flipping**
   - Rejected: Performance overhead, layout thrashing
   - Doesn't leverage browser's native BiDi support

3. **Separate RTL stylesheet**
   - Rejected: Code duplication, maintenance burden
   - Logical properties solve this elegantly

### Implementation Notes
```css
/* Use logical properties instead of directional */
.message {
  margin-inline-start: 1rem;  /* Instead of margin-left */
  padding-inline-end: 0.5rem; /* Instead of padding-right */
  border-inline-start: 2px solid; /* Instead of border-left */
}

/* Text alignment */
.user-message {
  text-align: end; /* Automatically right in LTR, left in RTL */
}
```

```tsx
// Component implementation
function ChatPanel({ languageMode }: { languageMode: 'en' | 'ur' }) {
  return (
    <div dir={languageMode === 'ur' ? 'rtl' : 'ltr'} className="chat-panel">
      {/* Content automatically flips */}
    </div>
  );
}

// Preserve LTR for technical terms
function BotMessage({ content }: { content: string }) {
  // Parse and wrap technical terms
  const parsed = content.replace(
    /(inverse kinematics|Jacobian matrix|etc)/gi,
    '<span dir="ltr">$1</span>'
  );
  return <div dangerouslySetInnerHTML={{ __html: parsed }} />;
}
```

- Test with actual Urdu text (not just flipped English)
- Verify ChatKit components support `dir` attribute
- Handle mixed content (Urdu text with English code snippets)
- Test scrollbar position (should be on left in RTL)

## 6. WCAG 2.1 Level AA Compliance for Chat Interface

### Decision
Implement ARIA live regions (`aria-live="polite"`) for streaming messages, comprehensive keyboard navigation, and focus management with visible focus indicators.

### Rationale
- ARIA live regions announce new messages to screen readers
- `polite` setting doesn't interrupt current announcements
- Keyboard navigation is required for Level AA
- Focus indicators must have 3:1 contrast ratio (Level AA requirement)

### Alternatives Considered
1. **aria-live="assertive"**
   - Rejected: Too disruptive, interrupts screen reader
   - Poor UX for streaming messages

2. **Manual focus management only**
   - Rejected: Doesn't announce dynamic content
   - Screen reader users miss new messages

3. **Role="log" instead of live region**
   - Rejected: Less flexible, not all screen readers support well
   - `aria-live` has better compatibility

### Implementation Notes
```tsx
// ARIA live region for messages
function MessageList({ messages }: { messages: Message[] }) {
  return (
    <div
      role="log"
      aria-live="polite"
      aria-atomic="false"
      aria-relevant="additions"
      className="message-list"
    >
      {messages.map(msg => (
        <Message key={msg.id} {...msg} />
      ))}
    </div>
  );
}

// Keyboard navigation
function ChatPanel() {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      closePanel();
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Chat assistant"
      aria-modal="false"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      {/* Content */}
    </div>
  );
}

// Focus indicators
.focusable:focus-visible {
  outline: 2px solid var(--focus-color);
  outline-offset: 2px;
  /* Ensure 3:1 contrast ratio */
}
```

**Keyboard shortcuts**:
- `Alt+C` / `Cmd+K`: Open chat panel
- `Escape`: Close panel
- `Tab`: Navigate through interactive elements
- `Enter`: Send message (in input field)
- `Shift+Tab`: Navigate backwards

**ARIA labels**:
- Floating icon: `aria-label="Open chat assistant"`
- Close button: `aria-label="Close chat"`
- Send button: `aria-label="Send message"`
- Language toggle: `aria-label="Switch to Urdu" / "Switch to English"`

**Testing tools**:
- axe DevTools (automated)
- WAVE browser extension
- NVDA/JAWS screen readers (manual)
- Keyboard-only navigation test

## 7. Mobile Panel Behavior (50-60% Screen Height)

### Decision
Use CSS `height: 55vh` with `position: fixed` and `bottom: 0`. Detect keyboard appearance via `visualViewport` API and adjust panel height dynamically.

### Rationale
- `vh` units are reliable for viewport-relative sizing
- `visualViewport` API detects keyboard appearance (iOS Safari, Chrome)
- Fixed positioning keeps panel above content
- 55vh provides good balance (middle of 50-60% range)

### Alternatives Considered
1. **window.innerHeight calculation**
   - Rejected: Doesn't account for iOS Safari bottom bar
   - Requires manual resize listeners

2. **100vh with max-height: 60%**
   - Rejected: Doesn't work well with keyboard
   - Complex calculation for remaining space

3. **Transform-based sliding**
   - Rejected: Can cause layout thrashing
   - Fixed positioning is more performant

### Implementation Notes
```tsx
function MobileChatPanel() {
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (!window.visualViewport) return;

    const handleResize = () => {
      const viewport = window.visualViewport!;
      const keyboardHeight = window.innerHeight - viewport.height;
      setKeyboardHeight(keyboardHeight);
    };

    window.visualViewport.addEventListener('resize', handleResize);
    return () => window.visualViewport?.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div
      className="mobile-panel"
      style={{
        height: `calc(55vh - ${keyboardHeight}px)`,
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
      }}
    >
      {/* Content */}
    </div>
  );
}
```

**Touch gestures**:
- Swipe down to dismiss: Use `touchstart`, `touchmove`, `touchend` events
- Threshold: 50px swipe distance
- Velocity: >0.3px/ms for quick dismiss

```typescript
function useSwipeToDismiss(onDismiss: () => void) {
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);

  const handleTouchStart = (e: TouchEvent) => {
    setStartY(e.touches[0].clientY);
  };

  const handleTouchMove = (e: TouchEvent) => {
    setCurrentY(e.touches[0].clientY);
  };

  const handleTouchEnd = () => {
    const distance = currentY - startY;
    if (distance > 50) {
      onDismiss();
    }
    setStartY(0);
    setCurrentY(0);
  };

  return { handleTouchStart, handleTouchMove, handleTouchEnd };
}
```

- Test on iOS Safari (bottom bar behavior)
- Test on Android Chrome (keyboard overlay)
- Handle landscape orientation (use max-height)
- Prevent body scroll when panel is open

## 8. Rate Limiting Implementation (20 msg/min)

### Decision
Use sliding window rate limiter with timestamps array stored in component state. Display countdown timer when limit is reached.

### Rationale
- Sliding window is more accurate than fixed window
- Timestamps array is simple and efficient for 20 messages
- Component state persists across renders but not page reloads (acceptable)
- Countdown timer provides clear user feedback

### Alternatives Considered
1. **Fixed window (reset every minute)**
   - Rejected: Can be gamed (send 20 at 0:59, 20 at 1:00)
   - Less fair to users

2. **Token bucket algorithm**
   - Rejected: Overkill for simple rate limit
   - More complex to implement and explain

3. **Backend-only rate limiting**
   - Rejected: Poor UX (user sees error after sending)
   - Frontend should prevent, not just react

### Implementation Notes
```typescript
class RateLimiter {
  private timestamps: number[] = [];
  private readonly limit = 20;
  private readonly window = 60 * 1000; // 60 seconds

  canSend(): boolean {
    this.cleanup();
    return this.timestamps.length < this.limit;
  }

  recordSend(): void {
    this.timestamps.push(Date.now());
  }

  getTimeUntilNextAllowed(): number {
    if (this.canSend()) return 0;

    this.cleanup();
    const oldestTimestamp = this.timestamps[0];
    const timeUntilExpiry = (oldestTimestamp + this.window) - Date.now();
    return Math.max(0, timeUntilExpiry);
  }

  private cleanup(): void {
    const now = Date.now();
    this.timestamps = this.timestamps.filter(
      ts => now - ts < this.window
    );
  }
}

// React hook
function useRateLimiter() {
  const limiterRef = useRef(new RateLimiter());
  const [canSend, setCanSend] = useState(true);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (!canSend) {
      const interval = setInterval(() => {
        const timeLeft = limiterRef.current.getTimeUntilNextAllowed();
        setCooldownSeconds(Math.ceil(timeLeft / 1000));

        if (timeLeft === 0) {
          setCanSend(true);
          clearInterval(interval);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [canSend]);

  const recordSend = () => {
    limiterRef.current.recordSend();
    setCanSend(limiterRef.current.canSend());
  };

  return { canSend, cooldownSeconds, recordSend };
}
```

**UI feedback**:
- Disable send button when limit reached
- Show message: "Rate limit reached. Please wait {cooldownSeconds}s"
- Optional: Progress bar showing time until next message allowed
- Color: Warning yellow/orange (not error red)

**Edge cases**:
- Page reload: Rate limit resets (acceptable, prevents abuse across sessions)
- Multiple tabs: Each tab has independent limit (acceptable, same user)
- Clock changes: Use `Date.now()` (monotonic, not affected by system clock)

## Summary

All 8 technical unknowns have been researched and decisions made. Key technologies selected:

1. **ChatKit + Custom Wrapper**: Balanced approach for UI components
2. **Fetch Streams API**: Modern, lightweight streaming
3. **selectionchange Event**: Reliable cross-browser text selection
4. **LocalStorage + JSON**: Simple, sufficient for 200 messages
5. **CSS Logical Properties**: Elegant RTL support
6. **ARIA Live Regions**: Accessible streaming messages
7. **visualViewport API**: Mobile keyboard handling
8. **Sliding Window**: Fair rate limiting

All decisions prioritize:
- Browser compatibility (Chrome 90+, Firefox 88+, Safari 14+)
- Performance (<2s load, 60fps scroll)
- Accessibility (WCAG 2.1 Level AA)
- User experience (clear feedback, graceful degradation)

Ready to proceed to Phase 1: Data Model and Contracts.
