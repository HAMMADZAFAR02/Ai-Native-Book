/**
 * useChatSession hook
 *
 * Manages chat session state with persistence to localStorage.
 */

import { useState, useCallback, useEffect } from 'react';
import { ChatSession, Message, LanguageMode } from '../types';
import { generateSessionId } from '../utils/uuidGenerator';
import { getSessionStorage } from '../services/sessionStorage';
import { DEFAULTS } from '../utils/constants';

/**
 * Hook return type
 */
export interface UseChatSessionReturn {
  session: ChatSession | null;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  clearSession: () => void;
  loadSession: () => void;
  setLanguageMode: (mode: LanguageMode) => void;
  loadSpecificSession: (sessionData: ChatSession) => void;
}

/**
 * Hook for managing chat session
 *
 * @param enablePersistence - Whether to persist session to localStorage
 * @returns Chat session utilities
 */
export function useChatSession(enablePersistence: boolean = true): UseChatSessionReturn {
  const [session, setSession] = useState<ChatSession | null>(null);
  const sessionStorage = getSessionStorage();

  /**
   * Loads session from storage on mount
   */
  useEffect(() => {
    if (enablePersistence) {
      loadSession();
    } else {
      // Create new session if persistence is disabled
      createNewSession();
    }
  }, [enablePersistence]);

  /**
   * Persists session to storage whenever it changes
   */
  useEffect(() => {
    if (session && enablePersistence) {
      try {
        sessionStorage.save(session);
      } catch (error) {
        console.error('Failed to persist session:', error);
      }
    }
  }, [session, enablePersistence]);

  /**
   * Creates a new session
   */
  const createNewSession = useCallback(() => {
    const newSession: ChatSession = {
      sessionId: generateSessionId(),
      createdAt: Date.now(),
      lastActivityAt: Date.now(),
      languageMode: DEFAULTS.LANGUAGE_MODE,
      messageCount: 0,
      messages: [],
    };
    setSession(newSession);
  }, []);

  /**
   * Loads session from storage
   */
  const loadSession = useCallback(() => {
    if (!enablePersistence) {
      createNewSession();
      return;
    }

    const loadedSession = sessionStorage.load();
    if (loadedSession) {
      setSession(loadedSession);
    } else {
      createNewSession();
    }
  }, [enablePersistence, createNewSession]);

  /**
   * Adds a message to the session
   */
  const addMessage = useCallback((message: Message) => {
    setSession((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        messages: [...prev.messages, message],
        messageCount: prev.messageCount + 1,
        lastActivityAt: Date.now(),
      };
    });
  }, []);

  /**
   * Updates a message in the session
   */
  const updateMessage = useCallback((id: string, updates: Partial<Message>) => {
    setSession((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        messages: prev.messages.map((msg) =>
          msg.id === id ? { ...msg, ...updates } : msg
        ),
        lastActivityAt: Date.now(),
      };
    });
  }, []);

  /**
   * Clears the current session and creates a new one
   */
  const clearSession = useCallback(() => {
    if (enablePersistence) {
      sessionStorage.clear();
    }
    createNewSession();
  }, [enablePersistence, createNewSession]);

  /**
   * Sets the language mode
   */
  const setLanguageMode = useCallback((mode: LanguageMode) => {
    setSession((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        languageMode: mode,
        lastActivityAt: Date.now(),
      };
    });
  }, []);

  /**
   * Loads a specific session directly (for history navigation)
   */
  const loadSpecificSession = useCallback((sessionData: ChatSession) => {
    // Clean up any streaming states in messages
    const cleanedMessages = sessionData.messages.map(msg => ({
      ...msg,
      isStreaming: false,
      status: msg.status === 'pending' ? 'complete' : msg.status,
    }));

    const cleanedSession = {
      ...sessionData,
      messages: cleanedMessages,
      lastActivityAt: Date.now(),
    };

    setSession(cleanedSession);

    // Save to storage
    if (enablePersistence) {
      try {
        sessionStorage.save(cleanedSession);
      } catch (error) {
        console.error('Failed to save loaded session:', error);
      }
    }
  }, [enablePersistence]);

  return {
    session,
    addMessage,
    updateMessage,
    clearSession,
    loadSession,
    setLanguageMode,
    loadSpecificSession,
  };
}
