/**
 * TypeScript Type Definitions for Embedded Book Chatbot UI
 *
 * Feature: 001-book-chatbot-ui
 * Date: 2026-01-18
 *
 * This file contains all TypeScript interfaces and types used throughout
 * the chatbot application, including frontend state, API contracts, and
 * data models.
 */

// ============================================================================
// Core Data Model Types
// ============================================================================

/**
 * Language mode for the chatbot interface
 */
export type LanguageMode = 'en' | 'ur';

/**
 * Message sender type
 */
export type MessageSender = 'user' | 'bot';

/**
 * Message status during lifecycle
 */
export type MessageStatus = 'pending' | 'complete' | 'error';

/**
 * Citation type (internal book link or external reference)
 */
export type CitationType = 'internal' | 'external';

/**
 * Warning type for safety-related queries
 */
export type WarningType = 'safety' | 'caution';

/**
 * Complete chat session with message history
 */
export interface ChatSession {
  sessionId: string;
  createdAt: number;
  lastActivityAt: number;
  languageMode: LanguageMode;
  messageCount: number;
  messages: Message[];
}

/**
 * Single message in the conversation
 */
export interface Message {
  id: string;
  sender: MessageSender;
  content: string;
  timestamp: number;
  citations: Citation[];
  context: SelectedContext | null;
  isStreaming: boolean;
  status: MessageStatus;
}

/**
 * Citation reference within a bot message
 */
export interface Citation {
  id: string;
  displayText: string;
  targetUrl: string;
  type: CitationType;
  position: number;
}

/**
 * Text selected by user from the book page
 */
export interface SelectedContext {
  text: string;
  sourceUrl: string;
  selectionTimestamp: number;
  wordCount: number;
}

/**
 * User preferences for chatbot behavior
 */
export interface UserPreferences {
  languageMode: LanguageMode;
  sessionPersistence: boolean;
  showTimestamps: boolean;
  enableSafetyWarnings: boolean;
}

/**
 * Safety warning for robotics-related queries
 */
export interface SafetyWarning {
  id: string;
  type: WarningType;
  message: string;
  bookReferences: BookReference[];
  acknowledged: boolean;
  timestamp: number;
}

/**
 * Reference to a book section
 */
export interface BookReference {
  title: string;
  url: string;
}

/**
 * Rate limiting state
 */
export interface RateLimitState {
  timestamps: number[];
  limit: number;
  windowMs: number;
  canSend: boolean;
  cooldownSeconds: number;
}

// ============================================================================
// API Contract Types
// ============================================================================

/**
 * Request body for sending a message to the backend
 */
export interface SendMessageRequest {
  sessionId: string;
  message: string;
  context?: {
    selectedText: string;
    sourceUrl: string;
  };
  languageMode: LanguageMode;
}

/**
 * Base type for streaming response chunks
 */
export interface StreamChunkBase {
  type: 'token' | 'citation' | 'warning' | 'complete' | 'error';
  content: string;
}

/**
 * Token chunk (partial response text)
 */
export interface TokenChunk extends StreamChunkBase {
  type: 'token';
  content: string;
}

/**
 * Citation chunk with metadata
 */
export interface CitationChunk extends StreamChunkBase {
  type: 'citation';
  content: string;
  metadata: {
    targetUrl: string;
    citationType: CitationType;
  };
}

/**
 * Warning chunk with safety information
 */
export interface WarningChunk extends StreamChunkBase {
  type: 'warning';
  content: string;
  metadata: {
    warningType: WarningType;
    bookReferences: BookReference[];
  };
}

/**
 * Completion chunk (end of stream)
 */
export interface CompleteChunk extends StreamChunkBase {
  type: 'complete';
  content: '';
  metadata: {
    totalTokens: number;
  };
}

/**
 * Error chunk
 */
export interface ErrorChunk extends StreamChunkBase {
  type: 'error';
  content: string;
  metadata: {
    errorCode: string;
  };
}

/**
 * Union type for all streaming chunk types
 */
export type StreamChunk =
  | TokenChunk
  | CitationChunk
  | WarningChunk
  | CompleteChunk
  | ErrorChunk;

/**
 * Response from session validation endpoint
 */
export interface SessionValidationResponse {
  sessionId: string;
  isValid: boolean;
  expiresAt: number;
  messageCount?: number;
}

// ============================================================================
// Frontend State Types
// ============================================================================

/**
 * Complete chatbot application state
 */
export interface ChatbotState {
  session: ChatSession | null;
  isPanelOpen: boolean;
  isStreaming: boolean;
  inputValue: string;
  selectedContext: SelectedContext | null;
  rateLimitState: RateLimitState;
  preferences: UserPreferences;
  activeWarning: SafetyWarning | null;
}

/**
 * Action types for state reducer
 */
export type ChatbotAction =
  | { type: 'OPEN_PANEL' }
  | { type: 'CLOSE_PANEL' }
  | { type: 'SET_INPUT_VALUE'; payload: string }
  | { type: 'SET_SELECTED_CONTEXT'; payload: SelectedContext | null }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'UPDATE_MESSAGE'; payload: { id: string; updates: Partial<Message> } }
  | { type: 'SET_STREAMING'; payload: boolean }
  | { type: 'SET_LANGUAGE_MODE'; payload: LanguageMode }
  | { type: 'CLEAR_SESSION' }
  | { type: 'LOAD_SESSION'; payload: ChatSession }
  | { type: 'SET_ACTIVE_WARNING'; payload: SafetyWarning | null }
  | { type: 'ACKNOWLEDGE_WARNING'; payload: string }
  | { type: 'UPDATE_RATE_LIMIT'; payload: Partial<RateLimitState> };

// ============================================================================
// Plugin Configuration Types
// ============================================================================

/**
 * Custom styles for chatbot appearance
 */
export interface ChatbotCustomStyles {
  primaryColor?: string;
  iconPosition?: 'bottom-right' | 'bottom-left';
  panelWidth?: string;
}

/**
 * Docusaurus plugin configuration options
 */
export interface ChatbotPluginConfig {
  apiBaseUrl: string;
  enableUrdu?: boolean;
  enableSafetyWarnings?: boolean;
  customStyles?: ChatbotCustomStyles;
  welcomeMessage?: string;
  placeholder?: string;
}

// ============================================================================
// Custom Event Types
// ============================================================================

/**
 * Event detail for chatbot:message event
 */
export interface ChatbotMessageEventDetail {
  message: string;
  hasContext: boolean;
}

/**
 * Event detail for chatbot:response event
 */
export interface ChatbotResponseEventDetail {
  content: string;
  citationCount: number;
  hasWarning: boolean;
}

/**
 * Custom event type for chatbot:message
 */
export type ChatbotMessageEvent = CustomEvent<ChatbotMessageEventDetail>;

/**
 * Custom event type for chatbot:response
 */
export type ChatbotResponseEvent = CustomEvent<ChatbotResponseEventDetail>;

// ============================================================================
// Component Props Types
// ============================================================================

/**
 * Props for ChatbotIcon component
 */
export interface ChatbotIconProps {
  isOpen: boolean;
  onClick: () => void;
  position?: 'bottom-right' | 'bottom-left';
  customColor?: string;
}

/**
 * Props for ChatPanel component
 */
export interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  session: ChatSession | null;
  isStreaming: boolean;
  inputValue: string;
  onInputChange: (value: string) => void;
  onSendMessage: () => void;
  languageMode: LanguageMode;
  onLanguageToggle: () => void;
  canSend: boolean;
  cooldownSeconds: number;
  activeWarning: SafetyWarning | null;
  onAcknowledgeWarning: () => void;
}

/**
 * Props for Message component
 */
export interface MessageProps {
  message: Message;
  showTimestamp: boolean;
  languageMode: LanguageMode;
}

/**
 * Props for CitationLink component
 */
export interface CitationLinkProps {
  citation: Citation;
  onClick: (url: string) => void;
}

/**
 * Props for SafetyWarning component
 */
export interface SafetyWarningProps {
  warning: SafetyWarning;
  onAcknowledge: () => void;
}

/**
 * Props for LanguageToggle component
 */
export interface LanguageToggleProps {
  currentLanguage: LanguageMode;
  onToggle: () => void;
  disabled?: boolean;
}

/**
 * Props for MessageInput component
 */
export interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder: string;
  disabled: boolean;
  languageMode: LanguageMode;
}

// ============================================================================
// Service Types
// ============================================================================

/**
 * Chat service interface for backend communication
 */
export interface IChatService {
  sendMessage(request: SendMessageRequest): AsyncGenerator<StreamChunk, void, unknown>;
  validateSession(sessionId: string): Promise<SessionValidationResponse>;
}

/**
 * Session storage service interface
 */
export interface ISessionStorage {
  save(session: ChatSession): void;
  load(): ChatSession | null;
  clear(): void;
}

/**
 * Rate limiter service interface
 */
export interface IRateLimiter {
  canSend(): boolean;
  recordSend(): void;
  getTimeUntilNextAllowed(): number;
  getCooldownSeconds(): number;
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Result type for operations that can fail
 */
export type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

/**
 * Async result type
 */
export type AsyncResult<T, E = Error> = Promise<Result<T, E>>;

/**
 * Storage keys enum
 */
export enum StorageKey {
  SESSION = 'chatbot_session',
  PREFERENCES = 'chatbot_preferences',
}

/**
 * Error codes for chatbot errors
 */
export enum ErrorCode {
  NETWORK_ERROR = 'NETWORK_ERROR',
  STREAM_INTERRUPTED = 'STREAM_INTERRUPTED',
  MALFORMED_RESPONSE = 'MALFORMED_RESPONSE',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  SESSION_EXPIRED = 'SESSION_EXPIRED',
  STORAGE_QUOTA_EXCEEDED = 'STORAGE_QUOTA_EXCEEDED',
  INVALID_INPUT = 'INVALID_INPUT',
}

/**
 * Chatbot error class
 */
export class ChatbotError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ChatbotError';
  }
}

// ============================================================================
// Validation Types
// ============================================================================

/**
 * Validation result
 */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validator function type
 */
export type Validator<T> = (value: T) => ValidationResult;

// ============================================================================
// Hook Return Types
// ============================================================================

/**
 * Return type for useChatSession hook
 */
export interface UseChatSessionReturn {
  session: ChatSession | null;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  clearSession: () => void;
  loadSession: () => void;
}

/**
 * Return type for useTextSelection hook
 */
export interface UseTextSelectionReturn {
  selectedContext: SelectedContext | null;
  clearSelection: () => void;
}

/**
 * Return type for useStreamingResponse hook
 */
export interface UseStreamingResponseReturn {
  isStreaming: boolean;
  streamMessage: (request: SendMessageRequest) => Promise<void>;
  cancelStream: () => void;
}

/**
 * Return type for useRateLimiter hook
 */
export interface UseRateLimiterReturn {
  canSend: boolean;
  cooldownSeconds: number;
  recordSend: () => void;
}

// ============================================================================
// Type Guards
// ============================================================================

/**
 * Type guard for StreamChunk types
 */
export function isTokenChunk(chunk: StreamChunk): chunk is TokenChunk {
  return chunk.type === 'token';
}

export function isCitationChunk(chunk: StreamChunk): chunk is CitationChunk {
  return chunk.type === 'citation';
}

export function isWarningChunk(chunk: StreamChunk): chunk is WarningChunk {
  return chunk.type === 'warning';
}

export function isCompleteChunk(chunk: StreamChunk): chunk is CompleteChunk {
  return chunk.type === 'complete';
}

export function isErrorChunk(chunk: StreamChunk): chunk is ErrorChunk {
  return chunk.type === 'error';
}

/**
 * Type guard for ChatbotError
 */
export function isChatbotError(error: unknown): error is ChatbotError {
  return error instanceof ChatbotError;
}

// ============================================================================
// Constants
// ============================================================================

/**
 * Validation constants
 */
export const VALIDATION_CONSTANTS = {
  MAX_MESSAGE_LENGTH: 5000,
  MAX_CONTEXT_LENGTH: 5000,
  MIN_WORD_COUNT: 10,
  MAX_WORD_COUNT: 5000,
  MAX_MESSAGES: 200,
  SESSION_TTL_MS: 24 * 60 * 60 * 1000, // 24 hours
  RATE_LIMIT_WINDOW_MS: 60 * 1000, // 1 minute
  RATE_LIMIT_MAX_MESSAGES: 20,
  STREAM_TIMEOUT_MS: 30 * 1000, // 30 seconds
} as const;

/**
 * Default values
 */
export const DEFAULTS = {
  LANGUAGE_MODE: 'en' as LanguageMode,
  SESSION_PERSISTENCE: true,
  SHOW_TIMESTAMPS: false,
  ENABLE_SAFETY_WARNINGS: true,
  ICON_POSITION: 'bottom-right' as const,
  PANEL_WIDTH: '35%',
  WELCOME_MESSAGE: 'Hi! How can I help you today?',
  PLACEHOLDER: 'Type your message...',
} as const;
