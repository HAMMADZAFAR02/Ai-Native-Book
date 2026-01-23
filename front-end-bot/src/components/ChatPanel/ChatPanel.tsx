/**
 * ChatPanel component
 *
 * Main chat interface panel with header, message list, and input.
 * Slides in from right on desktop, bottom on mobile.
 */

import React from 'react';
import { ChatSession, LanguageMode, SafetyWarning } from '../../types';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { A11Y_LABELS, DEFAULTS } from '../../utils/constants';
import styles from './ChatPanel.module.css';

export interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  session: ChatSession | null;
  isStreaming: boolean;
  inputValue: string;
  onInputChange: (value: string) => void;
  onSendMessage: () => void;
  languageMode: LanguageMode;
  onLanguageToggle?: () => void;
  canSend: boolean;
  cooldownSeconds?: number;
  activeWarning?: SafetyWarning | null;
  onAcknowledgeWarning?: () => void;
  onNewConversation?: () => void;
  onCitationClick?: (url: string) => void;
  onToggleHistory?: () => void;
}

/**
 * ChatPanel component
 */
export function ChatPanel({
  isOpen,
  onClose,
  session,
  isStreaming,
  inputValue,
  onInputChange,
  onSendMessage,
  languageMode,
  onLanguageToggle,
  canSend,
  cooldownSeconds = 0,
  onNewConversation,
  onCitationClick,
  onToggleHistory,
}: ChatPanelProps): JSX.Element | null {
  if (!isOpen) {
    return null;
  }

  const messages = session?.messages || [];
  const placeholder =
    languageMode === 'ur' ? DEFAULTS.PLACEHOLDER_UR : DEFAULTS.PLACEHOLDER_EN;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />

      {/* Panel */}
      <div
        className={styles.chatPanel}
        role="dialog"
        aria-modal="true"
        aria-label="Chatbot"
        onKeyDown={handleKeyDown}
        dir={languageMode === 'ur' ? 'rtl' : 'ltr'}
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h2 className={styles.title}>
              {languageMode === 'ur' ? 'چیٹ بوٹ' : 'AI Assistant'}
            </h2>
            <div className={styles.headerActions}>
              {onToggleHistory && (
                <button
                  className={styles.iconButton}
                  onClick={onToggleHistory}
                  aria-label="Toggle chat history"
                  title={languageMode === 'ur' ? 'چیٹ ہسٹری' : 'Chat History'}
                  type="button"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </button>
              )}
              {onLanguageToggle && (
                <button
                  className={styles.iconButton}
                  onClick={onLanguageToggle}
                  aria-label={A11Y_LABELS.LANGUAGE_TOGGLE}
                  title={languageMode === 'en' ? 'Switch to Urdu' : 'Switch to English'}
                  type="button"
                >
                  <span className={styles.languageIcon}>
                    {languageMode === 'en' ? 'اردو' : 'EN'}
                  </span>
                </button>
              )}
              {onNewConversation && (
                <button
                  className={styles.iconButton}
                  onClick={onNewConversation}
                  aria-label={A11Y_LABELS.NEW_CONVERSATION}
                  title={languageMode === 'ur' ? 'نئی گفتگو' : 'New conversation'}
                  type="button"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
              )}
              <button
                className={styles.closeButton}
                onClick={onClose}
                aria-label={A11Y_LABELS.CLOSE_PANEL}
                type="button"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className={styles.body}>
          <MessageList
            messages={messages}
            languageMode={languageMode}
            showTimestamps={false}
            onCitationClick={onCitationClick}
          />
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          {cooldownSeconds > 0 && (
            <div className={styles.cooldownBanner}>
              {languageMode === 'ur'
                ? `براہ کرم ${cooldownSeconds} سیکنڈ انتظار کریں`
                : `Please wait ${cooldownSeconds}s before sending another message`}
            </div>
          )}
          <MessageInput
            value={inputValue}
            onChange={onInputChange}
            onSend={onSendMessage}
            placeholder={placeholder}
            disabled={!canSend || isStreaming || cooldownSeconds > 0}
            languageMode={languageMode}
          />
        </div>
      </div>
    </>
  );
}

export default ChatPanel;
