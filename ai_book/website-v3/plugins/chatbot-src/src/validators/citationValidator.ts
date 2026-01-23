/**
 * Citation validator
 *
 * Validates citation metadata and URLs to ensure they meet requirements
 * and are safe to render in the UI.
 */

import { Citation, CitationType } from '../types';
import { REGEX_PATTERNS } from '../utils/constants';

/**
 * Validation result for citations
 */
export interface CitationValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validates a citation object
 *
 * @param citation - Citation to validate
 * @returns Validation result
 */
export function validateCitation(citation: Partial<Citation>): CitationValidationResult {
  const errors: string[] = [];

  // Validate ID
  if (!citation.id || typeof citation.id !== 'string') {
    errors.push('Citation missing valid "id" field');
  }

  // Validate display text
  if (!citation.displayText || typeof citation.displayText !== 'string') {
    errors.push('Citation missing valid "displayText" field');
  } else if (citation.displayText.length === 0) {
    errors.push('Citation "displayText" cannot be empty');
  } else if (citation.displayText.length > 200) {
    errors.push('Citation "displayText" exceeds maximum length of 200 characters');
  }

  // Validate target URL
  if (!citation.targetUrl || typeof citation.targetUrl !== 'string') {
    errors.push('Citation missing valid "targetUrl" field');
  } else {
    const urlValidation = validateCitationUrl(citation.targetUrl, citation.type);
    if (!urlValidation.isValid) {
      errors.push(...urlValidation.errors);
    }
  }

  // Validate citation type
  if (!citation.type) {
    errors.push('Citation missing "type" field');
  } else if (citation.type !== 'internal' && citation.type !== 'external') {
    errors.push('Citation "type" must be "internal" or "external"');
  }

  // Validate position
  if (citation.position !== undefined) {
    if (typeof citation.position !== 'number') {
      errors.push('Citation "position" must be a number');
    } else if (citation.position < 0) {
      errors.push('Citation "position" must be non-negative');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates a citation URL
 *
 * @param url - URL to validate
 * @param type - Citation type (internal or external)
 * @returns Validation result
 */
export function validateCitationUrl(
  url: string,
  type?: CitationType
): CitationValidationResult {
  const errors: string[] = [];

  // Check if URL is empty
  if (!url || url.trim().length === 0) {
    errors.push('Citation URL cannot be empty');
    return { isValid: false, errors };
  }

  // For internal citations, validate relative path format
  if (type === 'internal') {
    // Internal URLs should start with / or be relative paths
    if (!url.startsWith('/') && !url.startsWith('./') && !url.startsWith('../')) {
      errors.push('Internal citation URL must be a relative path (starting with /, ./, or ../)');
    }

    // Check for hash fragments (allowed for internal links)
    if (url.includes('#')) {
      const [path, hash] = url.split('#');
      if (hash.length === 0) {
        errors.push('Internal citation URL has empty hash fragment');
      }
    }
  }

  // For external citations, validate full URL format
  if (type === 'external') {
    if (!REGEX_PATTERNS.URL.test(url)) {
      errors.push('External citation URL must be a valid HTTP/HTTPS URL');
    }

    try {
      const parsedUrl = new URL(url);

      // Only allow http and https protocols
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        errors.push('External citation URL must use HTTP or HTTPS protocol');
      }
    } catch (error) {
      errors.push('External citation URL is malformed');
    }
  }

  // Check for potentially dangerous URLs
  if (url.toLowerCase().includes('javascript:')) {
    errors.push('Citation URL cannot contain javascript: protocol');
  }

  if (url.toLowerCase().includes('data:')) {
    errors.push('Citation URL cannot contain data: protocol');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Sanitizes a citation URL to prevent XSS attacks
 *
 * @param url - URL to sanitize
 * @param type - Citation type
 * @returns Sanitized URL or null if invalid
 */
export function sanitizeCitationUrl(url: string, type: CitationType): string | null {
  const validation = validateCitationUrl(url, type);

  if (!validation.isValid) {
    console.warn('Invalid citation URL:', validation.errors);
    return null;
  }

  // Remove any whitespace
  let sanitized = url.trim();

  // For external URLs, ensure proper encoding
  if (type === 'external') {
    try {
      const parsed = new URL(sanitized);
      sanitized = parsed.href; // Use the normalized URL
    } catch {
      return null;
    }
  }

  return sanitized;
}

/**
 * Validates an array of citations
 *
 * @param citations - Array of citations to validate
 * @returns Validation result with details for each citation
 */
export function validateCitations(citations: Partial<Citation>[]): {
  isValid: boolean;
  errors: string[];
  invalidIndices: number[];
} {
  const errors: string[] = [];
  const invalidIndices: number[] = [];

  citations.forEach((citation, index) => {
    const result = validateCitation(citation);
    if (!result.isValid) {
      invalidIndices.push(index);
      errors.push(`Citation at index ${index}: ${result.errors.join(', ')}`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    invalidIndices,
  };
}

/**
 * Checks if a citation URL is safe to navigate to
 *
 * @param url - URL to check
 * @returns True if safe, false otherwise
 */
export function isSafeCitationUrl(url: string): boolean {
  // Check for dangerous protocols
  const dangerousProtocols = ['javascript:', 'data:', 'vbscript:', 'file:'];
  const lowerUrl = url.toLowerCase();

  for (const protocol of dangerousProtocols) {
    if (lowerUrl.includes(protocol)) {
      return false;
    }
  }

  return true;
}
