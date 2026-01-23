/**
 * ChatbotIcon component
 *
 * Floating action button that opens/closes the chatbot panel.
 * Displays in bottom-right corner with customizable position.
 */

import React, { useState } from 'react';
import { A11Y_LABELS } from '../../utils/constants';
import styles from './ChatbotIcon.module.css';

export interface ChatbotIconProps {
  isOpen: boolean;
  onClick: () => void;
  position?: 'bottom-right' | 'bottom-left';
  customColor?: string;
  unreadCount?: number;
}

/**
 * ChatbotIcon component
 */
export function ChatbotIcon({
  isOpen,
  onClick,
  position = 'bottom-right',
  customColor,
  unreadCount = 0,
}: ChatbotIconProps): JSX.Element {
  const [showRipple, setShowRipple] = useState(false);

  const handleClick = () => {
    // Show ripple effect
    setShowRipple(true);
    setTimeout(() => setShowRipple(false), 600);

    // Trigger onClick
    onClick();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const iconClassName = `${styles.chatbotIcon} ${isOpen ? styles.open : ''} ${
    position === 'bottom-left' ? styles.bottomLeft : ''
  }`;

  const customStyle = customColor ? { background: customColor } : undefined;

  return (
    <button
      className={iconClassName}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label={isOpen ? A11Y_LABELS.CLOSE_PANEL : A11Y_LABELS.CHATBOT_ICON}
      aria-expanded={isOpen}
      style={customStyle}
      type="button"
    >
      <div className={styles.iconContent}>
        {isOpen ? (
          // Close icon (X)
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
        ) : (
          // Chat icon
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </div>

      {/* Unread badge */}
      {!isOpen && unreadCount > 0 && (
        <span className={styles.badge} aria-label={`${unreadCount} unread messages`}>
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}

      {/* Ripple effect */}
      {showRipple && <span className={styles.ripple} />}
    </button>
  );
}

export default ChatbotIcon;
