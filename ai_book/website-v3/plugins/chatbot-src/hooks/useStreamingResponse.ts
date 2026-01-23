/**
 * useStreamingResponse hook
 *
 * React hook for managing streaming responses from the backend.
 * Handles chunk processing, message updates, and error handling.
 */

import { useState, useCallback, useRef } from 'react';
import {
  SendMessageRequest,
  StreamChunk,
  Message,
  Citation,
  SafetyWarning,
  ErrorCode,
  ChatbotError,
  isTokenChunk,
  isCitationChunk,
  isWarningChunk,
  isCompleteChunk,
  isErrorChunk,
} from '../types';
import { getStreamingService } from '../services/streamingService';
import { generateCitationId, generateWarningId } from '../utils/uuidGenerator';
import { handleError } from '../services/errorHandler';

/**
 * Hook return type
 */
export interface UseStreamingResponseReturn {
  isStreaming: boolean;
  error: string | null;
  streamMessage: (
    request: SendMessageRequest,
    onMessageUpdate: (message: Partial<Message>) => void,
    onWarning?: (warning: SafetyWarning) => void
  ) => Promise<void>;
  cancelStream: () => void;
}

/**
 * Hook for managing streaming responses
 *
 * @returns Streaming response utilities
 */
export function useStreamingResponse(): UseStreamingResponseReturn {
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const streamingService = useRef(getStreamingService());
  const currentMessageContent = useRef('');
  const currentCitations = useRef<Citation[]>([]);

  /**
   * Streams a message and processes chunks
   */
  const streamMessage = useCallback(
    async (
      request: SendMessageRequest,
      onMessageUpdate: (message: Partial<Message>) => void,
      onWarning?: (warning: SafetyWarning) => void
    ): Promise<void> => {
      // Reset state
      setIsStreaming(true);
      setError(null);
      currentMessageContent.current = '';
      currentCitations.current = [];

      try {
        const generator = streamingService.current.sendMessage(request);

        for await (const chunk of generator) {
          processChunk(chunk, onMessageUpdate, onWarning);
        }

        // Mark message as complete
        onMessageUpdate({
          isStreaming: false,
          status: 'complete',
        });
      } catch (err) {
        const errorMessage = handleError(err, 'Streaming');
        setError(errorMessage);

        // Update message with error status
        onMessageUpdate({
          isStreaming: false,
          status: 'error',
        });

        throw err;
      } finally {
        setIsStreaming(false);
      }
    },
    []
  );

  /**
   * Processes a single stream chunk
   */
  const processChunk = useCallback(
    (
      chunk: StreamChunk,
      onMessageUpdate: (message: Partial<Message>) => void,
      onWarning?: (warning: SafetyWarning) => void
    ): void => {
      if (isTokenChunk(chunk)) {
        // Append token to message content
        currentMessageContent.current += chunk.content;
        onMessageUpdate({
          content: currentMessageContent.current,
          isStreaming: true,
        });
      } else if (isCitationChunk(chunk)) {
        // Add citation to message
        const citation: Citation = {
          id: generateCitationId(),
          displayText: chunk.content,
          targetUrl: chunk.metadata.targetUrl,
          type: chunk.metadata.citationType,
          position: currentMessageContent.current.length,
        };

        currentCitations.current.push(citation);

        // Append citation marker to content
        const citationMarker = `[${currentCitations.current.length}]`;
        currentMessageContent.current += citationMarker;

        onMessageUpdate({
          content: currentMessageContent.current,
          citations: [...currentCitations.current],
          isStreaming: true,
        });
      } else if (isWarningChunk(chunk)) {
        // Create safety warning
        const warning: SafetyWarning = {
          id: generateWarningId(),
          type: chunk.metadata.warningType,
          message: chunk.content,
          bookReferences: chunk.metadata.bookReferences,
          acknowledged: false,
          timestamp: Date.now(),
        };

        // Notify parent component
        onWarning?.(warning);
      } else if (isCompleteChunk(chunk)) {
        // Stream completed successfully
        onMessageUpdate({
          isStreaming: false,
          status: 'complete',
        });
      } else if (isErrorChunk(chunk)) {
        // Backend sent an error
        const errorMessage = chunk.content || 'An error occurred';
        setError(errorMessage);

        onMessageUpdate({
          isStreaming: false,
          status: 'error',
        });

        throw new ChatbotError(
          ErrorCode.NETWORK_ERROR,
          errorMessage,
          { errorCode: chunk.metadata.errorCode }
        );
      }
    },
    []
  );

  /**
   * Cancels the current stream
   */
  const cancelStream = useCallback((): void => {
    streamingService.current.cancel();
    setIsStreaming(false);
    currentMessageContent.current = '';
    currentCitations.current = [];
  }, []);

  return {
    isStreaming,
    error,
    streamMessage,
    cancelStream,
  };
}
