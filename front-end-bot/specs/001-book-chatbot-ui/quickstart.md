# Quickstart Guide: Embedded Book Chatbot UI

**Feature**: 001-book-chatbot-ui
**Date**: 2026-01-18
**Purpose**: Get started with the embedded book chatbot in your Docusaurus site

## Overview

This guide will help you integrate the embedded book chatbot UI into your Docusaurus website. The chatbot provides context-aware help to readers with features like text selection auto-open, streaming responses, citations, and Urdu translation support.

## Prerequisites

- Node.js 16+ and npm/yarn
- Docusaurus 2.x or 3.x site
- Backend API endpoint (FastAPI + RAG + OpenAI Agent SDK)

## Installation

### Step 1: Install the Package

```bash
npm install docusaurus-plugin-chatbot
# or
yarn add docusaurus-plugin-chatbot
```

### Step 2: Configure Docusaurus

Add the plugin to your `docusaurus.config.js`:

```javascript
// docusaurus.config.js
module.exports = {
  // ... other config
  plugins: [
    [
      'docusaurus-plugin-chatbot',
      {
        // Required: Your backend API base URL
        apiBaseUrl: 'https://api.yoursite.com',

        // Optional: Enable Urdu translation (default: true)
        enableUrdu: true,

        // Optional: Show safety warnings (default: true)
        enableSafetyWarnings: true,

        // Optional: Custom styling
        customStyles: {
          primaryColor: '#0066cc',
          iconPosition: 'bottom-right',
          panelWidth: '35%',
        },

        // Optional: Custom messages
        welcomeMessage: 'Hi! I can help you understand robotics concepts.',
        placeholder: 'Ask me anything about robotics...',
      }
    ]
  ],
};
```

### Step 3: Restart Development Server

```bash
npm run start
# or
yarn start
```

The chatbot icon should now appear in the bottom-right corner of your site!

## Basic Usage

### Opening the Chat

Users can open the chat in three ways:
1. **Click the floating icon** in the bottom-right corner
2. **Select text** (>10 words) from the book - chat opens automatically
3. **Keyboard shortcut**: `Alt+C` (Windows/Linux) or `Cmd+K` (Mac)

### Sending Messages

1. Type your question in the input field
2. Press `Enter` or click the send button
3. Watch the response stream in real-time
4. Click citations to navigate to referenced book sections

### Language Toggle

1. Click the language toggle in the chat header
2. Switch between English and Urdu
3. Technical terms remain in English for accuracy

### Clearing History

1. Click "New Conversation" button in the chat header
2. Conversation history is cleared
3. Start fresh with a new session

## Configuration Options

### API Base URL (Required)

```javascript
{
  apiBaseUrl: 'https://api.yoursite.com'
}
```

The base URL for your backend API. All API requests will be made to this URL.

### Enable Urdu (Optional)

```javascript
{
  enableUrdu: true  // default: true
}
```

Show/hide the Urdu translation toggle in the chat interface.

### Enable Safety Warnings (Optional)

```javascript
{
  enableSafetyWarnings: true  // default: true
}
```

Show/hide safety warnings for robotics-related queries.

### Custom Styles (Optional)

```javascript
{
  customStyles: {
    primaryColor: '#0066cc',        // Primary theme color
    iconPosition: 'bottom-right',   // 'bottom-right' | 'bottom-left'
    panelWidth: '35%',              // Desktop panel width
  }
}
```

Customize the appearance of the chatbot to match your site's theme.

### Custom Messages (Optional)

```javascript
{
  welcomeMessage: 'Hi! How can I help you?',
  placeholder: 'Type your message...',
}
```

Customize the welcome message and input placeholder text.

## Advanced Usage

### Listening to Events

The chatbot emits custom events that you can listen to:

```javascript
// Chat panel opened
window.addEventListener('chatbot:open', () => {
  console.log('Chat opened');
  // Track analytics, etc.
});

// Chat panel closed
window.addEventListener('chatbot:close', () => {
  console.log('Chat closed');
});

// User sent a message
window.addEventListener('chatbot:message', (event) => {
  console.log('Message:', event.detail.message);
  console.log('Has context:', event.detail.hasContext);
});

// Bot response received
window.addEventListener('chatbot:response', (event) => {
  console.log('Response:', event.detail.content);
  console.log('Citations:', event.detail.citationCount);
  console.log('Has warning:', event.detail.hasWarning);
});
```

### Programmatic Control

```javascript
// Open chat programmatically
window.dispatchEvent(new CustomEvent('chatbot:open'));

// Close chat programmatically
window.dispatchEvent(new CustomEvent('chatbot:close'));
```

### Custom Styling with CSS

Override default styles using CSS:

```css
/* Custom icon color */
.chatbot-icon {
  background-color: #ff6600 !important;
}

/* Custom panel width */
.chatbot-panel {
  width: 40% !important;
}

/* Custom message colors */
.chatbot-message-user {
  background-color: #e3f2fd !important;
}

.chatbot-message-bot {
  background-color: #f5f5f5 !important;
}
```

## Backend API Requirements

Your backend API must implement the following endpoints:

### POST /api/chat/message

Streaming endpoint for sending messages and receiving responses.

**Request**:
```json
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "What is inverse kinematics?",
  "context": {
    "selectedText": "...",
    "sourceUrl": "/book/chapter-3"
  },
  "languageMode": "en"
}
```

**Response**: Streaming (text/event-stream)
```
data: {"type":"token","content":"Inverse kinematics is "}
data: {"type":"citation","content":"Chapter 3","metadata":{"targetUrl":"/book/chapter-3","citationType":"internal"}}
data: {"type":"complete","content":"","metadata":{"totalTokens":45}}
```

See [API Contract](./contracts/api-contract.md) for full details.

## Troubleshooting

### Chatbot Icon Not Appearing

**Problem**: The floating icon doesn't show up after installation.

**Solutions**:
1. Check that the plugin is correctly added to `docusaurus.config.js`
2. Restart the development server
3. Clear browser cache and reload
4. Check browser console for errors

### API Connection Errors

**Problem**: "Unable to connect" error when sending messages.

**Solutions**:
1. Verify `apiBaseUrl` is correct in config
2. Check that backend API is running
3. Verify CORS headers are set correctly on backend
4. Check network tab in browser DevTools for failed requests

### Text Selection Not Working

**Problem**: Chat doesn't open when selecting text.

**Solutions**:
1. Ensure you're selecting more than 10 words
2. Check that text selection is on a book page (not homepage, etc.)
3. Try selecting text with mouse (not keyboard)
4. Check browser console for JavaScript errors

### Session Not Persisting

**Problem**: Conversation history is lost on page reload.

**Solutions**:
1. Check that browser LocalStorage is enabled
2. Verify you're not in private/incognito mode
3. Check that storage quota isn't exceeded
4. Ensure session hasn't expired (24 hours)

### Streaming Responses Not Working

**Problem**: Responses appear all at once instead of streaming.

**Solutions**:
1. Verify backend is sending proper streaming format
2. Check that browser supports Fetch Streams API
3. Test with a different browser
4. Check network tab for streaming response format

### Mobile Layout Issues

**Problem**: Chat panel doesn't display correctly on mobile.

**Solutions**:
1. Test on actual mobile device (not just browser DevTools)
2. Check viewport meta tag in HTML
3. Verify CSS media queries are working
4. Test with different mobile browsers

## Performance Optimization

### Lazy Loading

The chatbot is automatically lazy-loaded to minimize impact on initial page load:

```javascript
// Automatically handled by the plugin
const ChatPanel = React.lazy(() => import('./ChatPanel'));
```

### Bundle Size

The chatbot bundle is optimized for size:
- Initial load: ~50KB gzipped
- Full bundle: ~150KB gzipped
- Loaded only when user opens chat

### Caching

Session data is cached in LocalStorage:
- Reduces API calls on page navigation
- Improves perceived performance
- Expires after 24 hours

## Accessibility

The chatbot is fully accessible and meets WCAG 2.1 Level AA standards:

### Keyboard Navigation

- `Alt+C` / `Cmd+K`: Open chat
- `Tab`: Navigate through elements
- `Enter`: Send message
- `Escape`: Close chat
- Arrow keys: Scroll message history

### Screen Reader Support

- All interactive elements have ARIA labels
- New messages are announced automatically
- Loading states are announced
- Error messages are announced immediately

### Visual Accessibility

- High contrast text (4.5:1 ratio)
- Visible focus indicators
- Supports browser zoom up to 200%
- Respects prefers-reduced-motion

## Security Considerations

### Data Privacy

- All conversation data is stored locally (LocalStorage)
- No data is sent to third parties
- Sessions expire after 24 hours
- Users can clear history at any time

### Input Validation

- Message length limited to 5000 characters
- Rate limiting: 20 messages per minute
- XSS protection via React's built-in sanitization
- External links open with `rel="noopener noreferrer"`

### CORS

Ensure your backend API has proper CORS headers:

```
Access-Control-Allow-Origin: https://yoursite.com
Access-Control-Allow-Methods: GET, POST
Access-Control-Allow-Headers: Content-Type
```

## Examples

### Minimal Configuration

```javascript
// docusaurus.config.js
module.exports = {
  plugins: [
    [
      'docusaurus-plugin-chatbot',
      {
        apiBaseUrl: 'https://api.yoursite.com',
      }
    ]
  ],
};
```

### Full Configuration

```javascript
// docusaurus.config.js
module.exports = {
  plugins: [
    [
      'docusaurus-plugin-chatbot',
      {
        apiBaseUrl: 'https://api.yoursite.com',
        enableUrdu: true,
        enableSafetyWarnings: true,
        customStyles: {
          primaryColor: '#0066cc',
          iconPosition: 'bottom-right',
          panelWidth: '40%',
        },
        welcomeMessage: 'Welcome! I\'m here to help you learn robotics.',
        placeholder: 'Ask me anything about robotics...',
      }
    ]
  ],
};
```

### Custom Event Tracking

```javascript
// src/theme/Root.js
import React, { useEffect } from 'react';

export default function Root({ children }) {
  useEffect(() => {
    // Track chat opens
    window.addEventListener('chatbot:open', () => {
      if (window.gtag) {
        window.gtag('event', 'chatbot_open');
      }
    });

    // Track messages sent
    window.addEventListener('chatbot:message', (event) => {
      if (window.gtag) {
        window.gtag('event', 'chatbot_message', {
          has_context: event.detail.hasContext,
        });
      }
    });
  }, []);

  return <>{children}</>;
}
```

## Next Steps

1. **Customize the appearance** to match your site's theme
2. **Test on mobile devices** to ensure responsive behavior
3. **Monitor usage** with custom event tracking
4. **Gather feedback** from users to improve the experience
5. **Optimize backend** for faster response times

## Support

For issues, questions, or feature requests:
- GitHub Issues: [link to repo]
- Documentation: [link to docs]
- Email: support@yoursite.com

## Version History

- **v1.0.0** (2026-01-18): Initial release
  - Core chat interface
  - Text selection integration
  - Streaming responses
  - Citations
  - Urdu translation
  - Session memory
  - Safety warnings
  - Mobile support
  - Accessibility (WCAG 2.1 AA)

## License

MIT License - See LICENSE file for details
