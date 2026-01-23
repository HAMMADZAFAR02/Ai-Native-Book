/**
 * Session storage service
 *
 * Manages persistence of chat sessions to localStorage with TTL support.
 */

import { ChatSession, ErrorCode, ChatbotError } from '../types';
import { STORAGE_KEYS, VALIDATION_CONSTANTS } from '../utils/constants';
import { isLocalStorageAvailable, getLocalStorageItem, setLocalStorageItem, removeLocalStorageItem } from '../utils/clientOnly';

/**
 * Session storage service class
 */
export class SessionStorage {
  /**
   * Saves a session to localStorage
   *
   * @param session - Session to save
   */
  save(session: ChatSession): void {
    if (!isLocalStorageAvailable()) {
      console.warn('localStorage is not available, session will not be persisted');
      return;
    }

    try {
      // Check if session has expired
      const now = Date.now();
      const age = now - session.createdAt;
      if (age > VALIDATION_CONSTANTS.SESSION_TTL_MS) {
        console.warn('Session has expired, not saving');
        return;
      }

      // Limit message count to prevent storage overflow
      const limitedSession = {
        ...session,
        messages: session.messages.slice(-VALIDATION_CONSTANTS.MAX_MESSAGES),
        messageCount: Math.min(session.messageCount, VALIDATION_CONSTANTS.MAX_MESSAGES),
      };

      const serialized = JSON.stringify(limitedSession);
      setLocalStorageItem(STORAGE_KEYS.SESSION, serialized);
    } catch (error) {
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        throw new ChatbotError(
          ErrorCode.STORAGE_QUOTA_EXCEEDED,
          'Storage quota exceeded',
          { error }
        );
      }
      console.error('Failed to save session:', error);
    }
  }

  /**
   * Loads a session from localStorage
   *
   * @returns Loaded session or null if not found/expired
   */
  load(): ChatSession | null {
    if (!isLocalStorageAvailable()) {
      return null;
    }

    try {
      const serialized = getLocalStorageItem(STORAGE_KEYS.SESSION);
      if (!serialized) {
        return null;
      }

      const session: ChatSession = JSON.parse(serialized);

      // Check if session has expired
      const now = Date.now();
      const age = now - session.createdAt;
      if (age > VALIDATION_CONSTANTS.SESSION_TTL_MS) {
        console.log('Session expired, clearing');
        this.clear();
        return null;
      }

      return session;
    } catch (error) {
      console.error('Failed to load session:', error);
      this.clear();
      return null;
    }
  }

  /**
   * Clears the stored session
   */
  clear(): void {
    if (!isLocalStorageAvailable()) {
      return;
    }

    try {
      removeLocalStorageItem(STORAGE_KEYS.SESSION);
    } catch (error) {
      console.error('Failed to clear session:', error);
    }
  }

  /**
   * Checks if a session exists in storage
   *
   * @returns True if session exists
   */
  exists(): boolean {
    if (!isLocalStorageAvailable()) {
      return false;
    }

    const serialized = getLocalStorageItem(STORAGE_KEYS.SESSION);
    return serialized !== null;
  }

  /**
   * Gets session age in milliseconds
   *
   * @returns Age in ms or null if no session
   */
  getSessionAge(): number | null {
    const session = this.load();
    if (!session) {
      return null;
    }

    return Date.now() - session.createdAt;
  }

  /**
   * Gets time until session expires
   *
   * @returns Time in ms or null if no session
   */
  getTimeUntilExpiry(): number | null {
    const age = this.getSessionAge();
    if (age === null) {
      return null;
    }

    const remaining = VALIDATION_CONSTANTS.SESSION_TTL_MS - age;
    return Math.max(0, remaining);
  }
}

/**
 * Singleton instance of the session storage service
 */
let sessionStorageInstance: SessionStorage | null = null;

/**
 * Gets the session storage instance
 *
 * @returns SessionStorage instance
 */
export function getSessionStorage(): SessionStorage {
  if (!sessionStorageInstance) {
    sessionStorageInstance = new SessionStorage();
  }
  return sessionStorageInstance;
}

/**
 * Resets the session storage instance (useful for testing)
 */
export function resetSessionStorage(): void {
  sessionStorageInstance = null;
}
