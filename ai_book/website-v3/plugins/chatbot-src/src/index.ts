/**
 * Main entry point for the chatbot library
 *
 * Exports all public components, hooks, types, and utilities.
 */

// Main component
export { Chatbot } from './components/Chatbot';
export type { ChatbotProps } from './components/Chatbot';

// Components
export { ChatbotIcon } from './components/ChatbotIcon/ChatbotIcon';
export type { ChatbotIconProps } from './components/ChatbotIcon/ChatbotIcon';

export { ChatPanel } from './components/ChatPanel/ChatPanel';
export type { ChatPanelProps } from './components/ChatPanel/ChatPanel';

export { MessageList } from './components/ChatPanel/MessageList';
export type { MessageListProps } from './components/ChatPanel/MessageList';

export { MessageInput } from './components/ChatPanel/MessageInput';
export type { MessageInputProps } from './components/ChatPanel/MessageInput';

export { UserMessage } from './components/Message/UserMessage';
export type { UserMessageProps } from './components/Message/UserMessage';

export { BotMessage } from './components/Message/BotMessage';
export type { BotMessageProps } from './components/Message/BotMessage';

export { CitationLink } from './components/Message/CitationLink';
export type { CitationLinkProps } from './components/Message/CitationLink';

// Hooks
export { useChatSession } from './hooks/useChatSession';
export type { UseChatSessionReturn } from './hooks/useChatSession';

export { useStreamingResponse } from './hooks/useStreamingResponse';
export type { UseStreamingResponseReturn } from './hooks/useStreamingResponse';

export { useRateLimiter } from './hooks/useRateLimiter';
export type { UseRateLimiterReturn } from './hooks/useRateLimiter';

// Services
export { getChatService, resetChatService } from './services/chatService';
export { getStreamingService, resetStreamingService } from './services/streamingService';
export { getSessionStorage, resetSessionStorage } from './services/sessionStorage';
export { getRateLimiter, resetRateLimiter } from './services/rateLimiter';
export { checkHealth, isBackendAvailable, waitForBackend } from './services/healthCheck';
export { parseError, handleError, shouldRetry } from './services/errorHandler';

// Utilities
export { generateUUID, generateSessionId, generateMessageId } from './utils/uuidGenerator';
export { loadConfig, getConfig, getApiUrl, isFeatureEnabled } from './config/envConfig';
export {
  isBrowser,
  isServer,
  clientOnly,
  isLocalStorageAvailable
} from './utils/clientOnly';
export {
  parseCitationMarkers,
  splitTextWithCitations,
  extractPlainText,
} from './utils/citationParser';
export { parseChunk, parseChunks } from './services/chunkParser';
export { validateCitation, validateCitationUrl } from './validators/citationValidator';

// Types
export type {
  // Core types
  LanguageMode,
  MessageSender,
  MessageStatus,
  CitationType,
  WarningType,
  ChatSession,
  Message,
  Citation,
  SelectedContext,
  UserPreferences,
  SafetyWarning,
  BookReference,
  RateLimitState,

  // API types
  SendMessageRequest,
  StreamChunk,
  TokenChunk,
  CitationChunk,
  WarningChunk,
  CompleteChunk,
  ErrorChunk,
  SessionValidationResponse,

  // Config types
  ChatbotPluginConfig,
  ChatbotCustomStyles,

  // Error types
  ErrorCode,
  ChatbotError,

  // Utility types
  Result,
  AsyncResult,
  ValidationResult,
} from './types';

// Constants
export {
  VALIDATION_CONSTANTS,
  DEFAULTS,
  API_ENDPOINTS,
  UI_CONSTANTS,
  A11Y_LABELS,
  ERROR_MESSAGES,
  KEYBOARD_SHORTCUTS,
  STORAGE_KEYS,
} from './utils/constants';
