/**
 * CitationLink component
 *
 * Renders a clickable citation link that navigates to the referenced book section.
 * Displays as a superscript number with hover tooltip.
 */

import React, { useState } from 'react';
import { Citation } from '../../types';
import { sanitizeCitationUrl, isSafeCitationUrl } from '../../validators/citationValidator';
import styles from './CitationLink.module.css';

export interface CitationLinkProps {
  citation: Citation;
  index: number;
  onClick?: (url: string) => void;
}

/**
 * CitationLink component
 */
export function CitationLink({ citation, index, onClick }: CitationLinkProps): JSX.Element {
  const [showTooltip, setShowTooltip] = useState(false);

  // Sanitize URL
  const sanitizedUrl = sanitizeCitationUrl(citation.targetUrl, citation.type);

  // Handle click
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();

    if (!sanitizedUrl || !isSafeCitationUrl(sanitizedUrl)) {
      console.error('Invalid or unsafe citation URL:', citation.targetUrl);
      return;
    }

    if (onClick) {
      onClick(sanitizedUrl);
    } else {
      // Default behavior: navigate to URL
      if (citation.type === 'internal') {
        // For internal links, use client-side navigation
        window.location.href = sanitizedUrl;
      } else {
        // For external links, open in new tab
        window.open(sanitizedUrl, '_blank', 'noopener,noreferrer');
      }
    }
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick(e as any);
    }
  };

  if (!sanitizedUrl) {
    // Invalid URL, render as plain text
    return <span className={styles.invalidCitation}>[{index}]</span>;
  }

  return (
    <span
      className={styles.citationWrapper}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <a
        href={sanitizedUrl}
        className={`${styles.citationLink} ${
          citation.type === 'external' ? styles.external : styles.internal
        }`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label={`Citation ${index}: ${citation.displayText}`}
        title={citation.displayText}
      >
        [{index}]
      </a>
      {showTooltip && (
        <span className={styles.tooltip} role="tooltip">
          {citation.displayText}
          {citation.type === 'external' && (
            <span className={styles.externalIcon} aria-label="External link">
              ↗
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export default CitationLink;
