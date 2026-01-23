/**
 * Rate limiter service
 *
 * Implements sliding window rate limiting to prevent message spam.
 */

import { VALIDATION_CONSTANTS } from '../utils/constants';

/**
 * Rate limiter class
 */
export class RateLimiter {
  private timestamps: number[] = [];
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly cooldownMs: number;

  constructor(
    limit: number = VALIDATION_CONSTANTS.RATE_LIMIT_MAX_MESSAGES,
    windowMs: number = VALIDATION_CONSTANTS.RATE_LIMIT_WINDOW_MS,
    cooldownMs: number = VALIDATION_CONSTANTS.RATE_LIMIT_COOLDOWN_MS
  ) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.cooldownMs = cooldownMs;
  }

  /**
   * Checks if a message can be sent
   *
   * @returns True if message can be sent
   */
  canSend(): boolean {
    this.cleanOldTimestamps();
    return this.timestamps.length < this.limit;
  }

  /**
   * Records a message send
   */
  recordSend(): void {
    this.timestamps.push(Date.now());
    this.cleanOldTimestamps();
  }

  /**
   * Gets time until next message is allowed
   *
   * @returns Time in milliseconds
   */
  getTimeUntilNextAllowed(): number {
    this.cleanOldTimestamps();

    if (this.timestamps.length < this.limit) {
      return 0;
    }

    // Find the oldest timestamp in the window
    const oldestTimestamp = this.timestamps[0];
    const timeUntilExpiry = this.windowMs - (Date.now() - oldestTimestamp);

    return Math.max(0, timeUntilExpiry);
  }

  /**
   * Gets cooldown time in seconds
   *
   * @returns Cooldown seconds
   */
  getCooldownSeconds(): number {
    const timeMs = this.getTimeUntilNextAllowed();
    return Math.ceil(timeMs / 1000);
  }

  /**
   * Resets the rate limiter
   */
  reset(): void {
    this.timestamps = [];
  }

  /**
   * Gets current message count in window
   *
   * @returns Message count
   */
  getCurrentCount(): number {
    this.cleanOldTimestamps();
    return this.timestamps.length;
  }

  /**
   * Gets remaining messages in window
   *
   * @returns Remaining message count
   */
  getRemainingCount(): number {
    return Math.max(0, this.limit - this.getCurrentCount());
  }

  /**
   * Removes timestamps outside the current window
   */
  private cleanOldTimestamps(): void {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    this.timestamps = this.timestamps.filter((ts) => ts > cutoff);
  }
}

/**
 * Singleton instance of the rate limiter
 */
let rateLimiterInstance: RateLimiter | null = null;

/**
 * Gets the rate limiter instance
 *
 * @returns RateLimiter instance
 */
export function getRateLimiter(): RateLimiter {
  if (!rateLimiterInstance) {
    rateLimiterInstance = new RateLimiter();
  }
  return rateLimiterInstance;
}

/**
 * Resets the rate limiter instance (useful for testing)
 */
export function resetRateLimiter(): void {
  if (rateLimiterInstance) {
    rateLimiterInstance.reset();
  }
  rateLimiterInstance = null;
}
