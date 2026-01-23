import { jsx as _jsx } from "react/jsx-runtime";
/**
 * ChatbotWrapper - SSR-safe wrapper for the chatbot UI
 *
 * This component ensures the chatbot only renders in the browser,
 * preventing SSR errors from browser-only APIs.
 */
import React, { useEffect, useState } from 'react';
import { usePluginData } from '@docusaurus/useGlobalData';
/**
 * Lazy-loaded Chatbot component (only loads in browser)
 */
const Chatbot = React.lazy(() => import('@chatbot/components/Chatbot').catch(() => ({
    default: () => _jsx("div", { children: "Chatbot failed to load" }),
})));
/**
 * ChatbotWrapper component with SSR safety
 *
 * This wrapper:
 * 1. Checks if code is running in browser (typeof window !== 'undefined')
 * 2. Only renders the chatbot after hydration is complete
 * 3. Uses React.lazy for code splitting
 * 4. Provides fallback UI during loading
 */
export default function ChatbotWrapper() {
    const [isMounted, setIsMounted] = useState(false);
    const pluginData = usePluginData('docusaurus-chatbot-plugin');
    // Only render after component mounts (client-side only)
    useEffect(() => {
        // Double-check we're in browser environment
        if (typeof window !== 'undefined') {
            setIsMounted(true);
        }
    }, []);
    // Don't render anything during SSR
    if (typeof window === 'undefined' || !isMounted) {
        return null;
    }
    // Render chatbot with Suspense for lazy loading
    return (_jsx(React.Suspense, { fallback: null, children: _jsx(Chatbot, { config: pluginData }) }));
}
//# sourceMappingURL=ChatbotWrapper.js.map