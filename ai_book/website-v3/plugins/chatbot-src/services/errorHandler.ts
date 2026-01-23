/**
 * Error handler service
 *
 * Centralized error handling for the chatbot application.
 * Parses backend error responses and provides user-friendly error messages.
 */

import { ErrorCode, ChatbotError, isChatbotError } from '../types';
import { ERROR_MESSAGES } from '../utils/constants';

/**
 * Backend error response structure
 */
export interface BackendErrorResponse {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
  message?: string;
  statusCode?: number;
}

/**
 * Parsed error result
 */
export interface ParsedError {
  code: ErrorCode;
  message: string;
  userMessage: string;
  details?: unknown;
  retryable: boolean;
}

/**
 * Parses an error from the backend or client-side
 *
 * @param error - Error to parse
 * @returns Parsed error with user-friendly message
 */
export function parseError(error: unknown): ParsedError {
  // Handle ChatbotError instances
  if (isChatbotError(error)) {
    return {
      code: error.code,
      message: error.message,
      userMessage: getUserMessage(error.code),
      details: error.details,
      retryable: isRetryable(error.code),
    };
  }

  // Handle HTTP Response errors
  if (error instanceof Response) {
    return parseHttpError(error);
  }

  // Handle standard Error instances
  if (error instanceof Error) {
    // Check for network errors
    if (error.message.includes('fetch') || error.message.includes('network')) {
      return {
        code: ErrorCode.NETWORK_ERROR,
        message: error.message,
        userMessage: ERROR_MESSAGES.NETWORK_ERROR,
        retryable: true,
      };
    }

    // Generic error
    return {
      code: ErrorCode.NETWORK_ERROR,
      message: error.message,
      userMessage: ERROR_MESSAGES.NETWORK_ERROR,
      retryable: false,
    };
  }

  // Unknown error type
  return {
    code: ErrorCode.NETWORK_ERROR,
    message: 'Unknown error occurred',
    userMessage: ERROR_MESSAGES.NETWORK_ERROR,
    details: error,
    retryable: false,
  };
}

/**
 * Parses HTTP response errors
 *
 * @param response - HTTP Response object
 * @returns Parsed error
 */
async function parseHttpError(response: Response): Promise<ParsedError> {
  const statusCode = response.status;

  // Handle rate limiting
  if (statusCode === 429) {
    const retryAfter = response.headers.get('Retry-After');
    return {
      code: ErrorCode.RATE_LIMIT_EXCEEDED,
      message: 'Rate limit exceeded',
      userMessage: ERROR_MESSAGES.RATE_LIMIT_EXCEEDED,
      details: { retryAfter },
      retryable: true,
    };
  }

  // Handle server errors
  if (statusCode >= 500) {
    return {
      code: ErrorCode.NETWORK_ERROR,
      message: `Server error: ${statusCode}`,
      userMessage: ERROR_MESSAGES.NETWORK_ERROR,
      retryable: true,
    };
  }

  // Try to parse error response body
  try {
    const errorData: BackendErrorResponse = await response.json();
    return parseBackendError(errorData, statusCode);
  } catch {
    // Failed to parse error response
    return {
      code: ErrorCode.MALFORMED_RESPONSE,
      message: `HTTP error ${statusCode}`,
      userMessage: ERROR_MESSAGES.MALFORMED_RESPONSE,
      retryable: false,
    };
  }
}

/**
 * Parses backend error response
 *
 * @param errorData - Error data from backend
 * @param statusCode - HTTP status code
 * @returns Parsed error
 */
function parseBackendError(errorData: BackendErrorResponse, statusCode: number): ParsedError {
  const errorCode = errorData.error?.code || 'UNKNOWN_ERROR';
  const errorMessage = errorData.error?.message || errorData.message || 'Unknown error';

  // Map backend error codes to frontend error codes
  let code: ErrorCode;
  let userMessage: string;
  let retryable = false;

  switch (errorCode) {
    case 'RATE_LIMIT_EXCEEDED':
      code = ErrorCode.RATE_LIMIT_EXCEEDED;
      userMessage = ERROR_MESSAGES.RATE_LIMIT_EXCEEDED;
      retryable = true;
      break;
    case 'SESSION_EXPIRED':
      code = ErrorCode.SESSION_EXPIRED;
      userMessage = ERROR_MESSAGES.SESSION_EXPIRED;
      retryable = false;
      break;
    case 'INVALID_INPUT':
      code = ErrorCode.INVALID_INPUT;
      userMessage = ERROR_MESSAGES.INVALID_INPUT;
      retryable = false;
      break;
    default:
      code = ErrorCode.NETWORK_ERROR;
      userMessage = ERROR_MESSAGES.NETWORK_ERROR;
      retryable = statusCode >= 500;
  }

  return {
    code,
    message: errorMessage,
    userMessage,
    details: errorData.error?.details,
    retryable,
  };
}

/**
 * Gets user-friendly message for an error code
 *
 * @param code - Error code
 * @returns User-friendly error message
 */
function getUserMessage(code: ErrorCode): string {
  switch (code) {
    case ErrorCode.NETWORK_ERROR:
      return ERROR_MESSAGES.NETWORK_ERROR;
    case ErrorCode.STREAM_INTERRUPTED:
      return ERROR_MESSAGES.STREAM_INTERRUPTED;
    case ErrorCode.MALFORMED_RESPONSE:
      return ERROR_MESSAGES.MALFORMED_RESPONSE;
    case ErrorCode.RATE_LIMIT_EXCEEDED:
      return ERROR_MESSAGES.RATE_LIMIT_EXCEEDED;
    case ErrorCode.SESSION_EXPIRED:
      return ERROR_MESSAGES.SESSION_EXPIRED;
    case ErrorCode.STORAGE_QUOTA_EXCEEDED:
      return ERROR_MESSAGES.STORAGE_QUOTA_EXCEEDED;
    case ErrorCode.INVALID_INPUT:
      return ERROR_MESSAGES.INVALID_INPUT;
    default:
      return ERROR_MESSAGES.NETWORK_ERROR;
  }
}

/**
 * Checks if an error is retryable
 *
 * @param code - Error code
 * @returns True if error is retryable
 */
function isRetryable(code: ErrorCode): boolean {
  return [
    ErrorCode.NETWORK_ERROR,
    ErrorCode.STREAM_INTERRUPTED,
    ErrorCode.RATE_LIMIT_EXCEEDED,
  ].includes(code);
}

/**
 * Creates a ChatbotError from an unknown error
 *
 * @param error - Error to convert
 * @returns ChatbotError instance
 */
export function toChatbotError(error: unknown): ChatbotError {
  if (isChatbotError(error)) {
    return error;
  }

  const parsed = parseError(error);
  return new ChatbotError(parsed.code, parsed.message, parsed.details);
}

/**
 * Handles an error and returns appropriate user message
 *
 * @param error - Error to handle
 * @param context - Additional context for logging
 * @returns User-friendly error message
 */
export function handleError(error: unknown, context?: string): string {
  const parsed = parseError(error);

  // Log error for debugging
  console.error(`[Chatbot Error]${context ? ` ${context}:` : ''}`, {
    code: parsed.code,
    message: parsed.message,
    details: parsed.details,
  });

  return parsed.userMessage;
}

/**
 * Checks if an error should trigger a retry
 *
 * @param error - Error to check
 * @returns True if should retry
 */
export function shouldRetry(error: unknown): boolean {
  const parsed = parseError(error);
  return parsed.retryable;
}
