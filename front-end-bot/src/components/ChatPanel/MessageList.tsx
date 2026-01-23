/**
 * MessageList component
 *
 * Scrollable container for displaying chat messages.
 * Supports auto-scroll to bottom and ARIA live region for accessibility.
 */

import React, { useEffect, useRef } from 'react';
import { Message, LanguageMode } from '../../types';
import { UserMessage } from '../Message/UserMessage';
import { BotMessage } from '../Message/BotMessage';
import { A11Y_LABELS, UI_CONSTANTS } from '../../utils/constants';
import styles from './MessageList.module.css';

export interface MessageListProps {
  messages: Message[];
  languageMode: LanguageMode;
  showTimestamps?: boolean;
  onCitationClick?: (url: string) => void;
}

/**
 * MessageList component
 */
export function MessageList({
  messages,
  languageMode,
  showTimestamps = false,
  onCitationClick,
}: MessageListProps): JSX.Element {
  const listRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (lastMessageRef.current) {
      lastMessageRef.current.scrollIntoView({
        behavior: UI_CONSTANTS.MESSAGE_SCROLL_BEHAVIOR,
        block: 'end',
      });
    }
  }, [messages]);

  // Scroll to bottom on mount
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, []);

  if (messages.length === 0) {
    return (
      <div className={styles.emptyState} dir={languageMode === 'ur' ? 'rtl' : 'ltr'}>
        <div className={styles.emptyIcon}>💬</div>
        <h3 className={styles.welcomeTitle}>
          {languageMode === 'ur'
            ? 'خوش آمدید!'
            : 'Welcome!'}
        </h3>
        <p className={styles.welcomeText}>
          {languageMode === 'ur'
            ? 'میں آپ کی کتاب کے بارے میں سوالات کا جواب دینے میں مدد کر سکتا ہوں'
            : 'I can help you with questions about the Physical AI & Humanoid Robotics book.'}
        </p>
        <div className={styles.exampleQuestions}>
          <p className={styles.exampleTitle}>
            {languageMode === 'ur' ? 'مثال کے سوالات:' : 'Try asking:'}
          </p>
          <ul className={styles.exampleList}>
            <li>{languageMode === 'ur' ? 'Physical AI کیا ہے؟' : 'What is Physical AI?'}</li>
            <li>{languageMode === 'ur' ? 'ROS2 کی وضاحت کریں' : 'Explain ROS2 architecture'}</li>
            <li>{languageMode === 'ur' ? 'Isaac Sim کیسے کام کرتا ہے؟' : 'How does Isaac Sim work?'}</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      className={styles.messageList}
      role="log"
      aria-label={A11Y_LABELS.MESSAGE_LIST}
      aria-live="polite"
      aria-atomic="false"
    >
      {messages.map((message, index) => {
        const isLastMessage = index === messages.length - 1;

        return (
          <div
            key={message.id}
            ref={isLastMessage ? lastMessageRef : null}
            className={styles.messageWrapper}
          >
            {message.sender === 'user' ? (
              <UserMessage
                message={message}
                showTimestamp={showTimestamps}
                languageMode={languageMode}
              />
            ) : (
              <BotMessage
                message={message}
                showTimestamp={showTimestamps}
                languageMode={languageMode}
                onCitationClick={onCitationClick}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default MessageList;
