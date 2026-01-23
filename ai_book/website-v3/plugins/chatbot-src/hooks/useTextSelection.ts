/**
 * useTextSelection hook
 *
 * Detects text selection on the page and triggers callback when selection
 * exceeds the minimum word threshold (default: 10 words).
 *
 * Uses selectionchange event with debouncing to avoid excessive triggers.
 */

import { useEffect, useCallback, useRef } from 'react';
import { countWords, meetsWordThreshold, isValidSelectionLength } from '../utils/wordCounter';

/**
 * Selected text information
 */
export interface TextSelection {
  text: string;
  sourceUrl: string;
  wordCount: number;
}

/**
 * Hook options
 */
export interface UseTextSelectionOptions {
  /** Minimum words required to trigger callback (default: 10) */
  minWords?: number;
  /** Debounce delay in milliseconds (default: 300) */
  debounceMs?: number;
  /** Maximum character length for selection (default: 5000) */
  maxChars?: number;
  /** Whether the hook is enabled (default: true) */
  enabled?: boolean;
}

/**
 * Hook for detecting text selection on the page
 *
 * @param onTextSelected - Callback when valid text is selected
 * @param options - Configuration options
 */
export function useTextSelection(
  onTextSelected: (selection: TextSelection) => void,
  options: UseTextSelectionOptions = {}
): void {
  const {
    minWords = 10,
    debounceMs = 300,
    maxChars = 5000,
    enabled = true,
  } = options;

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSelectionRef = useRef<string>('');

  /**
   * Handles selection change event
   */
  const handleSelectionChange = useCallback(() => {
    // Clear existing debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Debounce the selection processing
    debounceTimerRef.current = setTimeout(() => {
      const selection = window.getSelection();

      if (!selection || selection.rangeCount === 0) {
        return;
      }

      const selectedText = selection.toString().trim();

      // Skip if no text selected or same as last selection
      if (!selectedText || selectedText === lastSelectionRef.current) {
        return;
      }

      // Validate selection length
      if (!isValidSelectionLength(selectedText, maxChars)) {
        if (selectedText.length > maxChars) {
          console.warn(`Selected text exceeds maximum length of ${maxChars} characters`);
        }
        return;
      }

      // Check word count threshold
      if (!meetsWordThreshold(selectedText, minWords)) {
        return;
      }

      // Update last selection
      lastSelectionRef.current = selectedText;

      // Get current page URL
      const sourceUrl = window.location.href;

      // Calculate word count
      const wordCount = countWords(selectedText);

      // Trigger callback
      onTextSelected({
        text: selectedText,
        sourceUrl,
        wordCount,
      });
    }, debounceMs);
  }, [onTextSelected, minWords, debounceMs, maxChars]);

  /**
   * Set up and clean up event listener
   */
  useEffect(() => {
    if (!enabled) {
      return;
    }

    // Add event listener
    document.addEventListener('selectionchange', handleSelectionChange);

    // Cleanup
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);

      // Clear any pending debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [enabled, handleSelectionChange]);

  /**
   * Reset last selection when hook is disabled
   */
  useEffect(() => {
    if (!enabled) {
      lastSelectionRef.current = '';
    }
  }, [enabled]);
}

/**
 * Hook return type for alternative API
 */
export interface UseTextSelectionReturn {
  currentSelection: TextSelection | null;
  clearSelection: () => void;
}

/**
 * Alternative hook API that returns current selection state
 *
 * @param options - Configuration options
 * @returns Current selection and clear function
 */
export function useTextSelectionState(
  options: UseTextSelectionOptions = {}
): UseTextSelectionReturn {
  const { useState } = require('react');
  const [currentSelection, setCurrentSelection] = useState<TextSelection | null>(null);

  const handleTextSelected = useCallback((selection: TextSelection) => {
    setCurrentSelection(selection);
  }, []);

  const clearSelection = useCallback(() => {
    setCurrentSelection(null);
    window.getSelection()?.removeAllRanges();
  }, []);

  useTextSelection(handleTextSelected, options);

  return {
    currentSelection,
    clearSelection,
  };
}
