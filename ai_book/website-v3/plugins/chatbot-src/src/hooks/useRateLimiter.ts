/**
 * useRateLimiter hook
 *
 * React hook for managing rate limiting state.
 */

import { useState, useEffect, useCallback } from 'react';
import { getRateLimiter } from '../services/rateLimiter';

/**
 * Hook return type
 */
export interface UseRateLimiterReturn {
  canSend: boolean;
  cooldownSeconds: number;
  recordSend: () => void;
  remainingCount: number;
}

/**
 * Hook for managing rate limiting
 *
 * @returns Rate limiter utilities
 */
export function useRateLimiter(): UseRateLimiterReturn {
  const rateLimiter = getRateLimiter();
  const [canSend, setCanSend] = useState(true);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [remainingCount, setRemainingCount] = useState(0);

  /**
   * Updates rate limit state
   */
  const updateState = useCallback(() => {
    setCanSend(rateLimiter.canSend());
    setCooldownSeconds(rateLimiter.getCooldownSeconds());
    setRemainingCount(rateLimiter.getRemainingCount());
  }, [rateLimiter]);

  /**
   * Records a message send
   */
  const recordSend = useCallback(() => {
    rateLimiter.recordSend();
    updateState();
  }, [rateLimiter, updateState]);

  /**
   * Updates state periodically during cooldown
   */
  useEffect(() => {
    if (cooldownSeconds > 0) {
      const intervalId = setInterval(() => {
        updateState();
      }, 1000);

      return () => clearInterval(intervalId);
    }
  }, [cooldownSeconds, updateState]);

  /**
   * Initial state update
   */
  useEffect(() => {
    updateState();
  }, [updateState]);

  return {
    canSend,
    cooldownSeconds,
    recordSend,
    remainingCount,
  };
}
