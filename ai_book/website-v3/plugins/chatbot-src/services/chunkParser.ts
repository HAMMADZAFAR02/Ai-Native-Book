/**
 * Streaming chunk parser
 *
 * Parses Server-Sent Events (SSE) or newline-delimited JSON chunks
 * from the backend streaming API and validates their structure.
 */

import {
  StreamChunk,
  TokenChunk,
  CitationChunk,
  WarningChunk,
  CompleteChunk,
  ErrorChunk,
  CitationType,
  WarningType,
  ErrorCode,
  ChatbotError,
} from '../types';

/**
 * Parses a raw chunk string into a StreamChunk object
 *
 * @param rawChunk - Raw string from the stream
 * @returns Parsed StreamChunk or null if invalid
 */
export function parseChunk(rawChunk: string): StreamChunk | null {
  try {
    // Remove SSE data: prefix if present
    const cleanChunk = rawChunk.replace(/^data:\s*/, '').trim();

    // Skip empty chunks or SSE comments
    if (!cleanChunk || cleanChunk.startsWith(':')) {
      return null;
    }

    // Parse JSON
    const parsed = JSON.parse(cleanChunk);

    // Validate chunk structure
    if (!parsed || typeof parsed !== 'object') {
      throw new ChatbotError(
        ErrorCode.MALFORMED_RESPONSE,
        'Chunk is not a valid object'
      );
    }

    if (!parsed.type || typeof parsed.type !== 'string') {
      throw new ChatbotError(
        ErrorCode.MALFORMED_RESPONSE,
        'Chunk missing required "type" field'
      );
    }

    // Validate and return typed chunk
    switch (parsed.type) {
      case 'token':
        return validateTokenChunk(parsed);
      case 'citation':
        return validateCitationChunk(parsed);
      case 'warning':
        return validateWarningChunk(parsed);
      case 'complete':
        return validateCompleteChunk(parsed);
      case 'error':
        return validateErrorChunk(parsed);
      default:
        console.warn(`Unknown chunk type: ${parsed.type}`);
        return null;
    }
  } catch (error) {
    if (error instanceof ChatbotError) {
      throw error;
    }
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      `Failed to parse chunk: ${error instanceof Error ? error.message : 'Unknown error'}`,
      { rawChunk, error }
    );
  }
}

/**
 * Validates a token chunk
 */
function validateTokenChunk(parsed: any): TokenChunk {
  if (typeof parsed.content !== 'string') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Token chunk missing valid "content" field'
    );
  }

  return {
    type: 'token',
    content: parsed.content,
  };
}

/**
 * Validates a citation chunk
 */
function validateCitationChunk(parsed: any): CitationChunk {
  if (typeof parsed.content !== 'string') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Citation chunk missing valid "content" field'
    );
  }

  if (!parsed.metadata || typeof parsed.metadata !== 'object') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Citation chunk missing valid "metadata" field'
    );
  }

  if (typeof parsed.metadata.targetUrl !== 'string') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Citation chunk missing valid "metadata.targetUrl" field'
    );
  }

  const citationType = parsed.metadata.citationType as CitationType;
  if (citationType !== 'internal' && citationType !== 'external') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Citation chunk has invalid "metadata.citationType" (must be "internal" or "external")'
    );
  }

  return {
    type: 'citation',
    content: parsed.content,
    metadata: {
      targetUrl: parsed.metadata.targetUrl,
      citationType,
    },
  };
}

/**
 * Validates a warning chunk
 */
function validateWarningChunk(parsed: any): WarningChunk {
  if (typeof parsed.content !== 'string') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Warning chunk missing valid "content" field'
    );
  }

  if (!parsed.metadata || typeof parsed.metadata !== 'object') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Warning chunk missing valid "metadata" field'
    );
  }

  const warningType = parsed.metadata.warningType as WarningType;
  if (warningType !== 'safety' && warningType !== 'caution') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Warning chunk has invalid "metadata.warningType" (must be "safety" or "caution")'
    );
  }

  if (!Array.isArray(parsed.metadata.bookReferences)) {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Warning chunk missing valid "metadata.bookReferences" array'
    );
  }

  // Validate each book reference
  for (const ref of parsed.metadata.bookReferences) {
    if (!ref || typeof ref !== 'object') {
      throw new ChatbotError(
        ErrorCode.MALFORMED_RESPONSE,
        'Warning chunk has invalid book reference'
      );
    }
    if (typeof ref.title !== 'string' || typeof ref.url !== 'string') {
      throw new ChatbotError(
        ErrorCode.MALFORMED_RESPONSE,
        'Warning chunk book reference missing "title" or "url"'
      );
    }
  }

  return {
    type: 'warning',
    content: parsed.content,
    metadata: {
      warningType,
      bookReferences: parsed.metadata.bookReferences,
    },
  };
}

/**
 * Validates a complete chunk
 */
function validateCompleteChunk(parsed: any): CompleteChunk {
  if (!parsed.metadata || typeof parsed.metadata !== 'object') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Complete chunk missing valid "metadata" field'
    );
  }

  if (typeof parsed.metadata.totalTokens !== 'number') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Complete chunk missing valid "metadata.totalTokens" field'
    );
  }

  return {
    type: 'complete',
    content: '',
    metadata: {
      totalTokens: parsed.metadata.totalTokens,
    },
  };
}

/**
 * Validates an error chunk
 */
function validateErrorChunk(parsed: any): ErrorChunk {
  if (typeof parsed.content !== 'string') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Error chunk missing valid "content" field'
    );
  }

  if (!parsed.metadata || typeof parsed.metadata !== 'object') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Error chunk missing valid "metadata" field'
    );
  }

  if (typeof parsed.metadata.errorCode !== 'string') {
    throw new ChatbotError(
      ErrorCode.MALFORMED_RESPONSE,
      'Error chunk missing valid "metadata.errorCode" field'
    );
  }

  return {
    type: 'error',
    content: parsed.content,
    metadata: {
      errorCode: parsed.metadata.errorCode,
    },
  };
}

/**
 * Parses multiple chunks from a buffer
 *
 * @param buffer - Buffer containing multiple newline-delimited chunks
 * @returns Array of parsed chunks
 */
export function parseChunks(buffer: string): StreamChunk[] {
  const lines = buffer.split('\n').filter((line) => line.trim());
  const chunks: StreamChunk[] = [];

  for (const line of lines) {
    try {
      const chunk = parseChunk(line);
      if (chunk) {
        chunks.push(chunk);
      }
    } catch (error) {
      // Log parsing errors but continue processing other chunks
      console.error('Failed to parse chunk:', error);
    }
  }

  return chunks;
}

/**
 * Validates that a chunk sequence is valid
 * (e.g., no tokens after complete, error is terminal)
 *
 * @param chunks - Array of chunks to validate
 * @returns Validation result
 */
export function validateChunkSequence(chunks: StreamChunk[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  let hasComplete = false;
  let hasError = false;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    // Check for chunks after complete
    if (hasComplete && chunk.type !== 'complete') {
      errors.push(`Chunk at index ${i} appears after complete chunk`);
    }

    // Check for chunks after error
    if (hasError) {
      errors.push(`Chunk at index ${i} appears after error chunk`);
    }

    if (chunk.type === 'complete') {
      hasComplete = true;
    }

    if (chunk.type === 'error') {
      hasError = true;
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
