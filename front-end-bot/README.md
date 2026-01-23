# Embedded Book Chatbot UI

A production-ready Docusaurus plugin that embeds an AI-powered chatbot into documentation websites. Built with React 19, TypeScript 5.6, and streaming API support.

## Features

- ✅ **Real-time Streaming**: Token-by-token streaming responses using Fetch Streams API
- ✅ **Smart Citations**: Clickable inline citations with hover tooltips
- ✅ **Session Persistence**: 24-hour session storage with 200 message limit
- ✅ **Rate Limiting**: Client-side sliding window (20 messages/minute)
- ✅ **Bilingual Support**: English and Urdu with RTL layout
- ✅ **Accessibility**: WCAG 2.1 Level AA compliant
- ✅ **Responsive Design**: Optimized for desktop and mobile
- ✅ **Error Handling**: Comprehensive error recovery and user feedback
- ✅ **SSR-Safe**: Works with Docusaurus server-side rendering

## Installation

### 1. Install Dependencies

```bash
cd front-end-bot
npm install
```

### 2. Build the Plugin

```bash
npm run build
```

### 3. Configure Docusaurus

Add the plugin to your `docusaurus.config.ts`:

```typescript
import type {Config} from '@docusaurus/types';

const config: Config = {
  // ... other config

  plugins: [
    [
      require.resolve('../front-end-bot/docusaurus-plugin'),
      {
        apiBaseUrl: 'http://localhost:8000',
        enableUrdu: true,
        enableSafetyWarnings: true,
        customStyles: {
          primaryColor: '#0066cc',
          iconPosition: 'bottom-right',
          panelWidth: '35%',
        },
        welcomeMessage: 'Hi! How can I help you with the Physical AI & Humanoid Robotics book?',
        placeholder: 'Type your message...',
      },
    ],
  ],
};

export default config;
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiBaseUrl` | `string` | **Required** | Backend API base URL |
| `enableUrdu` | `boolean` | `true` | Enable Urdu language support |
| `enableSafetyWarnings` | `boolean` | `true` | Show safety warnings for critical queries |
| `customStyles.primaryColor` | `string` | `#0066cc` | Primary theme color |
| `customStyles.iconPosition` | `'bottom-right' \| 'bottom-left'` | `'bottom-right'` | Chatbot icon position |
| `customStyles.panelWidth` | `string` | `'35%'` | Chat panel width (desktop) |
| `welcomeMessage` | `string` | Default message | Initial greeting message |
| `placeholder` | `string` | `'Type your message...'` | Input placeholder text |

## Backend API Requirements

The chatbot requires a backend API with the following endpoints:

### Health Check
```http
GET /api/health

Response:
{
  "status": "healthy",
  "version": "1.0.0"
}
```

### Chat Message (Streaming)
```http
POST /api/chat/message
Content-Type: application/json
Accept: text/event-stream

Request:
{
  "sessionId": "session_abc123",
  "message": "What is physical AI?",
  "languageMode": "en"
}

Response (Server-Sent Events):
data: {"type":"token","content":"Physical"}
data: {"type":"token","content":" AI"}
data: {"type":"citation","content":"Introduction","metadata":{"targetUrl":"/docs/intro","citationType":"internal"}}
data: {"type":"complete","content":"","metadata":{"totalTokens":150}}
```

### Chunk Types

| Type | Description | Required Fields |
|------|-------------|-----------------|
| `token` | Text content | `content` |
| `citation` | Citation reference | `content`, `metadata.targetUrl`, `metadata.citationType` |
| `warning` | Safety warning | `content`, `metadata.warningType`, `metadata.bookReferences` |
| `complete` | Stream end | `metadata.totalTokens` |
| `error` | Error message | `content`, `metadata.errorCode` |

## Usage

### Basic Usage

Once configured, the chatbot will automatically appear on all pages:

1. Click the floating chat icon in the bottom-right corner
2. Type your message and press Enter
3. View streaming responses with citations
4. Click citations to navigate to referenced sections

### Keyboard Shortcuts

- `Alt+C` or `Cmd+K`: Open chatbot
- `Enter`: Send message
- `Shift+Enter`: New line
- `Escape`: Close chatbot

### Language Toggle

Click the language button in the header to switch between English and Urdu.

### New Conversation

Click the "+" button in the header to start a fresh conversation.

## Development

### Project Structure

```
front-end-bot/
├── src/
│   ├── components/       # React components
│   ├── hooks/           # Custom React hooks
│   ├── services/        # API and business logic
│   ├── utils/           # Utility functions
│   ├── types/           # TypeScript types
│   └── config/          # Configuration
├── docusaurus-plugin/   # Docusaurus plugin
├── tests/               # Test files
└── package.json
```

### Available Scripts

```bash
# Build the project
npm run build

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run E2E tests
npm run test:e2e

# Lint code
npm run lint

# Format code
npm run format

# Type check
npm run type-check
```

### Running Locally

1. Start the backend API:
```bash
cd chat-bot/chatbot
python -m uvicorn src.main:app --reload
```

2. Start Docusaurus:
```bash
cd ai_book/website-v3
npm start
```

3. Open http://localhost:3000 and test the chatbot

## Testing

### Unit Tests

```bash
npm test
```

Tests are located in `tests/unit/` and cover:
- Chunk parsing and validation
- Citation parsing and validation
- Rate limiting logic
- Session storage
- Error handling

### Integration Tests

```bash
npm test -- tests/integration
```

Integration tests cover:
- Component interactions
- Hook behavior
- Service integration

### E2E Tests

```bash
npm run test:e2e
```

E2E tests use Playwright and cover:
- Complete user flows
- Cross-browser compatibility
- Mobile responsiveness

## Accessibility

The chatbot is WCAG 2.1 Level AA compliant:

- ✅ Keyboard navigation
- ✅ Screen reader support
- ✅ ARIA labels and live regions
- ✅ Focus management
- ✅ 4.5:1 contrast ratio
- ✅ Reduced motion support

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- Initial load: < 2s
- Panel open: < 300ms
- Smooth 60fps scrolling
- Lazy loading for optimal bundle size

## Troubleshooting

### Chatbot doesn't appear

1. Check browser console for errors
2. Verify plugin is configured in `docusaurus.config.ts`
3. Ensure backend API is running and accessible
4. Check `apiBaseUrl` configuration

### Streaming not working

1. Verify backend returns `Content-Type: text/event-stream`
2. Check network tab for streaming response
3. Ensure backend sends newline-delimited JSON chunks
4. Check CORS configuration

### Session not persisting

1. Check if localStorage is available
2. Verify browser allows localStorage
3. Check for storage quota errors in console

### Rate limiting too aggressive

Adjust rate limit constants in `src/utils/constants.ts`:
```typescript
RATE_LIMIT_MAX_MESSAGES: 20,  // Messages per window
RATE_LIMIT_WINDOW_MS: 60000,  // Window size (1 minute)
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT

## Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/your-repo/issues)
- Documentation: See `IMPLEMENTATION_SUMMARY.md`

## Acknowledgments

Built with:
- [React 19](https://react.dev/)
- [TypeScript 5.6](https://www.typescriptlang.org/)
- [Docusaurus 3.9](https://docusaurus.io/)
- [Fetch Streams API](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)
