/**
 * Docusaurus Plugin for Embedded Book Chatbot
 *
 * This plugin integrates the chatbot UI into Docusaurus sites with SSR-safe mounting.
 * It provides configuration validation and theme integration.
 */

const path = require('path');

/**
 * Validates plugin configuration options
 *
 * @param {Object} options - Plugin configuration options
 * @throws {Error} If required options are missing or invalid
 */
function validateOptions(options) {
  if (!options.apiBaseUrl) {
    throw new Error('chatbot-plugin: apiBaseUrl is required in plugin configuration');
  }

  if (typeof options.apiBaseUrl !== 'string') {
    throw new Error('chatbot-plugin: apiBaseUrl must be a string');
  }

  // Validate URL format
  try {
    new URL(options.apiBaseUrl);
  } catch (error) {
    throw new Error(`chatbot-plugin: apiBaseUrl must be a valid URL: ${options.apiBaseUrl}`);
  }

  // Validate optional boolean flags
  if (options.enableUrdu !== undefined && typeof options.enableUrdu !== 'boolean') {
    throw new Error('chatbot-plugin: enableUrdu must be a boolean');
  }

  if (
    options.enableSafetyWarnings !== undefined &&
    typeof options.enableSafetyWarnings !== 'boolean'
  ) {
    throw new Error('chatbot-plugin: enableSafetyWarnings must be a boolean');
  }

  // Validate custom styles if provided
  if (options.customStyles) {
    if (typeof options.customStyles !== 'object') {
      throw new Error('chatbot-plugin: customStyles must be an object');
    }

    if (
      options.customStyles.iconPosition &&
      !['bottom-right', 'bottom-left'].includes(options.customStyles.iconPosition)
    ) {
      throw new Error(
        'chatbot-plugin: customStyles.iconPosition must be "bottom-right" or "bottom-left"'
      );
    }
  }

  return options;
}

/**
 * Docusaurus plugin function
 *
 * @param {Object} context - Docusaurus context
 * @param {Object} options - Plugin options
 * @returns {Object} Plugin configuration
 */
function chatbotPlugin(context, options) {
  // Validate options
  const validatedOptions = validateOptions(options);

  return {
    name: 'docusaurus-chatbot-plugin',

    /**
     * Returns the path to the theme components
     */
    getThemePath() {
      return path.resolve(__dirname, './theme');
    },

    /**
     * Returns the path to TypeScript type definitions
     */
    getTypeScriptThemePath() {
      return path.resolve(__dirname, './theme');
    },

    /**
     * Injects global data that can be accessed by theme components
     */
    async contentLoaded({ actions }) {
      const { setGlobalData } = actions;
      setGlobalData({
        apiBaseUrl: validatedOptions.apiBaseUrl,
        enableUrdu: validatedOptions.enableUrdu ?? true,
        enableSafetyWarnings: validatedOptions.enableSafetyWarnings ?? true,
        customStyles: validatedOptions.customStyles ?? {},
        welcomeMessage:
          validatedOptions.welcomeMessage ??
          'Hi! How can I help you with the Physical AI & Humanoid Robotics book?',
        placeholder: validatedOptions.placeholder ?? 'Type your message...',
      });
    },

    /**
     * Adds client modules for browser-side code
     */
    getClientModules() {
      return [path.resolve(__dirname, './theme/ChatbotWrapper')];
    },

    /**
     * Configures webpack for the plugin
     */
    configureWebpack(config, isServer) {
      return {
        resolve: {
          alias: {
            '@chatbot': path.resolve(__dirname, '../src'),
          },
        },
      };
    },
  };
}

module.exports = chatbotPlugin;
