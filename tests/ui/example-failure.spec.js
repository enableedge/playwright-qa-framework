// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * ============================================
 * EXAMPLE: Intentional Failures for Reporting Demo
 * ============================================
 *
 * This test file contains INTENTIONAL FAILURES to demonstrate
 * Playwright's powerful debugging and reporting features:
 *
 * - Screenshots captured on failure
 * - Video recordings of failed tests
 * - Trace files with DOM snapshots
 * - Console logs in reports
 *
 * Run this test:
 *   npm run test:dev example-failure
 *
 * Then view the report:
 *   npm run report
 *
 * IMPORTANT: These tests are MEANT to fail!
 * Don't fix them - they're for learning purposes.
 */

test.describe('Intentional Failures - Reporting Demo', () => {

  /**
   * ========================================
   * FAILURE TYPE 1: Element Not Found
   * ========================================
   *
   * This test looks for an element that doesn't exist.
   * The screenshot will show the actual page state.
   * The trace will show the failed locator attempt.
   */
  test('should fail - element not found', async ({ page }) => {
    // Navigate to the page
    await page.goto('/');

    // Log some information (visible in trace)
    console.log('Looking for a non-existent button...');
    console.log('Current URL:', page.url());

    // This will FAIL - there's no "Buy Now" button on playwright.dev
    // The screenshot will capture what the page actually looks like
    await expect(
      page.getByRole('button', { name: 'Buy Now' })
    ).toBeVisible({ timeout: 5000 });
  });

  /**
   * ========================================
   * FAILURE TYPE 2: Wrong Text Content
   * ========================================
   *
   * This test finds an element but expects wrong text.
   * Great for seeing comparison in error messages.
   */
  test('should fail - wrong text content', async ({ page }) => {
    await page.goto('/');

    // Log the actual title for comparison
    const actualTitle = await page.title();
    console.log('Actual page title:', actualTitle);

    // This will FAIL - the title contains "Playwright" not "Selenium"
    // Error message will show expected vs actual
    await expect(page).toHaveTitle(/Selenium WebDriver/);
  });

  /**
   * ========================================
   * FAILURE TYPE 3: Timeout Waiting for State
   * ========================================
   *
   * This test waits for something that never happens.
   * Video recording will show the waiting period.
   */
  test('should fail - timeout waiting for navigation', async ({ page }) => {
    await page.goto('/');

    console.log('Clicking a link...');

    // Click "Get started" link
    await page.getByRole('link', { name: 'Get started' }).click();

    // This will FAIL - /dashboard doesn't exist
    // Video will show the actual navigation that occurred
    await page.waitForURL('**/dashboard', { timeout: 5000 });
  });

  /**
   * ========================================
   * FAILURE TYPE 4: Assertion on Count
   * ========================================
   *
   * This test expects a different number of elements.
   * Shows how Playwright reports count mismatches.
   */
  test('should fail - wrong element count', async ({ page }) => {
    await page.goto('/');

    // Count the actual links
    const links = page.getByRole('link');
    const actualCount = await links.count();
    console.log('Actual number of links on page:', actualCount);

    // This will FAIL - there are not exactly 100 links
    // Error shows expected vs actual count
    await expect(links).toHaveCount(100, { timeout: 5000 });
  });

  /**
   * ========================================
   * FAILURE TYPE 5: Visual State Mismatch
   * ========================================
   *
   * This test expects an element to be hidden when it's visible.
   * Screenshot clearly shows the visible element.
   */
  test('should fail - element visible when expected hidden', async ({ page }) => {
    await page.goto('/');

    console.log('Checking if "Get started" link is hidden...');

    // The "Get started" link IS visible - this will FAIL
    // Screenshot will show the visible element highlighted
    await expect(
      page.getByRole('link', { name: 'Get started' })
    ).toBeHidden({ timeout: 5000 });
  });

});

/**
 * ============================================
 * PASSING TESTS FOR COMPARISON
 * ============================================
 *
 * Including some passing tests so you can see the
 * difference in the report between passed and failed.
 */
test.describe('Passing Tests - For Comparison', () => {

  test('should pass - homepage loads', async ({ page }) => {
    await page.goto('/');
    console.log('Homepage loaded successfully');
    await expect(page).toHaveTitle(/Playwright/);
  });

  test('should pass - can navigate to docs', async ({ page }) => {
    await page.goto('/docs/intro');
    console.log('Docs page loaded');
    await expect(
      page.getByRole('heading', { name: 'Installation' })
    ).toBeVisible();
  });

});

/**
 * ============================================
 * HOW TO USE THIS FILE
 * ============================================
 *
 * 1. Run the tests (they will fail intentionally):
 *    npm run test:dev example-failure
 *
 * 2. Open the HTML report:
 *    npm run report
 *
 * 3. In the report, you'll see:
 *    - Red failed tests with error messages
 *    - Green passed tests
 *    - Click on failed tests to see:
 *      - Screenshot of failure moment
 *      - Video playback of the test
 *      - Trace viewer link
 *      - Console logs
 *
 * 4. View a trace file directly:
 *    npm run show:trace
 *    (Then select a trace.zip from test-results folder)
 *
 * 5. Trace viewer shows:
 *    - Timeline of all actions
 *    - DOM snapshots at each step
 *    - Network requests
 *    - Console output
 *    - Before/After screenshots for each action
 */
