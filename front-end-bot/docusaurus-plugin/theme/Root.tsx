/**
 * Root layout wrapper that injects the chatbot into every page
 *
 * This component wraps the entire Docusaurus site and adds the chatbot UI.
 * It's automatically used by Docusaurus when placed in the theme directory.
 */

import React from 'react';
import ChatbotWrapper from './ChatbotWrapper';

/**
 * Root component that wraps all pages
 *
 * @param props - Component props including children
 */
export default function Root({ children }: { children: React.ReactNode }): JSX.Element {
  return (
    <>
      {children}
      <ChatbotWrapper />
    </>
  );
}
