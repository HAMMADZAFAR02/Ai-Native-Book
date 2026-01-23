/**
 * Health check service
 *
 * Checks backend API availability before attempting to use the chatbot.
 * Provides graceful degradation if backend is unavailable.
 */

import { getApiUrl } from '../config/envConfig';
import { API_ENDPOINTS, VALIDATION_CONSTANTS } from '../utils/constants';
import { ErrorCode, ChatbotError } from '../types';

/**
 * Health check response from backend
 */
export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  version?: string;
  timestamp?: number;
  services?: {
    database?: boolean;
    rag?: boolean;
    llm?: boolean;
  };
}

/**
 * Health check result
 */
export interface HealthCheckResult {
  isHealthy: boolean;
  response?: HealthCheckResponse;
  error?: string;
  latencyMs?: number;
}

/**
 * Cached health check result
 */
let cachedHealthCheck: {
  result: HealthCheckResult;
  timestamp: number;
} | null = null;

const CACHE_TTL_MS = 30 * 1000; // Cache for 30 seconds

/**
 * Performs a health check against the backend API
 *
 * @param useCache - Whether to use cached result if available
 * @returns Health check result
 */
export async function checkHealth(useCache: boolean = true): Promise<HealthCheckResult> {
  // Return cached result if valid
  if (useCache && cachedHealthCheck) {
    const age = Date.now() - cachedHealthCheck.timestamp;
    if (age < CACHE_TTL_MS) {
      return cachedHealthCheck.result;
    }
  }

  const startTime = Date.now();

  try {
    const url = getApiUrl(API_ENDPOINTS.HEALTH);
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      VALIDATION_CONSTANTS.HEALTH_CHECK_TIMEOUT_MS
    );

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const latencyMs = Date.now() - startTime;

    if (!response.ok) {
      const result: HealthCheckResult = {
        isHealthy: false,
        error: `Health check failed with status ${response.status}`,
        latencyMs,
      };
      cacheResult(result);
      return result;
    }

    const data: HealthCheckResponse = await response.json();

    const result: HealthCheckResult = {
      isHealthy: data.status === 'healthy' || data.status === 'degraded',
      response: data,
      latencyMs,
    };

    cacheResult(result);
    return result;
  } catch (error) {
    const latencyMs = Date.now() - startTime;

    let errorMessage = 'Health check failed';
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        errorMessage = 'Health check timed out';
      } else {
        errorMessage = error.message;
      }
    }

    const result: HealthCheckResult = {
      isHealthy: false,
      error: errorMessage,
      latencyMs,
    };

    cacheResult(result);
    return result;
  }
}

/**
 * Caches a health check result
 *
 * @param result - Result to cache
 */
function cacheResult(result: HealthCheckResult): void {
  cachedHealthCheck = {
    result,
    timestamp: Date.now(),
  };
}

/**
 * Clears the cached health check result
 */
export function clearHealthCheckCache(): void {
  cachedHealthCheck = null;
}

/**
 * Checks if the backend is available
 * Simplified version that just returns boolean
 *
 * @returns True if backend is healthy
 */
export async function isBackendAvailable(): Promise<boolean> {
  const result = await checkHealth();
  return result.isHealthy;
}

/**
 * Waits for backend to become available
 * Useful for initialization
 *
 * @param maxAttempts - Maximum number of attempts
 * @param delayMs - Delay between attempts
 * @returns True if backend became available
 */
export async function waitForBackend(
  maxAttempts: number = 3,
  delayMs: number = 1000
): Promise<boolean> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = await checkHealth(false); // Don't use cache

    if (result.isHealthy) {
      return true;
    }

    // Wait before next attempt (except on last attempt)
    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  return false;
}

/**
 * Gets health check status with detailed information
 *
 * @returns Detailed health status
 */
export async function getHealthStatus(): Promise<{
  isHealthy: boolean;
  status?: string;
  latency?: number;
  services?: Record<string, boolean>;
  error?: string;
}> {
  const result = await checkHealth();

  return {
    isHealthy: result.isHealthy,
    status: result.response?.status,
    latency: result.latencyMs,
    services: result.response?.services,
    error: result.error,
  };
}

/**
 * Throws an error if backend is not available
 * Useful for guarding API calls
 *
 * @throws ChatbotError if backend is unhealthy
 */
export async function ensureBackendAvailable(): Promise<void> {
  const result = await checkHealth();

  if (!result.isHealthy) {
    throw new ChatbotError(
      ErrorCode.NETWORK_ERROR,
      'Backend service is unavailable',
      { healthCheck: result }
    );
  }
}

/**
 * Monitors backend health continuously
 * Returns a function to stop monitoring
 *
 * @param onStatusChange - Callback when health status changes
 * @param intervalMs - Check interval in milliseconds
 * @returns Function to stop monitoring
 */
export function monitorBackendHealth(
  onStatusChange: (isHealthy: boolean) => void,
  intervalMs: number = 30000
): () => void {
  let lastStatus: boolean | null = null;
  let intervalId: NodeJS.Timeout;

  const check = async () => {
    const result = await checkHealth(false);

    if (lastStatus !== null && lastStatus !== result.isHealthy) {
      onStatusChange(result.isHealthy);
    }

    lastStatus = result.isHealthy;
  };

  // Initial check
  check();

  // Set up interval
  intervalId = setInterval(check, intervalMs);

  // Return cleanup function
  return () => {
    clearInterval(intervalId);
  };
}
