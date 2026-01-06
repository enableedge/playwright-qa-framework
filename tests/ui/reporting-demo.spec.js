// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * ============================================
 * REPORTING DEMO - Complete Test States
 * ============================================
 *
 * This file demonstrates ALL test states you'll see in reports:
 * - PASSED tests (green)
 * - FAILED tests (red)
 * - SKIPPED tests (yellow)
 * - FLAKY tests (orange - pass on retry)
 *
 * Understanding these states helps you:
 * - Read test reports effectively
 * - Identify patterns in failures
 * - Debug flaky tests
 *
 * Run: npm run test:dev reporting-demo
 * View: npm run report
 */

// Import config for environment-aware testing
const config = require('../../config');

test.describe('Test States Demo', () => {

  /**
   * ========================================
   * PASSED TEST
   * ========================================
   * Green checkmark in report
   * No artifacts retained (by default)
   */
  test('PASSED - basic navigation works', async ({ page }) => {
    console.log('=== PASSED TEST ===');
    console.log('This test will pass and show green in report');

    await page.goto('/');
    await expect(page).toHaveTitle(/Playwright/);

    console.log('Test completed successfully!');
  });

  /**
   * ========================================
   * FAILED TEST
   * ========================================
   * Red X in report
   * Artifacts: screenshot, video, trace
   */
  test('FAILED - intentional assertion failure', async ({ page }) => {
    console.log('=== FAILED TEST ===');
    console.log('This test will fail and show red in report');
    console.log('Check the screenshot and video in report!');

    await page.goto('/');

    // This will fail - page title doesn't contain "WRONG"
    await expect(page).toHaveTitle(/WRONG TITLE/, { timeout: 3000 });
  });

  /**
   * ========================================
   * SKIPPED TEST
   * ========================================
   * Yellow/orange skip icon in report
   * No test execution, just marked as skipped
   */
  test.skip('SKIPPED - not implemented yet', async ({ page }) => {
    console.log('This will never run');
    // Skipped tests are useful for:
    // - Tests not yet implemented
    // - Tests for features in development
    // - Platform-specific tests
  });

  /**
   * ========================================
   * CONDITIONALLY SKIPPED TEST
   * ========================================
   * Shows how to skip based on conditions
   */
  test('CONDITIONALLY SKIPPED - production only', async ({ page }) => {
    console.log('Environment:', config.environment);

    // Skip this test unless we're in production
    test.skip(config.environment !== 'prod',
      'This test only runs in production');

    // If we get here, we're in production
    await page.goto('/');
    await expect(page).toHaveTitle(/Playwright/);
  });

  /**
   * ========================================
   * FLAKY TEST SIMULATION
   * ========================================
   * Passes on retry (if retries configured)
   * Shows orange "flaky" status in report
   */
  test('FLAKY - fails first, passes on retry', async ({ page }, testInfo) => {
    console.log('=== FLAKY TEST ===');
    console.log('Retry attempt:', testInfo.retry);
    console.log('Max retries:', testInfo.project.retries);

    await page.goto('/');

    // Fail on first attempt, pass on retry
    if (testInfo.retry === 0) {
      console.log('First attempt - will fail intentionally');
      await expect(page).toHaveTitle(/FAIL ON FIRST TRY/, { timeout: 2000 });
    } else {
      console.log('Retry attempt - will pass');
      await expect(page).toHaveTitle(/Playwright/);
    }
  });

  /**
   * ========================================
   * SLOW TEST WITH ANNOTATIONS
   * ========================================
   * Shows how to mark slow tests
   */
  test('SLOW - extended timeout test', async ({ page }) => {
    // Mark as slow - doubles the timeout
    test.slow();

    console.log('=== SLOW TEST ===');
    console.log('This test has extended timeout');

    await page.goto('/');

    // Simulate some slow operations
    await page.waitForTimeout(1000); // 1 second delay

    await expect(page).toHaveTitle(/Playwright/);

    console.log('Slow test completed');
  });

});

/**
 * ============================================
 * GROUPED TESTS - Shows Organization in Report
 * ============================================
 */
test.describe('Navigation Tests', () => {

  test('can navigate to homepage', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Playwright/);
  });

  test('can navigate to docs', async ({ page }) => {
    await page.goto('/docs/intro');
    await expect(page.locator('h1')).toContainText('Installation');
  });

  test('can navigate to API reference', async ({ page }) => {
    await page.goto('/docs/api/class-playwright');
    await expect(page.locator('h1')).toContainText('Playwright');
  });

});

/**
 * ============================================
 * NESTED DESCRIBE BLOCKS
 * ============================================
 * Shows hierarchical organization in reports
 */
test.describe('Feature: Documentation', () => {

  test.describe('Guides Section', () => {

    test('getting started guide exists', async ({ page }) => {
      await page.goto('/docs/intro');
      await expect(page.locator('article')).toBeVisible();
    });

  });

  test.describe('API Section', () => {

    test('page API is documented', async ({ page }) => {
      await page.goto('/docs/api/class-page');
      await expect(page.locator('h1')).toContainText('Page');
    });

  });

});

/**
 * ============================================
 * TESTS WITH ATTACHMENTS
 * ============================================
 * Shows how to add custom attachments to reports
 */
test.describe('Custom Attachments', () => {

  test('test with custom screenshot attachment', async ({ page }, testInfo) => {
    await page.goto('/');

    // Take a custom screenshot and attach to report
    const screenshot = await page.screenshot();
    await testInfo.attach('homepage-screenshot', {
      body: screenshot,
      contentType: 'image/png',
    });

    console.log('Custom screenshot attached to report');
    await expect(page).toHaveTitle(/Playwright/);
  });

  test('test with text attachment', async ({ page }, testInfo) => {
    await page.goto('/');

    // Attach custom text data to report
    const pageInfo = {
      url: page.url(),
      title: await page.title(),
      timestamp: new Date().toISOString(),
    };

    await testInfo.attach('page-info', {
      body: JSON.stringify(pageInfo, null, 2),
      contentType: 'application/json',
    });

    console.log('Custom JSON data attached to report');
    await expect(page).toHaveTitle(/Playwright/);
  });

});

/**
 * ============================================
 * TESTS WITH ANNOTATIONS
 * ============================================
 * Shows how annotations appear in reports
 */
test.describe('Annotated Tests', () => {

  test('test with custom annotation', async ({ page }, testInfo) => {
    // Add custom annotations visible in report
    testInfo.annotations.push({
      type: 'issue',
      description: 'Related to JIRA-123',
    });

    testInfo.annotations.push({
      type: 'owner',
      description: 'QA Team',
    });

    await page.goto('/');
    await expect(page).toHaveTitle(/Playwright/);
  });

});

/**
 * ============================================
 * HOW TO READ THE REPORT
 * ============================================
 *
 * After running: npm run report
 *
 * 1. SUMMARY VIEW
 *    - Total tests, passed, failed, skipped, flaky
 *    - Execution time
 *    - Filter buttons by status
 *
 * 2. TEST LIST
 *    - Hierarchical view matching describe blocks
 *    - Color-coded status icons
 *    - Click to expand test details
 *
 * 3. TEST DETAILS (click on a test)
 *    - Error message and stack trace
 *    - Screenshot viewer (for failures)
 *    - Video player (for failures)
 *    - Trace viewer link
 *    - Console output
 *    - Custom attachments
 *    - Annotations
 *
 * 4. TRACE VIEWER
 *    - Timeline of all actions
 *    - DOM snapshots at each step
 *    - Network tab for requests
 *    - Console tab for logs
 *    - Source tab for test code
 */
