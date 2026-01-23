/**
 * Streaming service using Fetch Streams API
 *
 * Handles streaming responses from the backend using the Fetch API
 * with ReadableStream support for real-time message delivery.
 */

import { SendMessageRequest, StreamChunk, ErrorCode, ChatbotError } from '../types';
import { getApiUrl } from '../config/envConfig';
import { API_ENDPOINTS, VALIDATION_CONSTANTS } from '../utils/constants';
import { parseChunk } from './chunkParser';
import { logMalformedChunk } from '../utils/contractLogger';
import { toChatbotError } from './errorHandler';

/**
 * Streaming service class for managing streaming connections
 */
export class StreamingService {
  private abortController: AbortController | null = null;
  private isStreaming = false;

  /**
   * Sends a message and returns an async generator for streaming chunks
   *
   * @param request - Message request
   * @yields StreamChunk objects as they arrive
   * @throws ChatbotError on connection or parsing errors
   */
  async *sendMessage(request: SendMessageRequest): AsyncGenerator<StreamChunk, void, unknown> {
    // Prevent multiple concurrent streams
    if (this.isStreaming) {
      throw new ChatbotError(
        ErrorCode.STREAM_INTERRUPTED,
        'A stream is already in progress'
      );
    }

    this.isStreaming = true;
    this.abortController = new AbortController();

    try {
      const url = getApiUrl(API_ENDPOINTS.CHAT_MESSAGE);

      // Set up timeout
      const timeoutId = setTimeout(() => {
        this.abortController?.abort();
      }, VALIDATION_CONSTANTS.STREAM_TIMEOUT_MS);

      // Make fetch request
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify(request),
        signal: this.abortController.signal,
      });

      clearTimeout(timeoutId);

      // Check response status
      if (!response.ok) {
        throw await this.handleErrorResponse(response);
      }

      // Check if response has a body
      if (!response.body) {
        throw new ChatbotError(
          ErrorCode.MALFORMED_RESPONSE,
          'Response body is empty'
        );
      }

      // Process the stream
      yield* this.processStream(response.body);
    } catch (error) {
      // Handle abort errors
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ChatbotError(
          ErrorCode.STREAM_INTERRUPTED,
          'Stream was interrupted or timed out'
        );
      }

      // Re-throw ChatbotError instances
      if (error instanceof ChatbotError) {
        throw error;
      }

      // Convert other errors to ChatbotError
      throw toChatbotError(error);
    } finally {
      this.isStreaming = false;
      this.abortController = null;
    }
  }

  /**
   * Processes a ReadableStream and yields parsed chunks
   *
   * @param stream - ReadableStream from fetch response
   * @yields Parsed StreamChunk objects
   */
  private async *processStream(
    stream: ReadableStream<Uint8Array>
  ): AsyncGenerator<StreamChunk, void, unknown> {
    const reader = stream.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          // Process any remaining data in buffer
          if (buffer.trim()) {
            const chunk = this.parseBufferedChunk(buffer);
            if (chunk) {
              yield chunk;
            }
          }
          break;
        }

        // Decode the chunk
        const text = decoder.decode(value, { stream: true });
        buffer += text;

        // Process complete lines (chunks separated by newlines)
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine) {
            const chunk = this.parseBufferedChunk(trimmedLine);
            if (chunk) {
              yield chunk;

              // Stop if we receive a complete or error chunk
              if (chunk.type === 'complete' || chunk.type === 'error') {
                return;
              }
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Parses a buffered chunk string
   *
   * @param line - Line to parse
   * @returns Parsed chunk or null
   */
  private parseBufferedChunk(line: string): StreamChunk | null {
    try {
      return parseChunk(line);
    } catch (error) {
      // Log malformed chunks but continue processing
      logMalformedChunk(line, error as Error);
      return null;
    }
  }

  /**
   * Handles error responses from the backend
   *
   * @param response - Error response
   * @returns ChatbotError
   */
  private async handleErrorResponse(response: Response): Promise<ChatbotError> {
    const statusCode = response.status;

    // Handle rate limiting
    if (statusCode === 429) {
      const retryAfter = response.headers.get('Retry-After');
      return new ChatbotError(
        ErrorCode.RATE_LIMIT_EXCEEDED,
        'Rate limit exceeded',
        { retryAfter }
      );
    }

    // Handle server errors
    if (statusCode >= 500) {
      return new ChatbotError(
        ErrorCode.NETWORK_ERROR,
        `Server error: ${statusCode}`
      );
    }

    // Try to parse error message from response
    try {
      const errorData = await response.json();
      return new ChatbotError(
        ErrorCode.NETWORK_ERROR,
        errorData.message || `HTTP error ${statusCode}`,
        errorData
      );
    } catch {
      return new ChatbotError(
        ErrorCode.NETWORK_ERROR,
        `HTTP error ${statusCode}`
      );
    }
  }

  /**
   * Cancels the current stream
   */
  cancel(): void {
    if (this.abortController) {
      this.abortController.abort();
    }
  }

  /**
   * Checks if a stream is currently active
   *
   * @returns True if streaming
   */
  isActive(): boolean {
    return this.isStreaming;
  }
}

/**
 * Singleton instance of the streaming service
 */
let streamingServiceInstance: StreamingService | null = null;

/**
 * Gets the streaming service instance
 *
 * @returns StreamingService instance
 */
export function getStreamingService(): StreamingService {
  if (!streamingServiceInstance) {
    streamingServiceInstance = new StreamingService();
  }
  return streamingServiceInstance;
}

/**
 * Resets the streaming service instance (useful for testing)
 */
export function resetStreamingService(): void {
  if (streamingServiceInstance) {
    streamingServiceInstance.cancel();
  }
  streamingServiceInstance = null;
}
