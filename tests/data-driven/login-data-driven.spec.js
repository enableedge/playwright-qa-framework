// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * ============================================
 * DATA-DRIVEN TESTING WITH PLAYWRIGHT (Day 6)
 * ============================================
 *
 * WHAT IS DATA-DRIVEN TESTING?
 * ----------------------------
 * Running the same test logic with different data sets.
 * Instead of copy-pasting tests, you:
 * 1. Write the test ONCE
 * 2. Store test data in external files (CSV, JSON)
 * 3. Loop through data and run test for each row
 *
 * WHY DATA-DRIVEN?
 * ----------------
 * - Add 100 test cases by editing a CSV, not code
 * - Non-technical team members can add test data
 * - Easy to maintain - change data, not tests
 * - Clear reporting - each data set = separate test result
 *
 * REAL-WORLD EXAMPLES:
 * --------------------
 * - Login with 50 different user accounts
 * - Form validation with various inputs
 * - Price calculations with different amounts
 * - Multi-language testing
 * - Browser/device combinations
 *
 * PREREQUISITES:
 * --------------
 * Start the demo app: npm run demo:start
 *
 * RUN THESE TESTS:
 * ----------------
 * npm run test:day6
 */

// Import our CSV helper utilities
const { readCSV, readJSON, prepareTestCases, filterByExpectedResult } = require('../../utils/csvHelper');

// Demo app URLs
const LOGIN_URL = 'http://localhost:3000/login';

// ============================================
// APPROACH 1: Using JSON (Simpler - Recommended)
// ============================================

/**
 * Load test data from JSON file
 * This runs BEFORE tests are defined (at module load time)
 */
const usersFromJSON = readJSON('test-data/users.json');
const testCasesJSON = prepareTestCases(usersFromJSON);

test.describe('Data-Driven Login Tests (JSON)', () => {
  /**
   * ========================================
   * THE PATTERN: Loop through test data
   * ========================================
   *
   * For each item in our data array, we create a separate test.
   * Playwright will show each as an individual test in reports.
   *
   * TEST OUTPUT EXAMPLE:
   * ✓ Login: Valid user with correct credentials (valid@example.com)
   * ✗ Login: Valid user with incorrect password (john.doe@test.com)
   * ✓ Login: Non-existent user account (nonexistent@test.com)
   */
  for (const userData of testCasesJSON) {
    test(`Login: ${userData.testName}`, async ({ page }) => {
      // Navigate to login page
      await page.goto(LOGIN_URL);

      console.log(`\n[TEST] ${userData.description}`);
      console.log(`  Email: ${userData.email || '(empty)'}`);
      console.log(`  Password: ${userData.password ? '****' : '(empty)'}`);
      console.log(`  Should succeed: ${userData.shouldSucceed}`);

      // ========================================
      // FILL LOGIN FORM
      // ========================================
      const emailInput = page.getByTestId('email-input');
      const passwordInput = page.getByTestId('password-input');
      const loginButton = page.getByTestId('login-button');

      // Fill email (if provided)
      if (userData.email) {
        await emailInput.fill(userData.email);
      }

      // Fill password (if provided)
      if (userData.password) {
        await passwordInput.fill(userData.password);
      }

      // Click login button
      await loginButton.click();

      // Wait for response
      await page.waitForTimeout(500);

      // ========================================
      // ASSERT BASED ON EXPECTED OUTCOME
      // ========================================
      if (userData.shouldSucceed) {
        // Expect success message
        console.log('  [ASSERT] Expecting login to succeed');

        const successMessage = page.getByTestId('success-message');
        await expect(successMessage).toBeVisible();
        await expect(successMessage).toContainText('Welcome');

        console.log('  [RESULT] ✓ Login succeeded as expected');
      } else {
        // Expect error message
        console.log('  [ASSERT] Expecting login to fail');

        const errorMessage = page.getByTestId('error-message');
        await expect(errorMessage).toBeVisible();

        // Log the actual error for debugging
        const errorText = await errorMessage.textContent();
        console.log(`  [ERROR] ${errorText}`);
        console.log('  [RESULT] ✓ Login failed as expected');
      }
    });
  }
});

// ============================================
// APPROACH 2: Using CSV (More Flexible)
// ============================================

const usersFromCSV = readCSV('test-data/users.csv');
const testCasesCSV = prepareTestCases(usersFromCSV);

test.describe('Data-Driven Login Tests (CSV)', () => {
  for (const userData of testCasesCSV) {
    test(`Login: ${userData.testName}`, async ({ page }) => {
      await page.goto(LOGIN_URL);

      console.log(`\n[CSV TEST] ${userData.description}`);

      // Fill form
      if (userData.email) {
        await page.getByTestId('email-input').fill(userData.email);
      }
      if (userData.password) {
        await page.getByTestId('password-input').fill(userData.password);
      }

      // Submit
      await page.getByTestId('login-button').click();
      await page.waitForTimeout(500);

      // Assert
      if (userData.shouldSucceed) {
        await expect(page.getByTestId('success-message')).toBeVisible();
        console.log('  [RESULT] ✓ Success');
      } else {
        await expect(page.getByTestId('error-message')).toBeVisible();
        console.log('  [RESULT] ✓ Failed as expected');
      }
    });
  }
});

// ============================================
// APPROACH 3: Inline Data (Quick & Simple)
// ============================================

const inlineTestData = [
  { email: 'valid@example.com', password: 'SecurePass123!', shouldSucceed: true, description: 'Valid credentials' },
  { email: 'valid@example.com', password: 'wrongpassword', shouldSucceed: false, description: 'Wrong password' },
  { email: 'nobody@test.com', password: 'Password123!', shouldSucceed: false, description: 'User not found' },
];

test.describe('Data-Driven Tests (Inline Data)', () => {
  for (const data of inlineTestData) {
    test(`Quick: ${data.description}`, async ({ page }) => {
      await page.goto(LOGIN_URL);

      await page.getByTestId('email-input').fill(data.email);
      await page.getByTestId('password-input').fill(data.password);
      await page.getByTestId('login-button').click();

      await page.waitForTimeout(500);

      if (data.shouldSucceed) {
        await expect(page.getByTestId('success-message')).toBeVisible();
      } else {
        await expect(page.getByTestId('error-message')).toBeVisible();
      }
    });
  }
});

// ============================================
// APPROACH 4: Filtered Data Subsets
// ============================================

// Get only users that should succeed
const validUsers = filterByExpectedResult(usersFromJSON, true);
// Get only users that should fail
const invalidUsers = filterByExpectedResult(usersFromJSON, false);

test.describe('Positive Cases Only (Valid Logins)', () => {
  for (const user of validUsers) {
    test(`Valid: ${user.email}`, async ({ page }) => {
      await page.goto(LOGIN_URL);

      console.log(`[POSITIVE] Testing: ${user.email}`);

      await page.getByTestId('email-input').fill(user.email);
      await page.getByTestId('password-input').fill(user.password);
      await page.getByTestId('login-button').click();

      // These should ALL succeed
      await expect(page.getByTestId('success-message')).toBeVisible();
      await expect(page.getByTestId('success-message')).toContainText('Welcome');

      console.log('  ✓ Login successful');
    });
  }
});

test.describe('Negative Cases Only (Invalid Logins)', () => {
  for (const user of invalidUsers) {
    test(`Invalid: ${user.description}`, async ({ page }) => {
      await page.goto(LOGIN_URL);

      console.log(`[NEGATIVE] Testing: ${user.description}`);

      if (user.email) {
        await page.getByTestId('email-input').fill(user.email);
      }
      if (user.password) {
        await page.getByTestId('password-input').fill(user.password);
      }

      await page.getByTestId('login-button').click();

      // These should ALL fail with an error
      await expect(page.getByTestId('error-message')).toBeVisible();

      const errorText = await page.getByTestId('error-message').textContent();
      console.log(`  ✓ Got expected error: ${errorText}`);
    });
  }
});

// ============================================
// APPROACH 5: API + UI Combined
// ============================================

test.describe('API Login Validation', () => {
  for (const userData of testCasesJSON.slice(0, 4)) { // Just first 4 for speed
    test(`API: ${userData.testName}`, async ({ request }) => {
      console.log(`\n[API TEST] ${userData.description}`);

      const response = await request.post('http://localhost:3000/api/auth/login', {
        data: {
          email: userData.email,
          password: userData.password,
        },
      });

      if (userData.shouldSucceed) {
        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.user).toBeDefined();
        console.log(`  ✓ API login successful: ${body.user.name}`);
      } else {
        expect(response.status()).toBeGreaterThanOrEqual(400);
        const body = await response.json();
        expect(body.error).toBeDefined();
        console.log(`  ✓ API login failed: ${body.error}`);
      }
    });
  }
});

/**
 * ============================================
 * BEST PRACTICES FOR DATA-DRIVEN TESTING
 * ============================================
 *
 * 1. DATA FILE ORGANIZATION:
 *    - One file per test scenario (users.csv, products.csv)
 *    - Include description column for clear test names
 *    - Include expected result column (shouldSucceed, expectedError)
 *
 * 2. TEST STRUCTURE:
 *    - Load data OUTSIDE test.describe (at module level)
 *    - Use for...of loop to create individual tests
 *    - Each test gets ONE row of data
 *
 * 3. NAMING CONVENTIONS:
 *    - Test name should include key data (email, scenario)
 *    - Makes it easy to identify failing tests in reports
 *
 * 4. ASSERTIONS:
 *    - Use conditional logic based on expected outcome
 *    - Test both success AND failure cases
 *
 * 5. MAINTENANCE:
 *    - Add new test cases by editing data file, not code
 *    - Keep test logic stable, vary the data
 *
 * 6. WHEN TO USE:
 *    - Multiple inputs with same test flow
 *    - Boundary value testing
 *    - Equivalence partitioning
 *    - Cross-browser/device testing
 *
 * ============================================
 * JSON vs CSV - WHICH TO CHOOSE?
 * ============================================
 *
 * USE JSON WHEN:
 * - Data is created/maintained by developers
 * - Need complex nested structures
 * - Want simpler code (no parsing library)
 *
 * USE CSV WHEN:
 * - Data is maintained by non-technical team
 * - Need to edit in Excel/Google Sheets
 * - Very large datasets (1000+ rows)
 * - Need to import/export with other tools
 */
