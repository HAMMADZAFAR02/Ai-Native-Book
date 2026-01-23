/**
 * UUID generation utilities for session IDs and message IDs
 */

/**
 * Generates a UUID v4 compliant unique identifier
 * Uses crypto.randomUUID() if available, falls back to custom implementation
 *
 * @returns A UUID v4 string
 */
export function generateUUID(): string {
  // Use native crypto.randomUUID() if available (modern browsers)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback implementation for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Generates a session ID with a specific prefix
 *
 * @returns A session ID string with 'session_' prefix
 */
export function generateSessionId(): string {
  return `session_${generateUUID()}`;
}

/**
 * Generates a message ID with a specific prefix
 *
 * @returns A message ID string with 'msg_' prefix
 */
export function generateMessageId(): string {
  return `msg_${generateUUID()}`;
}

/**
 * Generates a citation ID with a specific prefix
 *
 * @returns A citation ID string with 'cite_' prefix
 */
export function generateCitationId(): string {
  return `cite_${generateUUID()}`;
}

/**
 * Generates a warning ID with a specific prefix
 *
 * @returns A warning ID string with 'warn_' prefix
 */
export function generateWarningId(): string {
  return `warn_${generateUUID()}`;
}

/**
 * Validates if a string is a valid UUID v4 format
 *
 * @param uuid - The string to validate
 * @returns True if the string is a valid UUID v4
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Extracts the UUID from a prefixed ID (e.g., 'session_uuid' -> 'uuid')
 *
 * @param prefixedId - The prefixed ID string
 * @returns The UUID portion or the original string if no prefix found
 */
export function extractUUID(prefixedId: string): string {
  const parts = prefixedId.split('_');
  return parts.length > 1 ? parts.slice(1).join('_') : prefixedId;
}
