// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * ============================================
 * EXAMPLE: Using Environment Configuration in Tests
 * ============================================
 *
 * This test demonstrates how to access environment-specific
 * configuration values in your tests.
 *
 * Run with different environments:
 *   npm run test:dev config-example
 *   npm run test:staging config-example
 *   npm run test:prod config-example
 */

// Import the config to access environment-specific values
const config = require('../../config');

test.describe('Environment Configuration Examples', () => {

  test('should use correct baseURL from config', async ({ page }) => {
    // The baseURL is automatically set by playwright.config.js
    // So you can use relative URLs in your tests!
    console.log(`\nTesting against: ${config.baseURL}`);
    console.log(`Environment: ${config.environment}`);

    // Navigate to homepage using relative URL (baseURL is prepended)
    await page.goto('/');

    // Verify we're on the right site
    await expect(page).toHaveTitle(/Playwright/);

    console.log('Successfully connected to the correct environment!');
  });

  test('should have correct timeout settings', async ({ page }) => {
    // Access timeout settings from config
    console.log(`\nCurrent Timeouts:`);
    console.log(`  - Test timeout: ${config.timeouts.test}ms`);
    console.log(`  - Action timeout: ${config.timeouts.action}ms`);
    console.log(`  - Expect timeout: ${config.timeouts.expect}ms`);

    // These timeouts are automatically applied by playwright.config.js
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Get started' })).toBeVisible();
  });

  test('should access test data from config', async ({ page }) => {
    // Access test data (like test users) from config
    console.log(`\nTest Data:`);
    console.log(`  - Test user email: ${config.testData?.testUser?.email || 'Not configured'}`);
    console.log(`  - Is Production: ${config.isProduction}`);

    // Example: Skip destructive tests in production
    if (config.isProduction) {
      console.log('  - Skipping destructive tests in production');
      test.skip();
    }

    await page.goto('/');
    await expect(page).toHaveTitle(/Playwright/);
  });

  test('should use config.get() helper for nested values', async ({ page }) => {
    // Use the helper function to safely get nested config values
    const viewport = config.get('browser.viewport', { width: 1280, height: 720 });
    const testEmail = config.get('testData.testUser.email', 'default@test.com');
    const nonExistent = config.get('some.path.that.doesnt.exist', 'fallback value');

    console.log(`\nUsing config.get() helper:`);
    console.log(`  - Viewport: ${viewport.width}x${viewport.height}`);
    console.log(`  - Test email: ${testEmail}`);
    console.log(`  - Non-existent with fallback: ${nonExistent}`);

    await page.goto('/');
    await expect(page).toHaveTitle(/Playwright/);
  });

});

/**
 * ============================================
 * PRODUCTION SMOKE TEST EXAMPLE
 * ============================================
 *
 * This shows how to tag tests for production-only runs.
 * Production should only run quick, non-destructive "smoke" tests.
 */
test.describe('Smoke Tests @smoke @readonly', () => {

  test('homepage loads correctly', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Playwright/);
    await expect(page.getByRole('link', { name: 'Get started' })).toBeVisible();
  });

  test('docs page is accessible', async ({ page }) => {
    await page.goto('/docs/intro');
    await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
  });

});
