/**
 * Application-wide constants and configuration values
 */

import { LanguageMode } from '../types';

// ============================================================================
// Validation Constants
// ============================================================================

/**
 * Validation limits for user input and system behavior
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
  RATE_LIMIT_COOLDOWN_MS: 15 * 1000, // 15 seconds
  STREAM_TIMEOUT_MS: 30 * 1000, // 30 seconds
  HEALTH_CHECK_TIMEOUT_MS: 5 * 1000, // 5 seconds
  TEXT_SELECTION_DEBOUNCE_MS: 300, // 300ms debounce for text selection
} as const;

// ============================================================================
// Default Values
// ============================================================================

/**
 * Default configuration values
 */
export const DEFAULTS = {
  LANGUAGE_MODE: 'en' as LanguageMode,
  SESSION_PERSISTENCE: true,
  SHOW_TIMESTAMPS: false,
  ENABLE_SAFETY_WARNINGS: true,
  ICON_POSITION: 'bottom-right' as const,
  PANEL_WIDTH: '35%',
  PANEL_WIDTH_MOBILE: '60%',
  WELCOME_MESSAGE: 'Hi! How can I help you with the Physical AI & Humanoid Robotics book?',
  PLACEHOLDER_EN: 'Type your message...',
  PLACEHOLDER_UR: '...اپنا پیغام ٹائپ کریں',
} as const;

// ============================================================================
// API Endpoints
// ============================================================================

/**
 * API endpoint paths (relative to apiBaseUrl)
 */
export const API_ENDPOINTS = {
  HEALTH: '/api/health',
  CHAT_MESSAGE: '/api/chat/message',
  SESSION_VALIDATE: '/api/session/validate',
} as const;

// ============================================================================
// UI Constants
// ============================================================================

/**
 * UI-related constants
 */
export const UI_CONSTANTS = {
  ICON_SIZE: 60,
  ICON_Z_INDEX: 9999,
  PANEL_Z_INDEX: 10000,
  PANEL_ANIMATION_DURATION_MS: 300,
  MESSAGE_SCROLL_BEHAVIOR: 'smooth' as ScrollBehavior,
  STREAMING_CURSOR: '▊',
  CITATION_SUPERSCRIPT_START: '[',
  CITATION_SUPERSCRIPT_END: ']',
} as const;

// ============================================================================
// Accessibility Constants
// ============================================================================

/**
 * ARIA labels and accessibility strings
 */
export const A11Y_LABELS = {
  CHATBOT_ICON: 'Open chatbot',
  CLOSE_PANEL: 'Close chatbot',
  SEND_MESSAGE: 'Send message',
  MESSAGE_INPUT: 'Type your message',
  MESSAGE_LIST: 'Chat messages',
  LANGUAGE_TOGGLE: 'Toggle language',
  NEW_CONVERSATION: 'Start new conversation',
  CITATION_LINK: 'View citation',
  ACKNOWLEDGE_WARNING: 'Acknowledge safety warning',
  STREAMING_MESSAGE: 'Bot is typing',
} as const;

// ============================================================================
// Error Messages
// ============================================================================

/**
 * User-facing error messages
 */
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection.',
  STREAM_INTERRUPTED: 'The response was interrupted. Please try again.',
  MALFORMED_RESPONSE: 'Received an invalid response from the server.',
  RATE_LIMIT_EXCEEDED: 'Too many messages. Please wait before sending another message.',
  SESSION_EXPIRED: 'Your session has expired. Starting a new conversation.',
  STORAGE_QUOTA_EXCEEDED: 'Unable to save conversation history. Storage is full.',
  INVALID_INPUT: 'Please enter a valid message.',
  HEALTH_CHECK_FAILED: 'The chatbot service is currently unavailable.',
  MESSAGE_TOO_LONG: `Message is too long. Maximum length is ${VALIDATION_CONSTANTS.MAX_MESSAGE_LENGTH} characters.`,
  CONTEXT_TOO_LONG: `Selected text is too long. Maximum length is ${VALIDATION_CONSTANTS.MAX_CONTEXT_LENGTH} characters.`,
} as const;

// ============================================================================
// Keyboard Shortcuts
// ============================================================================

/**
 * Keyboard shortcuts for chatbot interaction
 */
export const KEYBOARD_SHORTCUTS = {
  OPEN_PANEL_ALT: 'Alt+C',
  OPEN_PANEL_CMD: 'Cmd+K',
  CLOSE_PANEL: 'Escape',
  SEND_MESSAGE: 'Enter',
  NEW_LINE: 'Shift+Enter',
} as const;

// ============================================================================
// CSS Class Names
// ============================================================================

/**
 * CSS class name prefixes for styling
 */
export const CSS_CLASSES = {
  PREFIX: 'chatbot',
  ICON: 'chatbot-icon',
  PANEL: 'chatbot-panel',
  MESSAGE: 'chatbot-message',
  INPUT: 'chatbot-input',
  CITATION: 'chatbot-citation',
  WARNING: 'chatbot-warning',
  RTL: 'chatbot-rtl',
} as const;

// ============================================================================
// Local Storage Keys
// ============================================================================

/**
 * Keys for localStorage persistence
 */
export const STORAGE_KEYS = {
  SESSION: 'chatbot_session',
  PREFERENCES: 'chatbot_preferences',
  RATE_LIMIT: 'chatbot_rate_limit',
} as const;

// ============================================================================
// Regex Patterns
// ============================================================================

/**
 * Regular expressions for validation and parsing
 */
export const REGEX_PATTERNS = {
  URL: /^https?:\/\/.+/,
  CITATION_MARKER: /\[(\d+)\]/g,
  WHITESPACE: /\s+/,
  URDU_CHARS: /[\u0600-\u06FF]/,
} as const;

// ============================================================================
// Feature Flags
// ============================================================================

/**
 * Feature flags for conditional functionality
 */
export const FEATURE_FLAGS = {
  ENABLE_DEBUG_MODE: process.env.NODE_ENV === 'development',
  ENABLE_PERFORMANCE_MONITORING: false,
  ENABLE_ANALYTICS: false,
} as const;
