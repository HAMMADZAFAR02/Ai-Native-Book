/**
 * UserMessage component
 *
 * Displays a message sent by the user with right-aligned styling.
 * Shows timestamp and context badge if applicable.
 */

import React from 'react';
import { Message, LanguageMode } from '../../types';
import styles from './UserMessage.module.css';

export interface UserMessageProps {
  message: Message;
  showTimestamp?: boolean;
  languageMode?: LanguageMode;
}

/**
 * Formats timestamp for display
 */
function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * UserMessage component
 */
export function UserMessage({
  message,
  showTimestamp = false,
  languageMode = 'en',
}: UserMessageProps): JSX.Element {
  const hasContext = message.context !== null;

  return (
    <div className={styles.userMessage} dir={languageMode === 'ur' ? 'rtl' : 'ltr'}>
      <div className={styles.messageContent}>
        <p className={styles.messageText}>{message.content}</p>
        {hasContext && (
          <span className={styles.contextBadge}>
            {languageMode === 'ur' ? 'سیاق و سباق کے ساتھ' : 'With context'}
          </span>
        )}
        {showTimestamp && (
          <span className={styles.timestamp}>{formatTimestamp(message.timestamp)}</span>
        )}
      </div>
    </div>
  );
}

export default UserMessage;
