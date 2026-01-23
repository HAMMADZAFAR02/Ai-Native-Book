/**
 * Environment configuration loader
 *
 * Loads and validates configuration from plugin options and environment variables.
 * Provides type-safe access to configuration throughout the application.
 */

import { ChatbotPluginConfig } from '../types';
import { isBrowser } from '../utils/clientOnly';

/**
 * Environment configuration interface
 */
export interface EnvConfig {
  apiBaseUrl: string;
  enableUrdu: boolean;
  enableSafetyWarnings: boolean;
  welcomeMessage: string;
  placeholder: string;
  customStyles: {
    primaryColor?: string;
    iconPosition?: 'bottom-right' | 'bottom-left';
    panelWidth?: string;
  };
}

/**
 * Default configuration values
 */
const DEFAULT_CONFIG: EnvConfig = {
  apiBaseUrl: 'http://localhost:8000',
  enableUrdu: true,
  enableSafetyWarnings: true,
  welcomeMessage: 'Hi! How can I help you with the Physical AI & Humanoid Robotics book?',
  placeholder: 'Type your message...',
  customStyles: {
    iconPosition: 'bottom-right',
    panelWidth: '35%',
  },
};

/**
 * Cached configuration instance
 */
let cachedConfig: EnvConfig | null = null;

/**
 * Loads configuration from plugin data
 *
 * @param pluginConfig - Configuration from Docusaurus plugin
 * @returns Validated environment configuration
 */
export function loadConfig(pluginConfig?: Partial<ChatbotPluginConfig>): EnvConfig {
  // Return cached config if available
  if (cachedConfig) {
    return cachedConfig;
  }

  // Merge plugin config with defaults
  const config: EnvConfig = {
    apiBaseUrl: pluginConfig?.apiBaseUrl || DEFAULT_CONFIG.apiBaseUrl,
    enableUrdu: pluginConfig?.enableUrdu ?? DEFAULT_CONFIG.enableUrdu,
    enableSafetyWarnings:
      pluginConfig?.enableSafetyWarnings ?? DEFAULT_CONFIG.enableSafetyWarnings,
    welcomeMessage: pluginConfig?.welcomeMessage || DEFAULT_CONFIG.welcomeMessage,
    placeholder: pluginConfig?.placeholder || DEFAULT_CONFIG.placeholder,
    customStyles: {
      primaryColor: pluginConfig?.customStyles?.primaryColor,
      iconPosition:
        pluginConfig?.customStyles?.iconPosition || DEFAULT_CONFIG.customStyles.iconPosition,
      panelWidth: pluginConfig?.customStyles?.panelWidth || DEFAULT_CONFIG.customStyles.panelWidth,
    },
  };

  // Validate API base URL
  if (!config.apiBaseUrl) {
    throw new Error('API base URL is required');
  }

  try {
    new URL(config.apiBaseUrl);
  } catch (error) {
    throw new Error(`Invalid API base URL: ${config.apiBaseUrl}`);
  }

  // Cache the configuration
  cachedConfig = config;

  return config;
}

/**
 * Gets the current configuration
 *
 * @returns Current environment configuration
 * @throws Error if configuration hasn't been loaded
 */
export function getConfig(): EnvConfig {
  if (!cachedConfig) {
    throw new Error('Configuration not loaded. Call loadConfig() first.');
  }
  return cachedConfig;
}

/**
 * Resets the cached configuration (useful for testing)
 */
export function resetConfig(): void {
  cachedConfig = null;
}

/**
 * Gets API endpoint URL
 *
 * @param endpoint - Endpoint path (e.g., '/api/chat/message')
 * @returns Full URL to the endpoint
 */
export function getApiUrl(endpoint: string): string {
  const config = getConfig();
  const baseUrl = config.apiBaseUrl.replace(/\/$/, ''); // Remove trailing slash
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${path}`;
}

/**
 * Checks if a feature is enabled
 *
 * @param feature - Feature name
 * @returns True if feature is enabled
 */
export function isFeatureEnabled(feature: 'urdu' | 'safetyWarnings'): boolean {
  const config = getConfig();
  switch (feature) {
    case 'urdu':
      return config.enableUrdu;
    case 'safetyWarnings':
      return config.enableSafetyWarnings;
    default:
      return false;
  }
}

/**
 * Gets custom style value
 *
 * @param key - Style key
 * @returns Style value or undefined
 */
export function getCustomStyle(
  key: keyof EnvConfig['customStyles']
): string | undefined {
  const config = getConfig();
  return config.customStyles[key];
}

/**
 * Validates configuration at runtime
 *
 * @param config - Configuration to validate
 * @returns Validation result with errors
 */
export function validateConfig(config: Partial<EnvConfig>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Validate API base URL
  if (!config.apiBaseUrl) {
    errors.push('API base URL is required');
  } else {
    try {
      new URL(config.apiBaseUrl);
    } catch {
      errors.push(`Invalid API base URL: ${config.apiBaseUrl}`);
    }
  }

  // Validate icon position
  if (
    config.customStyles?.iconPosition &&
    !['bottom-right', 'bottom-left'].includes(config.customStyles.iconPosition)
  ) {
    errors.push('Icon position must be "bottom-right" or "bottom-left"');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
