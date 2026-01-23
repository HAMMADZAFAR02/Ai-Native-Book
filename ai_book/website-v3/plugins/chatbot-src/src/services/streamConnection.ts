/**
 * Stream connection manager
 *
 * Manages streaming connections with timeout, reconnection logic,
 * and interruption recovery.
 */

import { ErrorCode, ChatbotError } from '../types';
import { VALIDATION_CONSTANTS } from '../utils/constants';

/**
 * Connection state
 */
export type ConnectionState = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';

/**
 * Connection options
 */
export interface ConnectionOptions {
  timeoutMs?: number;
  maxRetries?: number;
  retryDelayMs?: number;
}

/**
 * Connection event handlers
 */
export interface ConnectionEventHandlers {
  onStateChange?: (state: ConnectionState) => void;
  onError?: (error: ChatbotError) => void;
  onRetry?: (attempt: number, maxRetries: number) => void;
}

/**
 * Stream connection manager class
 */
export class StreamConnection {
  private state: ConnectionState = 'idle';
  private retryCount = 0;
  private timeoutId: NodeJS.Timeout | null = null;
  private options: Required<ConnectionOptions>;
  private handlers: ConnectionEventHandlers;

  constructor(options: ConnectionOptions = {}, handlers: ConnectionEventHandlers = {}) {
    this.options = {
      timeoutMs: options.timeoutMs ?? VALIDATION_CONSTANTS.STREAM_TIMEOUT_MS,
      maxRetries: options.maxRetries ?? 3,
      retryDelayMs: options.retryDelayMs ?? 1000,
    };
    this.handlers = handlers;
  }

  /**
   * Starts a connection with timeout and retry logic
   *
   * @param connectFn - Function that establishes the connection
   * @returns Result of the connection function
   */
  async connect<T>(connectFn: () => Promise<T>): Promise<T> {
    this.setState('connecting');
    this.retryCount = 0;

    return this.attemptConnection(connectFn);
  }

  /**
   * Attempts to establish a connection with retry logic
   *
   * @param connectFn - Connection function
   * @returns Connection result
   */
  private async attemptConnection<T>(connectFn: () => Promise<T>): Promise<T> {
    try {
      // Set up timeout
      const timeoutPromise = new Promise<never>((_, reject) => {
        this.timeoutId = setTimeout(() => {
          reject(
            new ChatbotError(
              ErrorCode.STREAM_INTERRUPTED,
              'Connection timed out'
            )
          );
        }, this.options.timeoutMs);
      });

      // Race between connection and timeout
      const result = await Promise.race([connectFn(), timeoutPromise]);

      // Clear timeout on success
      this.clearTimeout();
      this.setState('connected');

      return result;
    } catch (error) {
      this.clearTimeout();

      // Check if we should retry
      if (this.shouldRetry(error)) {
        this.retryCount++;
        this.handlers.onRetry?.(this.retryCount, this.options.maxRetries);

        // Wait before retrying
        await this.delay(this.options.retryDelayMs);

        // Retry the connection
        return this.attemptConnection(connectFn);
      }

      // No more retries, set error state
      this.setState('error');
      const chatbotError = error instanceof ChatbotError ? error : new ChatbotError(
        ErrorCode.NETWORK_ERROR,
        'Connection failed',
        { originalError: error }
      );
      this.handlers.onError?.(chatbotError);
      throw chatbotError;
    }
  }

  /**
   * Checks if an error is retryable
   *
   * @param error - Error to check
   * @returns True if should retry
   */
  private shouldRetry(error: unknown): boolean {
    // Don't retry if max retries reached
    if (this.retryCount >= this.options.maxRetries) {
      return false;
    }

    // Retry on network errors and timeouts
    if (error instanceof ChatbotError) {
      return [
        ErrorCode.NETWORK_ERROR,
        ErrorCode.STREAM_INTERRUPTED,
      ].includes(error.code);
    }

    // Retry on generic errors
    return true;
  }

  /**
   * Disconnects the current connection
   */
  disconnect(): void {
    this.clearTimeout();
    this.setState('disconnected');
    this.retryCount = 0;
  }

  /**
   * Resets the connection state
   */
  reset(): void {
    this.clearTimeout();
    this.setState('idle');
    this.retryCount = 0;
  }

  /**
   * Gets the current connection state
   *
   * @returns Current state
   */
  getState(): ConnectionState {
    return this.state;
  }

  /**
   * Checks if connection is active
   *
   * @returns True if connected
   */
  isConnected(): boolean {
    return this.state === 'connected';
  }

  /**
   * Gets the current retry count
   *
   * @returns Retry count
   */
  getRetryCount(): number {
    return this.retryCount;
  }

  /**
   * Sets the connection state and notifies handlers
   *
   * @param newState - New state
   */
  private setState(newState: ConnectionState): void {
    if (this.state !== newState) {
      this.state = newState;
      this.handlers.onStateChange?.(newState);
    }
  }

  /**
   * Clears the timeout timer
   */
  private clearTimeout(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  /**
   * Delays execution for a specified time
   *
   * @param ms - Milliseconds to delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

/**
 * Creates a stream connection with default options
 *
 * @param options - Connection options
 * @param handlers - Event handlers
 * @returns StreamConnection instance
 */
export function createStreamConnection(
  options?: ConnectionOptions,
  handlers?: ConnectionEventHandlers
): StreamConnection {
  return new StreamConnection(options, handlers);
}

/**
 * Wraps an async generator with connection management
 *
 * @param generator - Async generator to wrap
 * @param connection - Stream connection manager
 * @yields Values from the generator
 */
export async function* withConnectionManagement<T>(
  generator: AsyncGenerator<T, void, unknown>,
  connection: StreamConnection
): AsyncGenerator<T, void, unknown> {
  try {
    connection.reset();
    for await (const value of generator) {
      yield value;
    }
  } catch (error) {
    connection.disconnect();
    throw error;
  } finally {
    connection.disconnect();
  }
}
