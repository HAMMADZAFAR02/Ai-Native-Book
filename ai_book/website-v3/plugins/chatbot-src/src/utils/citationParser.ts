/**
 * Citation parser utility
 *
 * Parses citation markers in message content and extracts citation information.
 * Handles both inline citations [1] and citation metadata.
 */

import { Citation } from '../types';
import { REGEX_PATTERNS } from '../utils/constants';

/**
 * Parsed message with citations
 */
export interface ParsedMessage {
  text: string;
  citations: Citation[];
}

/**
 * Citation marker match
 */
interface CitationMatch {
  marker: string;
  index: number;
  citationNumber: number;
}

/**
 * Parses citation markers from message text
 *
 * @param text - Message text with citation markers like [1], [2]
 * @returns Array of citation matches
 */
export function parseCitationMarkers(text: string): CitationMatch[] {
  const matches: CitationMatch[] = [];
  const regex = new RegExp(REGEX_PATTERNS.CITATION_MARKER);
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    matches.push({
      marker: match[0],
      index: match.index,
      citationNumber: parseInt(match[1], 10),
    });
  }

  return matches;
}

/**
 * Replaces citation markers with clickable citation components
 * Returns text segments and citation positions for rendering
 *
 * @param text - Message text with citation markers
 * @param citations - Array of citation objects
 * @returns Array of text segments and citation indices
 */
export function splitTextWithCitations(
  text: string,
  citations: Citation[]
): Array<{ type: 'text' | 'citation'; content: string; citationIndex?: number }> {
  const segments: Array<{ type: 'text' | 'citation'; content: string; citationIndex?: number }> =
    [];
  const markers = parseCitationMarkers(text);

  if (markers.length === 0) {
    // No citations, return text as-is
    segments.push({ type: 'text', content: text });
    return segments;
  }

  let lastIndex = 0;

  for (const marker of markers) {
    // Add text before citation
    if (marker.index > lastIndex) {
      segments.push({
        type: 'text',
        content: text.substring(lastIndex, marker.index),
      });
    }

    // Add citation
    const citationIndex = marker.citationNumber - 1; // Convert to 0-based index
    if (citationIndex >= 0 && citationIndex < citations.length) {
      segments.push({
        type: 'citation',
        content: marker.marker,
        citationIndex,
      });
    } else {
      // Invalid citation number, treat as text
      segments.push({
        type: 'text',
        content: marker.marker,
      });
    }

    lastIndex = marker.index + marker.marker.length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    segments.push({
      type: 'text',
      content: text.substring(lastIndex),
    });
  }

  return segments;
}

/**
 * Extracts plain text from message content (removes citation markers)
 *
 * @param text - Message text with citation markers
 * @returns Plain text without markers
 */
export function extractPlainText(text: string): string {
  return text.replace(REGEX_PATTERNS.CITATION_MARKER, '').trim();
}

/**
 * Counts citations in message text
 *
 * @param text - Message text
 * @returns Number of citation markers found
 */
export function countCitations(text: string): number {
  const matches = text.match(REGEX_PATTERNS.CITATION_MARKER);
  return matches ? matches.length : 0;
}

/**
 * Validates that citation markers match citation array
 *
 * @param text - Message text
 * @param citations - Citation array
 * @returns Validation result
 */
export function validateCitationMarkers(
  text: string,
  citations: Citation[]
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  const markers = parseCitationMarkers(text);

  // Check if number of markers matches citations
  if (markers.length !== citations.length) {
    errors.push(
      `Citation count mismatch: ${markers.length} markers but ${citations.length} citations`
    );
  }

  // Check if citation numbers are sequential
  const numbers = markers.map((m) => m.citationNumber).sort((a, b) => a - b);
  for (let i = 0; i < numbers.length; i++) {
    if (numbers[i] !== i + 1) {
      errors.push(`Citation numbers are not sequential: expected ${i + 1}, found ${numbers[i]}`);
      break;
    }
  }

  // Check for duplicate citation numbers
  const uniqueNumbers = new Set(numbers);
  if (uniqueNumbers.size !== numbers.length) {
    errors.push('Duplicate citation numbers found');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Formats a citation for display
 *
 * @param citation - Citation object
 * @param index - Citation index (1-based)
 * @returns Formatted citation string
 */
export function formatCitation(citation: Citation, index: number): string {
  return `[${index}] ${citation.displayText}`;
}

/**
 * Gets citation by marker number
 *
 * @param markerNumber - Citation marker number (1-based)
 * @param citations - Array of citations
 * @returns Citation object or undefined
 */
export function getCitationByMarker(
  markerNumber: number,
  citations: Citation[]
): Citation | undefined {
  const index = markerNumber - 1;
  return citations[index];
}
