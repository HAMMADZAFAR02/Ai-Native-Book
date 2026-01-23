/**
 * Example E2E test for basic conversation flow
 *
 * This test covers the main user journey:
 * 1. Open chatbot
 * 2. Send a message
 * 3. Receive streaming response
 * 4. Click a citation
 * 5. Close chatbot
 */

import { test, expect } from '@playwright/test';

test.describe('Chatbot Basic Conversation', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the docs page
    await page.goto('http://localhost:3000/docs/part-1-physical-ai/chapter-01/intro');

    // Wait for page to load
    await page.waitForLoadState('networkidle');
  });

  test('should open chatbot when clicking icon', async ({ page }) => {
    // Find and click the chatbot icon
    const chatbotIcon = page.locator('button[aria-label*="Open chatbot"]');
    await expect(chatbotIcon).toBeVisible();
    await chatbotIcon.click();

    // Verify panel opens
    const chatPanel = page.locator('[role="dialog"][aria-label="Chatbot"]');
    await expect(chatPanel).toBeVisible();

    // Verify header elements
    await expect(page.locator('text=AI Assistant')).toBeVisible();
    await expect(page.locator('button[aria-label*="Close"]')).toBeVisible();
  });

  test('should send message and receive streaming response', async ({ page }) => {
    // Open chatbot
    await page.click('button[aria-label*="Open chatbot"]');

    // Type a message
    const input = page.locator('textarea[aria-label*="message"]');
    await input.fill('What is physical AI?');

    // Send message
    await page.click('button[aria-label*="Send message"]');

    // Verify user message appears
    await expect(page.locator('text=What is physical AI?')).toBeVisible();

    // Wait for bot response to start streaming
    await page.waitForSelector('[class*="botMessage"]', { timeout: 10000 });

    // Verify streaming cursor appears
    await expect(page.locator('text=▊')).toBeVisible({ timeout: 5000 });

    // Wait for response to complete (cursor disappears)
    await expect(page.locator('text=▊')).not.toBeVisible({ timeout: 30000 });

    // Verify bot message has content
    const botMessage = page.locator('[class*="botMessage"]').first();
    const content = await botMessage.textContent();
    expect(content).toBeTruthy();
    expect(content!.length).toBeGreaterThan(10);
  });

  test('should display and click citations', async ({ page }) => {
    // Open chatbot and send message
    await page.click('button[aria-label*="Open chatbot"]');
    const input = page.locator('textarea[aria-label*="message"]');
    await input.fill('Tell me about robotics');
    await page.click('button[aria-label*="Send message"]');

    // Wait for response with citations
    await page.waitForSelector('[class*="citationLink"]', { timeout: 30000 });

    // Verify citation is clickable
    const citation = page.locator('[class*="citationLink"]').first();
    await expect(citation).toBeVisible();

    // Hover to show tooltip
    await citation.hover();
    await expect(page.locator('[role="tooltip"]')).toBeVisible();

    // Click citation (should navigate)
    const [newPage] = await Promise.all([
      page.waitForEvent('popup'),
      citation.click(),
    ]);

    // Verify navigation occurred
    expect(newPage.url()).toBeTruthy();
  });

  test('should toggle language', async ({ page }) => {
    // Open chatbot
    await page.click('button[aria-label*="Open chatbot"]');

    // Find language toggle button
    const languageToggle = page.locator('button[aria-label*="language"]');
    await expect(languageToggle).toBeVisible();

    // Click to switch to Urdu
    await languageToggle.click();

    // Verify UI switches to Urdu
    await expect(page.locator('text=چیٹ بوٹ')).toBeVisible();

    // Verify RTL direction
    const panel = page.locator('[role="dialog"]');
    const dir = await panel.getAttribute('dir');
    expect(dir).toBe('rtl');

    // Switch back to English
    await languageToggle.click();
    await expect(page.locator('text=AI Assistant')).toBeVisible();
  });

  test('should start new conversation', async ({ page }) => {
    // Open chatbot and send message
    await page.click('button[aria-label*="Open chatbot"]');
    const input = page.locator('textarea[aria-label*="message"]');
    await input.fill('Hello');
    await page.click('button[aria-label*="Send message"]');

    // Wait for response
    await page.waitForSelector('[class*="botMessage"]', { timeout: 10000 });

    // Click new conversation button
    const newConvButton = page.locator('button[aria-label*="New conversation"]');
    await newConvButton.click();

    // Verify messages are cleared
    await expect(page.locator('text=Hello')).not.toBeVisible();
    await expect(page.locator('text=Send a message to start')).toBeVisible();
  });

  test('should close chatbot', async ({ page }) => {
    // Open chatbot
    await page.click('button[aria-label*="Open chatbot"]');
    await expect(page.locator('[role="dialog"]')).toBeVisible();

    // Close using button
    await page.click('button[aria-label*="Close"]');
    await expect(page.locator('[role="dialog"]')).not.toBeVisible();

    // Verify icon is back to chat state
    const icon = page.locator('button[aria-label*="Open chatbot"]');
    await expect(icon).toBeVisible();
  });

  test('should handle rate limiting', async ({ page }) => {
    // Open chatbot
    await page.click('button[aria-label*="Open chatbot"]');

    const input = page.locator('textarea[aria-label*="message"]');
    const sendButton = page.locator('button[aria-label*="Send message"]');

    // Send 21 messages rapidly to trigger rate limit
    for (let i = 0; i < 21; i++) {
      await input.fill(`Test message ${i}`);
      await sendButton.click();
      await page.waitForTimeout(100); // Small delay between messages
    }

    // Verify cooldown banner appears
    await expect(page.locator('text=/Please wait.*before sending/')).toBeVisible({
      timeout: 5000,
    });

    // Verify send button is disabled
    await expect(sendButton).toBeDisabled();
  });

  test('should persist session across page reloads', async ({ page }) => {
    // Open chatbot and send message
    await page.click('button[aria-label*="Open chatbot"]');
    const input = page.locator('textarea[aria-label*="message"]');
    await input.fill('Remember this message');
    await page.click('button[aria-label*="Send message"]');

    // Wait for response
    await page.waitForSelector('[class*="botMessage"]', { timeout: 10000 });

    // Reload page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Open chatbot again
    await page.click('button[aria-label*="Open chatbot"]');

    // Verify message is still there
    await expect(page.locator('text=Remember this message')).toBeVisible();
  });

  test('should work on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Open chatbot
    await page.click('button[aria-label*="Open chatbot"]');

    // Verify panel slides up from bottom
    const panel = page.locator('[role="dialog"]');
    await expect(panel).toBeVisible();

    // Verify mobile-specific styling
    const boundingBox = await panel.boundingBox();
    expect(boundingBox?.width).toBe(375); // Full width on mobile

    // Send message
    const input = page.locator('textarea[aria-label*="message"]');
    await input.fill('Mobile test');
    await page.click('button[aria-label*="Send message"]');

    // Verify response works on mobile
    await page.waitForSelector('[class*="botMessage"]', { timeout: 10000 });
  });

  test('should handle keyboard shortcuts', async ({ page }) => {
    // Test Alt+C to open
    await page.keyboard.press('Alt+KeyC');
    await expect(page.locator('[role="dialog"]')).toBeVisible();

    // Test Escape to close
    await page.keyboard.press('Escape');
    await expect(page.locator('[role="dialog"]')).not.toBeVisible();

    // Open again and test Enter to send
    await page.click('button[aria-label*="Open chatbot"]');
    const input = page.locator('textarea[aria-label*="message"]');
    await input.fill('Keyboard test');
    await page.keyboard.press('Enter');

    // Verify message sent
    await expect(page.locator('text=Keyboard test')).toBeVisible();
  });
});
