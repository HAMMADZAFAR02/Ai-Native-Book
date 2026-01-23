/**
 * Greeting detection utility
 *
 * Detects if a message is a greeting and provides helpful responses.
 */

/**
 * Common greeting patterns in English and Urdu
 */
const GREETING_PATTERNS = {
  en: [
    /^hi$/i,
    /^hello$/i,
    /^hey$/i,
    /^hi there$/i,
    /^hello there$/i,
    /^good morning$/i,
    /^good afternoon$/i,
    /^good evening$/i,
    /^greetings$/i,
    /^howdy$/i,
    /^yo$/i,
    /^sup$/i,
    /^what's up$/i,
    /^whats up$/i,
  ],
  ur: [
    /^سلام$/,
    /^السلام علیکم$/,
    /^ہیلو$/,
    /^ہائی$/,
    /^صبح بخیر$/,
    /^شام بخیر$/,
  ],
};

/**
 * Checks if a message is a greeting
 */
export function isGreeting(message: string): boolean {
  const trimmed = message.trim();

  // Check English patterns
  for (const pattern of GREETING_PATTERNS.en) {
    if (pattern.test(trimmed)) {
      return true;
    }
  }

  // Check Urdu patterns
  for (const pattern of GREETING_PATTERNS.ur) {
    if (pattern.test(trimmed)) {
      return true;
    }
  }

  return false;
}

/**
 * Gets a helpful greeting response
 */
export function getGreetingResponse(languageMode: 'en' | 'ur'): string {
  if (languageMode === 'ur') {
    return `السلام علیکم! میں آپ کی Physical AI اور Humanoid Robotics کی کتاب کے بارے میں سوالات کا جواب دینے میں مدد کر سکتا ہوں۔

آپ مجھ سے یہ پوچھ سکتے ہیں:
• Physical AI کیا ہے؟
• ROS2 architecture کی وضاحت کریں
• Isaac Sim کیسے کام کرتا ہے؟
• Inverse kinematics کیا ہے؟
• Humanoid locomotion کے بارے میں بتائیں

براہ کرم اپنا سوال پوچھیں!`;
  }

  return `Hello! I'm your AI assistant for the Physical AI & Humanoid Robotics book. I can help you understand concepts, find information, and answer questions about:

• Physical AI fundamentals and architecture
• ROS2 systems and communication patterns
• Simulation with Gazebo and Isaac Sim
• Vision-Language-Action (VLA) models
• Humanoid robotics, kinematics, and locomotion
• Real-world applications and case studies

What would you like to learn about?`;
}
