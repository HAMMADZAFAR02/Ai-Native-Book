/**
 * Client-only utilities for SSR-safe component mounting
 * Ensures code only runs in browser environment, not during SSR
 */

/**
 * Checks if code is running in a browser environment
 *
 * @returns True if running in browser, false if in SSR/Node.js
 */
export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

/**
 * Checks if code is running on the server (SSR)
 *
 * @returns True if running on server, false if in browser
 */
export function isServer(): boolean {
  return !isBrowser();
}

/**
 * Executes a function only in browser environment
 * Useful for preventing SSR errors when accessing browser APIs
 *
 * @param fn - Function to execute in browser
 * @returns The result of the function or undefined if on server
 */
export function clientOnly<T>(fn: () => T): T | undefined {
  if (isBrowser()) {
    return fn();
  }
  return undefined;
}

/**
 * Gets a value from localStorage safely (SSR-safe)
 *
 * @param key - The localStorage key
 * @returns The stored value or null
 */
export function getLocalStorageItem(key: string): string | null {
  return clientOnly(() => localStorage.getItem(key)) ?? null;
}

/**
 * Sets a value in localStorage safely (SSR-safe)
 *
 * @param key - The localStorage key
 * @param value - The value to store
 */
export function setLocalStorageItem(key: string, value: string): void {
  clientOnly(() => localStorage.setItem(key, value));
}

/**
 * Removes a value from localStorage safely (SSR-safe)
 *
 * @param key - The localStorage key
 */
export function removeLocalStorageItem(key: string): void {
  clientOnly(() => localStorage.removeItem(key));
}

/**
 * Checks if localStorage is available and working
 *
 * @returns True if localStorage is available
 */
export function isLocalStorageAvailable(): boolean {
  try {
    if (!isBrowser()) return false;

    const testKey = '__localStorage_test__';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Gets window dimensions safely (SSR-safe)
 *
 * @returns Object with width and height, or default values if on server
 */
export function getWindowDimensions(): { width: number; height: number } {
  return (
    clientOnly(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
    })) ?? { width: 0, height: 0 }
  );
}

/**
 * Checks if the device is mobile based on screen width
 *
 * @param breakpoint - The width breakpoint for mobile (default: 768px)
 * @returns True if mobile, false otherwise
 */
export function isMobileDevice(breakpoint: number = 768): boolean {
  return clientOnly(() => window.innerWidth < breakpoint) ?? false;
}

/**
 * Safely adds an event listener (SSR-safe)
 *
 * @param target - The event target (window, document, or element)
 * @param event - The event name
 * @param handler - The event handler function
 * @param options - Event listener options
 */
export function addEventListenerSafe<K extends keyof WindowEventMap>(
  target: Window | Document | HTMLElement,
  event: K,
  handler: (event: WindowEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions
): void {
  clientOnly(() => {
    target.addEventListener(event as string, handler as EventListener, options);
  });
}

/**
 * Safely removes an event listener (SSR-safe)
 *
 * @param target - The event target (window, document, or element)
 * @param event - The event name
 * @param handler - The event handler function
 * @param options - Event listener options
 */
export function removeEventListenerSafe<K extends keyof WindowEventMap>(
  target: Window | Document | HTMLElement,
  event: K,
  handler: (event: WindowEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions
): void {
  clientOnly(() => {
    target.removeEventListener(event as string, handler as EventListener, options);
  });
}
