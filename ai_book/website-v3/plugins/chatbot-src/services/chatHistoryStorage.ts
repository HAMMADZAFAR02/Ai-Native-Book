/**
 * Chat history storage service
 *
 * Manages multiple chat sessions with history persistence.
 */

import { ChatSession } from '../types';
import { isLocalStorageAvailable, getLocalStorageItem, setLocalStorageItem } from '../utils/clientOnly';

const CHAT_HISTORY_KEY = 'chatbot_history';
const MAX_HISTORY_SESSIONS = 50;

export interface ChatHistoryItem {
  sessionId: string;
  title: string;
  lastMessageTime: number;
  messageCount: number;
  preview: string;
}

/**
 * Chat history storage service class
 */
export class ChatHistoryStorage {
  /**
   * Gets all chat history items
   */
  getHistory(): ChatHistoryItem[] {
    if (!isLocalStorageAvailable()) {
      return [];
    }

    try {
      const data = getLocalStorageItem(CHAT_HISTORY_KEY);
      if (!data) {
        return [];
      }

      const history: ChatHistoryItem[] = JSON.parse(data);
      return history.sort((a, b) => b.lastMessageTime - a.lastMessageTime);
    } catch (error) {
      console.error('Failed to load chat history:', error);
      return [];
    }
  }

  /**
   * Saves a session to history
   */
  saveToHistory(session: ChatSession): void {
    if (!isLocalStorageAvailable()) {
      return;
    }

    try {
      const history = this.getHistory();

      // Get the last user message for preview
      const lastUserMessage = [...session.messages]
        .reverse()
        .find(m => m.sender === 'user');

      const preview = lastUserMessage?.content.slice(0, 60) || 'New conversation';

      // Generate title from first user message
      const firstUserMessage = session.messages.find(m => m.sender === 'user');
      const title = firstUserMessage?.content.slice(0, 40) || 'New Chat';

      const historyItem: ChatHistoryItem = {
        sessionId: session.sessionId,
        title,
        lastMessageTime: Date.now(),
        messageCount: session.messageCount,
        preview,
      };

      // Remove existing entry if present
      const filtered = history.filter(item => item.sessionId !== session.sessionId);

      // Add new entry at the beginning
      filtered.unshift(historyItem);

      // Limit history size
      const limited = filtered.slice(0, MAX_HISTORY_SESSIONS);

      setLocalStorageItem(CHAT_HISTORY_KEY, JSON.stringify(limited));
    } catch (error) {
      console.error('Failed to save to chat history:', error);
    }
  }

  /**
   * Loads a specific session
   */
  loadSession(sessionId: string): ChatSession | null {
    if (!isLocalStorageAvailable()) {
      return null;
    }

    try {
      const key = `chatbot_session_${sessionId}`;
      const data = getLocalStorageItem(key);
      if (!data) {
        return null;
      }

      return JSON.parse(data);
    } catch (error) {
      console.error('Failed to load session:', error);
      return null;
    }
  }

  /**
   * Saves a specific session
   */
  saveSession(session: ChatSession): void {
    if (!isLocalStorageAvailable()) {
      return;
    }

    try {
      const key = `chatbot_session_${session.sessionId}`;
      setLocalStorageItem(key, JSON.stringify(session));

      // Also update history
      this.saveToHistory(session);
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  }

  /**
   * Deletes a session from history
   */
  deleteSession(sessionId: string): void {
    if (!isLocalStorageAvailable()) {
      return;
    }

    try {
      // Remove from history list
      const history = this.getHistory();
      const filtered = history.filter(item => item.sessionId !== sessionId);
      setLocalStorageItem(CHAT_HISTORY_KEY, JSON.stringify(filtered));

      // Remove session data
      const key = `chatbot_session_${sessionId}`;
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  }

  /**
   * Clears all chat history
   */
  clearAllHistory(): void {
    if (!isLocalStorageAvailable()) {
      return;
    }

    try {
      const history = this.getHistory();

      // Remove all session data
      history.forEach(item => {
        const key = `chatbot_session_${item.sessionId}`;
        localStorage.removeItem(key);
      });

      // Clear history list
      localStorage.removeItem(CHAT_HISTORY_KEY);
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  }
}

/**
 * Singleton instance
 */
let chatHistoryStorageInstance: ChatHistoryStorage | null = null;

/**
 * Gets the chat history storage instance
 */
export function getChatHistoryStorage(): ChatHistoryStorage {
  if (!chatHistoryStorageInstance) {
    chatHistoryStorageInstance = new ChatHistoryStorage();
  }
  return chatHistoryStorageInstance;
}
