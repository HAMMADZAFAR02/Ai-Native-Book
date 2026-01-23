/**
 * ChatHistory component
 *
 * Displays chat history sidebar with list of previous conversations.
 */

import React, { useState } from 'react';
import { ChatHistoryItem } from '../../services/chatHistoryStorage';
import styles from './ChatHistory.module.css';

export interface ChatHistoryProps {
  isOpen: boolean;
  history: ChatHistoryItem[];
  currentSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onNewChat: () => void;
  onClose: () => void;
  languageMode: 'en' | 'ur';
}

/**
 * ChatHistory component
 */
export function ChatHistory({
  isOpen,
  history,
  currentSessionId,
  onSelectSession,
  onDeleteSession,
  onNewChat,
  onClose,
  languageMode,
}: ChatHistoryProps): JSX.Element | null {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const handleDelete = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deleteConfirm === sessionId) {
      onDeleteSession(sessionId);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(sessionId);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const formatTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return languageMode === 'ur' ? 'ابھی' : 'Just now';
    if (minutes < 60) return languageMode === 'ur' ? `${minutes} منٹ پہلے` : `${minutes}m ago`;
    if (hours < 24) return languageMode === 'ur' ? `${hours} گھنٹے پہلے` : `${hours}h ago`;
    if (days < 7) return languageMode === 'ur' ? `${days} دن پہلے` : `${days}d ago`;

    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };

  return (
    <>
      {/* Backdrop for mobile */}
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />

      {/* Sidebar */}
      <div
        className={styles.sidebar}
        role="complementary"
        aria-label="Chat History"
        dir={languageMode === 'ur' ? 'rtl' : 'ltr'}
      >
        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>
            {languageMode === 'ur' ? 'چیٹ ہسٹری' : 'Chat History'}
          </h2>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close history"
            type="button"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* New Chat Button */}
        <div className={styles.newChatContainer}>
          <button
            className={styles.newChatButton}
            onClick={onNewChat}
            type="button"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>{languageMode === 'ur' ? 'نئی چیٹ' : 'New Chat'}</span>
          </button>
        </div>

        {/* History List */}
        <div className={styles.historyList}>
          {history.length === 0 ? (
            <div className={styles.emptyState}>
              <p>{languageMode === 'ur' ? 'کوئی چیٹ نہیں' : 'No chat history'}</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.sessionId}
                className={`${styles.historyItem} ${
                  item.sessionId === currentSessionId ? styles.active : ''
                }`}
                onClick={() => onSelectSession(item.sessionId)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    onSelectSession(item.sessionId);
                  }
                }}
              >
                <div className={styles.itemContent}>
                  <div className={styles.itemTitle}>{item.title}</div>
                  <div className={styles.itemPreview}>{item.preview}</div>
                  <div className={styles.itemMeta}>
                    <span className={styles.itemTime}>{formatTime(item.lastMessageTime)}</span>
                    <span className={styles.itemCount}>
                      {item.messageCount} {languageMode === 'ur' ? 'پیغامات' : 'messages'}
                    </span>
                  </div>
                </div>
                <button
                  className={styles.deleteButton}
                  onClick={(e) => handleDelete(item.sessionId, e)}
                  aria-label="Delete chat"
                  type="button"
                  title={deleteConfirm === item.sessionId
                    ? (languageMode === 'ur' ? 'تصدیق کریں' : 'Confirm delete')
                    : (languageMode === 'ur' ? 'حذف کریں' : 'Delete')
                  }
                >
                  {deleteConfirm === item.sessionId ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  )}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

export default ChatHistory;
