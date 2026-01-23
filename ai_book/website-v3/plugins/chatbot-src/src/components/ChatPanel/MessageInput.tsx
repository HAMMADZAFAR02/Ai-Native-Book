/**
 * MessageInput component
 *
 * Text input area for composing and sending messages.
 * Supports Enter to send, Shift+Enter for new line, and character limit.
 */

import React, { useState, useRef, useEffect } from 'react';
import { LanguageMode } from '../../types';
import { VALIDATION_CONSTANTS, A11Y_LABELS, KEYBOARD_SHORTCUTS } from '../../utils/constants';
import styles from './MessageInput.module.css';

export interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder: string;
  disabled: boolean;
  languageMode: LanguageMode;
  maxLength?: number;
}

/**
 * MessageInput component
 */
export function MessageInput({
  value,
  onChange,
  onSend,
  placeholder,
  disabled,
  languageMode,
  maxLength = VALIDATION_CONSTANTS.MAX_MESSAGE_LENGTH,
}: MessageInputProps): JSX.Element {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Auto-resize textarea based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [value]);

  // Focus textarea when component mounts
  useEffect(() => {
    if (textareaRef.current && !disabled) {
      textareaRef.current.focus();
    }
  }, [disabled]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Send on Enter (without Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !disabled) {
        onSend();
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= maxLength) {
      onChange(newValue);
    }
  };

  const handleSendClick = () => {
    if (value.trim() && !disabled) {
      onSend();
    }
  };

  const remainingChars = maxLength - value.length;
  const isNearLimit = remainingChars < 100;
  const canSend = value.trim().length > 0 && !disabled;

  return (
    <div className={styles.messageInput} dir={languageMode === 'ur' ? 'rtl' : 'ltr'}>
      <div className={`${styles.inputWrapper} ${isFocused ? styles.focused : ''}`}>
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={A11Y_LABELS.MESSAGE_INPUT}
          aria-describedby="char-count"
          rows={1}
        />
        <button
          className={`${styles.sendButton} ${canSend ? styles.active : ''}`}
          onClick={handleSendClick}
          disabled={!canSend}
          aria-label={A11Y_LABELS.SEND_MESSAGE}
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
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>

      <div className={styles.footer}>
        <span className={styles.hint}>
          {languageMode === 'ur'
            ? `${KEYBOARD_SHORTCUTS.SEND_MESSAGE} بھیجنے کے لیے`
            : `${KEYBOARD_SHORTCUTS.SEND_MESSAGE} to send`}
        </span>
        {isNearLimit && (
          <span
            id="char-count"
            className={`${styles.charCount} ${remainingChars < 0 ? styles.exceeded : ''}`}
            aria-live="polite"
          >
            {remainingChars} {languageMode === 'ur' ? 'حروف باقی' : 'chars left'}
          </span>
        )}
      </div>
    </div>
  );
}

export default MessageInput;
