// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Playwright Demo Site Test
 *
 * This test demonstrates basic Playwright concepts:
 * - Navigation (goto)
 * - Finding elements (locators)
 * - User interactions (fill, press, click)
 * - Assertions (expect)
 *
 * We use the official Playwright demo site which is designed for testing
 * and won't block automated browsers with CAPTCHAs.
 */

test.describe('Playwright Demo Tests', () => {

  test('should navigate to Playwright website and verify title', async ({ page }) => {
    // ========================================
    // STEP 1: Navigate to Playwright website
    // ========================================
    // goto() loads a URL and waits for the page to be ready
    await page.goto('https://playwright.dev/');

    // ========================================
    // STEP 2: Verify the page loaded correctly
    // ========================================
    // toHaveTitle() checks the page title
    // Using regex /Playwright/ to match any title containing "Playwright"
    await expect(page).toHaveTitle(/Playwright/);

    // ========================================
    // STEP 3: Verify key elements are visible
    // ========================================
    // getByRole() finds elements by their accessibility role
    // 'link' is the role for <a> tags
    const getStartedLink = page.getByRole('link', { name: 'Get started' });
    await expect(getStartedLink).toBeVisible();

    console.log('Successfully loaded Playwright homepage!');
  });

  test('should navigate to Get Started page', async ({ page }) => {
    // Navigate to homepage
    await page.goto('https://playwright.dev/');

    // ========================================
    // Click the "Get Started" link
    // ========================================
    // getByRole() with name option finds specific links
    await page.getByRole('link', { name: 'Get started' }).click();

    // ========================================
    // Verify navigation worked
    // ========================================
    // Check for the Installation heading on the docs page
    const heading = page.getByRole('heading', { name: 'Installation' });
    await expect(heading).toBeVisible();

    // Verify URL changed
    await expect(page).toHaveURL(/.*docs\/intro/);

    console.log('Successfully navigated to Get Started page!');
  });

  test('should search docs for "locators"', async ({ page }) => {
    // Navigate to docs
    await page.goto('https://playwright.dev/docs/intro');

    // ========================================
    // Find and click the search button
    // ========================================
    await page.getByRole('button', { name: 'Search' }).click();

    // ========================================
    // Type in the search box
    // ========================================
    // The search dialog should appear
    const searchInput = page.getByPlaceholder('Search docs');
    await searchInput.fill('locators');

    // ========================================
    // Verify search results appear
    // ========================================
    // Wait for search results - use first() to avoid strict mode error
    const searchResults = page.locator('.DocSearch-Hits').first();
    await expect(searchResults).toBeVisible({ timeout: 5000 });

    console.log('Search functionality works!');
  });

});
