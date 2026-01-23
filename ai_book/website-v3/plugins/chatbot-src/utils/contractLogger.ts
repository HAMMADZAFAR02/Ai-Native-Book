/**
 * Contract logger
 *
 * Logs malformed responses and contract violations from the backend
 * for debugging and monitoring purposes.
 */

import { ErrorCode, ChatbotError } from '../types';
import { FEATURE_FLAGS } from '../utils/constants';

/**
 * Log level for contract violations
 */
export type LogLevel = 'error' | 'warn' | 'info';

/**
 * Contract violation log entry
 */
export interface ContractViolation {
  timestamp: number;
  level: LogLevel;
  message: string;
  details?: unknown;
  stackTrace?: string;
}

/**
 * In-memory log storage (limited to last 100 entries)
 */
const violationLog: ContractViolation[] = [];
const MAX_LOG_ENTRIES = 100;

/**
 * Logs a contract violation
 *
 * @param level - Log level
 * @param message - Violation message
 * @param details - Additional details
 */
export function logContractViolation(
  level: LogLevel,
  message: string,
  details?: unknown
): void {
  const violation: ContractViolation = {
    timestamp: Date.now(),
    level,
    message,
    details,
    stackTrace: new Error().stack,
  };

  // Add to in-memory log
  violationLog.push(violation);

  // Keep only last MAX_LOG_ENTRIES
  if (violationLog.length > MAX_LOG_ENTRIES) {
    violationLog.shift();
  }

  // Log to console in development
  if (FEATURE_FLAGS.ENABLE_DEBUG_MODE) {
    const consoleMethod = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
    consoleMethod('[Contract Violation]', message, details);
  }

  // In production, you might want to send to an error tracking service
  // e.g., Sentry, LogRocket, etc.
}

/**
 * Logs a malformed chunk from the streaming API
 *
 * @param rawChunk - The raw chunk that failed to parse
 * @param error - The error that occurred
 */
export function logMalformedChunk(rawChunk: string, error: Error | ChatbotError): void {
  logContractViolation('error', 'Received malformed chunk from backend', {
    rawChunk: rawChunk.substring(0, 500), // Limit size
    errorMessage: error.message,
    errorCode: error instanceof ChatbotError ? error.code : ErrorCode.MALFORMED_RESPONSE,
  });
}

/**
 * Logs an invalid citation
 *
 * @param citation - The invalid citation object
 * @param errors - Validation errors
 */
export function logInvalidCitation(citation: unknown, errors: string[]): void {
  logContractViolation('warn', 'Received invalid citation from backend', {
    citation,
    errors,
  });
}

/**
 * Logs an unexpected chunk type
 *
 * @param chunkType - The unexpected chunk type
 * @param chunk - The full chunk object
 */
export function logUnexpectedChunkType(chunkType: string, chunk: unknown): void {
  logContractViolation('warn', `Received unexpected chunk type: ${chunkType}`, {
    chunkType,
    chunk,
  });
}

/**
 * Logs a chunk sequence violation
 *
 * @param message - Description of the violation
 * @param chunks - The chunk sequence
 */
export function logChunkSequenceViolation(message: string, chunks: unknown[]): void {
  logContractViolation('warn', `Chunk sequence violation: ${message}`, {
    chunkCount: chunks.length,
    chunks: chunks.slice(0, 10), // Limit to first 10 chunks
  });
}

/**
 * Gets all logged violations
 *
 * @returns Array of contract violations
 */
export function getViolationLog(): ContractViolation[] {
  return [...violationLog];
}

/**
 * Gets violations filtered by level
 *
 * @param level - Log level to filter by
 * @returns Filtered violations
 */
export function getViolationsByLevel(level: LogLevel): ContractViolation[] {
  return violationLog.filter((v) => v.level === level);
}

/**
 * Gets violations within a time range
 *
 * @param startTime - Start timestamp
 * @param endTime - End timestamp (defaults to now)
 * @returns Violations within the time range
 */
export function getViolationsByTimeRange(
  startTime: number,
  endTime: number = Date.now()
): ContractViolation[] {
  return violationLog.filter((v) => v.timestamp >= startTime && v.timestamp <= endTime);
}

/**
 * Clears the violation log
 */
export function clearViolationLog(): void {
  violationLog.length = 0;
}

/**
 * Gets a summary of violations
 *
 * @returns Summary statistics
 */
export function getViolationSummary(): {
  total: number;
  byLevel: Record<LogLevel, number>;
  recent: ContractViolation[];
} {
  const byLevel: Record<LogLevel, number> = {
    error: 0,
    warn: 0,
    info: 0,
  };

  violationLog.forEach((v) => {
    byLevel[v.level]++;
  });

  return {
    total: violationLog.length,
    byLevel,
    recent: violationLog.slice(-10), // Last 10 violations
  };
}

/**
 * Exports violation log as JSON string
 *
 * @returns JSON string of all violations
 */
export function exportViolationLog(): string {
  return JSON.stringify(violationLog, null, 2);
}
