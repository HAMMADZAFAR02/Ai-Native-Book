/**
 * Word counter utility
 *
 * Provides functions for counting words in text selections.
 * Used to determine if text selection should trigger chatbot opening.
 */

/**
 * Counts words in a text string
 *
 * @param text - Text to count words in
 * @returns Number of words
 */
export function countWords(text: string): number {
  if (!text || typeof text !== 'string') {
    return 0;
  }

  // Trim whitespace and split by whitespace
  const trimmed = text.trim();

  if (trimmed.length === 0) {
    return 0;
  }

  // Split by one or more whitespace characters
  const words = trimmed.split(/\s+/);

  return words.length;
}

/**
 * Checks if text meets minimum word count threshold
 *
 * @param text - Text to check
 * @param minWords - Minimum word count (default: 10)
 * @returns True if text meets threshold
 */
export function meetsWordThreshold(text: string, minWords: number = 10): boolean {
  return countWords(text) >= minWords;
}

/**
 * Validates that text is not too long for context
 *
 * @param text - Text to validate
 * @param maxChars - Maximum character count (default: 5000)
 * @returns True if text is within limits
 */
export function isValidSelectionLength(text: string, maxChars: number = 5000): boolean {
  return text.length > 0 && text.length <= maxChars;
}
