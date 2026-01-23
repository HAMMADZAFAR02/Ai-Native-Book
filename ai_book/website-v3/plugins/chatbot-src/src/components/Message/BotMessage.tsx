/**
 * BotMessage component
 *
 * Displays a message from the bot with left-aligned styling.
 * Supports streaming cursor, citations, and error states.
 */

import React from 'react';
import { Message, LanguageMode } from '../../types';
import { splitTextWithCitations } from '../../utils/citationParser';
import { CitationLink } from './CitationLink';
import { UI_CONSTANTS } from '../../utils/constants';
import styles from './BotMessage.module.css';

export interface BotMessageProps {
  message: Message;
  showTimestamp?: boolean;
  languageMode?: LanguageMode;
  onCitationClick?: (url: string) => void;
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
 * BotMessage component
 */
export function BotMessage({
  message,
  showTimestamp = false,
  languageMode = 'en',
  onCitationClick,
}: BotMessageProps): JSX.Element {
  const isError = message.status === 'error';
  const isStreaming = message.isStreaming;
  const hasCitations = message.citations.length > 0;

  // Split text with citations for rendering
  const segments = hasCitations
    ? splitTextWithCitations(message.content, message.citations)
    : [{ type: 'text' as const, content: message.content }];

  return (
    <div className={styles.botMessage} dir={languageMode === 'ur' ? 'rtl' : 'ltr'}>
      <div className={styles.messageContent}>
        <div className={`${styles.messageText} ${isError ? styles.errorMessage : ''}`}>
          {isError ? (
            <span>
              {languageMode === 'ur'
                ? 'پیغام بھیجنے میں خرابی'
                : 'Failed to send message'}
            </span>
          ) : (
            <>
              {segments.map((segment, index) => {
                if (segment.type === 'text') {
                  return <span key={index}>{segment.content}</span>;
                } else if (segment.type === 'citation' && segment.citationIndex !== undefined) {
                  const citation = message.citations[segment.citationIndex];
                  return (
                    <CitationLink
                      key={`citation-${index}`}
                      citation={citation}
                      index={segment.citationIndex + 1}
                      onClick={onCitationClick}
                    />
                  );
                }
                return null;
              })}
              {isStreaming && (
                <span className={styles.streamingCursor} aria-live="polite" aria-label="Typing">
                  {UI_CONSTANTS.STREAMING_CURSOR}
                </span>
              )}
            </>
          )}
        </div>

        {showTimestamp && (
          <span className={styles.timestamp}>{formatTimestamp(message.timestamp)}</span>
        )}
      </div>
    </div>
  );
}

export default BotMessage;
