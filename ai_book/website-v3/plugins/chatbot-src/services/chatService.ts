/**
 * Chat service
 *
 * Handles communication with the backend API for sending messages
 * and managing chat sessions.
 */

import { SendMessageRequest, StreamChunk, SessionValidationResponse } from '../types';
import { getStreamingService } from './streamingService';
import { getApiUrl } from '../config/envConfig';
import { API_ENDPOINTS, VALIDATION_CONSTANTS } from '../utils/constants';

/**
 * Chat service class
 */
export class ChatService {
  /**
   * Sends a message and returns an async generator for streaming chunks
   *
   * @param request - Message request
   * @yields StreamChunk objects as they arrive
   */
  async *sendMessage(request: SendMessageRequest): AsyncGenerator<StreamChunk, void, unknown> {
    const streamingService = getStreamingService();
    yield* streamingService.sendMessage(request);
  }

  /**
   * Validates a session with the backend
   *
   * @param sessionId - Session ID to validate
   * @returns Session validation response
   */
  async validateSession(sessionId: string): Promise<SessionValidationResponse> {
    const url = getApiUrl(API_ENDPOINTS.SESSION_VALIDATE);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sessionId }),
    });

    if (!response.ok) {
      throw new Error(`Session validation failed: ${response.status}`);
    }

    return response.json();
  }
}

/**
 * Singleton instance of the chat service
 */
let chatServiceInstance: ChatService | null = null;

/**
 * Gets the chat service instance
 *
 * @returns ChatService instance
 */
export function getChatService(): ChatService {
  if (!chatServiceInstance) {
    chatServiceInstance = new ChatService();
  }
  return chatServiceInstance;
}

/**
 * Resets the chat service instance (useful for testing)
 */
export function resetChatService(): void {
  chatServiceInstance = null;
}
