/**
 * Main Chatbot component
 *
 * Integrates all chatbot functionality including icon, panel, messaging,
 * and state management.
 */

import React, { useState, useCallback, useEffect } from 'react';
import { ChatbotPluginConfig, Message, SendMessageRequest, SafetyWarning, ChatSession } from '../types';
import { ChatbotIcon } from './ChatbotIcon/ChatbotIcon';
import { ChatPanel } from './ChatPanel/ChatPanel';
import { ChatHistory } from './ChatHistory/ChatHistory';
import { useChatSession } from '../hooks/useChatSession';
import { useStreamingResponse } from '../hooks/useStreamingResponse';
import { useRateLimiter } from '../hooks/useRateLimiter';
import { useTextSelection, TextSelection } from '../hooks/useTextSelection';
import { loadConfig } from '../config/envConfig';
import { generateMessageId, generateSessionId } from '../utils/uuidGenerator';
import { checkHealth } from '../services/healthCheck';
import { getChatHistoryStorage, ChatHistoryItem } from '../services/chatHistoryStorage';
import { isGreeting, getGreetingResponse } from '../utils/greetingDetector';
import { DEFAULTS } from '../utils/constants';

export interface ChatbotProps {
  config: ChatbotPluginConfig;
}

/**
 * Main Chatbot component
 */
export function Chatbot({ config }: ChatbotProps): JSX.Element {
  // Load configuration
  useEffect(() => {
    loadConfig(config);
  }, [config]);

  // State management
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [activeWarning, setActiveWarning] = useState<SafetyWarning | null>(null);
  const [isBackendHealthy, setIsBackendHealthy] = useState(true);
  const [selectedContext, setSelectedContext] = useState<TextSelection | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);

  const chatHistoryStorage = getChatHistoryStorage();

  // Hooks
  const { session, addMessage, updateMessage, clearSession, loadSession, setLanguageMode, loadSpecificSession } = useChatSession(
    config.enableUrdu !== false
  );
  const { isStreaming, streamMessage, cancelStream } = useStreamingResponse();
  const { canSend, cooldownSeconds, recordSend } = useRateLimiter();

  // Check backend health on mount
  useEffect(() => {
    checkHealth().then((result) => {
      setIsBackendHealthy(result.isHealthy);
      if (!result.isHealthy) {
        console.warn('Backend health check failed:', result.error);
      }
    });
  }, []);

  // Load chat history on mount
  useEffect(() => {
    loadChatHistory();
  }, []);

  // Save session to history when messages change
  useEffect(() => {
    if (session && session.messages.length > 0) {
      chatHistoryStorage.saveSession(session);
      loadChatHistory();
    }
  }, [session?.messages]);

  /**
   * Handles text selection on the page
   */
  const handleTextSelected = useCallback((selection: TextSelection) => {
    // Store the selected context
    setSelectedContext(selection);

    // Open the chat panel
    setIsPanelOpen(true);
  }, []);

  // Set up text selection listener
  useTextSelection(handleTextSelected, {
    minWords: 10,
    debounceMs: 300,
    maxChars: 5000,
    enabled: true,
  });

  /**
   * Loads chat history from storage
   */
  const loadChatHistory = useCallback(() => {
    const history = chatHistoryStorage.getHistory();
    setChatHistory(history);
  }, []);

  /**
   * Handles opening the panel
   */
  const handleOpenPanel = useCallback(() => {
    setIsPanelOpen(true);

    // Clean up any stuck streaming states when opening panel
    if (session && !isStreaming) {
      const hasStuckStreaming = session.messages.some(msg => msg.isStreaming);
      if (hasStuckStreaming) {
        // Fix any messages stuck in streaming state
        session.messages.forEach(msg => {
          if (msg.isStreaming) {
            updateMessage(msg.id, {
              isStreaming: false,
              status: msg.content ? 'complete' : 'error',
            });
          }
        });
      }
    }
  }, [session, isStreaming, updateMessage]);

  /**
   * Handles closing the panel
   */
  const handleClosePanel = useCallback(() => {
    setIsPanelOpen(false);
    // Don't cancel stream - let it complete in background
    // User can reopen to see completed message
  }, []);

  /**
   * Handles toggling the panel
   */
  const handleTogglePanel = useCallback(() => {
    if (isPanelOpen) {
      handleClosePanel();
    } else {
      handleOpenPanel();
    }
  }, [isPanelOpen, handleOpenPanel, handleClosePanel]);

  /**
   * Handles language toggle
   */
  const handleLanguageToggle = useCallback(() => {
    if (!session) return;
    const newMode = session.languageMode === 'en' ? 'ur' : 'en';
    setLanguageMode(newMode);
  }, [session, setLanguageMode]);

  /**
   * Handles sending a message
   */
  const handleSendMessage = useCallback(async () => {
    if (!session || !inputValue.trim() || !canSend || isStreaming) {
      return;
    }

    const messageText = inputValue.trim();
    setInputValue('');

    // Record rate limit
    recordSend();

    // Create user message
    const userMessage: Message = {
      id: generateMessageId(),
      sender: 'user',
      content: messageText,
      timestamp: Date.now(),
      citations: [],
      context: null,
      isStreaming: false,
      status: 'complete',
    };

    addMessage(userMessage);

    // Check if message is a greeting
    if (isGreeting(messageText)) {
      // Respond with helpful greeting message locally
      const greetingResponse = getGreetingResponse(session.languageMode);
      const botMessage: Message = {
        id: generateMessageId(),
        sender: 'bot',
        content: greetingResponse,
        timestamp: Date.now(),
        citations: [],
        context: null,
        isStreaming: false,
        status: 'complete',
      };
      addMessage(botMessage);
      return;
    }

    // Create bot message placeholder
    const botMessageId = generateMessageId();
    const botMessage: Message = {
      id: botMessageId,
      sender: 'bot',
      content: '',
      timestamp: Date.now(),
      citations: [],
      context: null,
      isStreaming: true,
      status: 'pending',
    };

    addMessage(botMessage);

    // Prepare request with optional context
    const request: SendMessageRequest = {
      sessionId: session.sessionId,
      message: messageText,
      languageMode: session.languageMode,
      context: selectedContext ? {
        selectedText: selectedContext.text,
        sourceUrl: selectedContext.sourceUrl,
      } : undefined,
    };

    // Clear selected context after using it
    setSelectedContext(null);

    // Stream response
    try {
      await streamMessage(
        request,
        (updates) => {
          updateMessage(botMessageId, updates);
        },
        (warning) => {
          setActiveWarning(warning);
        }
      );
    } catch (error) {
      console.error('Failed to stream message:', error);
      updateMessage(botMessageId, {
        content: session.languageMode === 'ur'
          ? 'پیغام بھیجنے میں خرابی'
          : 'Failed to send message',
        isStreaming: false,
        status: 'error',
      });
    }
  }, [
    session,
    inputValue,
    canSend,
    isStreaming,
    recordSend,
    addMessage,
    updateMessage,
    streamMessage,
  ]);

  /**
   * Handles starting a new conversation
   */
  const handleNewConversation = useCallback(() => {
    if (isStreaming) {
      cancelStream();
    }
    clearSession();
    setInputValue('');
    setActiveWarning(null);
    setSelectedContext(null);

    // Ensure chatbot panel is open for new conversation
    setIsPanelOpen(true);
    // Keep history sidebar open
  }, [isStreaming, cancelStream, clearSession]);

  /**
   * Handles toggling history sidebar
   */
  const handleToggleHistory = useCallback(() => {
    setIsHistoryOpen(prev => !prev);
    // Ensure chatbot panel stays open when toggling history
    if (!isPanelOpen) {
      setIsPanelOpen(true);
    }
  }, [isPanelOpen]);

  /**
   * Handles selecting a session from history
   */
  const handleSelectSession = useCallback((sessionId: string) => {
    const loadedSession = chatHistoryStorage.loadSession(sessionId);
    if (loadedSession) {
      // Cancel any ongoing streaming
      if (isStreaming) {
        cancelStream();
      }

      // Clear input and warnings
      setInputValue('');
      setActiveWarning(null);
      setSelectedContext(null);

      // Load the session directly with cleaned state
      loadSpecificSession(loadedSession);

      // Ensure chatbot panel is open
      setIsPanelOpen(true);
    }
    // Keep history sidebar open so user can see both panels
  }, [isStreaming, cancelStream, loadSpecificSession]);

  /**
   * Handles deleting a session from history
   */
  const handleDeleteSession = useCallback((sessionId: string) => {
    chatHistoryStorage.deleteSession(sessionId);
    loadChatHistory();

    // If deleted session is current, create new session
    if (session?.sessionId === sessionId) {
      handleNewConversation();
    }
  }, [session, loadChatHistory, handleNewConversation]);

  /**
   * Handles citation clicks
   */
  const handleCitationClick = useCallback((url: string) => {
    // Navigate to the citation URL
    window.location.href = url;
  }, []);

  /**
   * Handles keyboard shortcuts
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Alt+C or Cmd+K to open panel
      if ((e.altKey && e.key === 'c') || (e.metaKey && e.key === 'k')) {
        e.preventDefault();
        handleOpenPanel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleOpenPanel]);

  if (!session) {
    return <></>;
  }

  return (
    <>
      <ChatbotIcon
        isOpen={isPanelOpen}
        onClick={handleTogglePanel}
        position={config.customStyles?.iconPosition || DEFAULTS.ICON_POSITION}
        customColor={config.customStyles?.primaryColor}
      />

      <ChatHistory
        isOpen={isHistoryOpen}
        history={chatHistory}
        currentSessionId={session?.sessionId || null}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        onNewChat={handleNewConversation}
        onClose={() => setIsHistoryOpen(false)}
        languageMode={session?.languageMode || 'en'}
      />

      <ChatPanel
        isOpen={isPanelOpen}
        onClose={handleClosePanel}
        session={session}
        isStreaming={isStreaming}
        inputValue={inputValue}
        onInputChange={setInputValue}
        onSendMessage={handleSendMessage}
        languageMode={session.languageMode}
        onLanguageToggle={config.enableUrdu !== false ? handleLanguageToggle : undefined}
        canSend={canSend && isBackendHealthy}
        cooldownSeconds={cooldownSeconds}
        activeWarning={activeWarning}
        onNewConversation={handleNewConversation}
        onCitationClick={handleCitationClick}
        onToggleHistory={handleToggleHistory}
      />
    </>
  );
}

export default Chatbot;
