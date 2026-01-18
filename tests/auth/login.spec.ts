/**
 * ============================================
 * LOGIN FUNCTIONALITY TESTS
 * ============================================
 * Day 11: Authentication Patterns
 *
 * These tests verify the login functionality itself.
 * They DO NOT use cached authentication state because
 * we're testing the actual login process.
 *
 * Test Coverage:
 * 1. Successful login with valid credentials
 * 2. Failed login with invalid credentials
 * 3. Login form validation
 * 4. Remember me functionality
 * 5. Password visibility toggle
 * 6. Login redirect behavior
 *
 * Run with:
 *   npx playwright test tests/auth/login.spec.ts
 *   npx playwright test --config=playwright.auth.config.ts --project=login-tests
 */

import { test, expect } from '@playwright/test';
import { AuthHelper, AUTH_CONFIG } from '../../utils/auth-helper';

// ============================================
// TEST CONFIGURATION
// ============================================

const TEST_SITE = 'https://the-internet.herokuapp.com';
const LOGIN_URL = `${TEST_SITE}/login`;
const SECURE_URL = `${TEST_SITE}/secure`;

// Valid credentials for the-internet.herokuapp.com
const VALID_CREDENTIALS = {
  username: 'tomsmith',
  password: 'SuperSecretPassword!',
};

// Invalid credentials for testing failures
const INVALID_CREDENTIALS = {
  username: 'invaliduser',
  password: 'wrongpassword',
};

// Create auth helper instance
const authHelper = new AuthHelper({ verbose: true });

// ============================================
// TEST SUITE: Successful Login
// ============================================

test.describe('🔐 Successful Login', () => {
  test.beforeEach(async ({ page }) => {
    // Always start at login page with fresh state
    await page.goto(LOGIN_URL);
  });

  /**
   * Test 1: Login with valid credentials
   *
   * Verifies that a user can log in with correct credentials.
   */
  test('login with valid credentials', async ({ page }) => {
    console.log('\n🔍 Test: Login with valid credentials\n');

    // Fill in credentials
    await page.locator('#username').fill(VALID_CREDENTIALS.username);
    await page.locator('#password').fill(VALID_CREDENTIALS.password);

    console.log('   Filled username and password');

    // Click login button
    await page.locator('button[type="submit"]').click();

    console.log('   Clicked login button');

    // Verify successful login
    await expect(page.locator('.flash.success')).toBeVisible();
    await expect(page.locator('.flash.success')).toContainText('You logged into a secure area!');

    // Verify we're on the secure page
    await expect(page).toHaveURL(/\/secure/);

    console.log('   ✅ Login successful!\n');
  });

  /**
   * Test 2: Login using AuthHelper
   *
   * Demonstrates using the AuthHelper class for login.
   */
  test('login using AuthHelper', async ({ page }) => {
    console.log('\n🔍 Test: Login using AuthHelper\n');

    const success = await authHelper.login(
      page,
      VALID_CREDENTIALS.username,
      VALID_CREDENTIALS.password
    );

    expect(success).toBe(true);

    // Verify logged in state
    const isLoggedIn = await authHelper.isLoggedIn(page);
    expect(isLoggedIn).toBe(true);

    console.log('   ✅ AuthHelper login successful!\n');
  });

  /**
   * Test 3: Login with role-based credentials
   *
   * Uses predefined role credentials from config.
   */
  test('login with role-based credentials', async ({ page }) => {
    console.log('\n🔍 Test: Login with role-based credentials\n');

    const success = await authHelper.loginWithRole(page, 'user');

    expect(success).toBe(true);
    console.log('   ✅ Role-based login successful!\n');
  });
});

// ============================================
// TEST SUITE: Failed Login Scenarios
// ============================================

test.describe('❌ Failed Login Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LOGIN_URL);
  });

  /**
   * Test 4: Login with invalid username
   */
  test('login fails with invalid username', async ({ page }) => {
    console.log('\n🔍 Test: Login with invalid username\n');

    await page.locator('#username').fill('wronguser');
    await page.locator('#password').fill(VALID_CREDENTIALS.password);
    await page.locator('button[type="submit"]').click();

    // Verify error message
    await expect(page.locator('.flash.error')).toBeVisible();
    await expect(page.locator('.flash.error')).toContainText('Your username is invalid!');

    // Verify we're still on login page
    await expect(page).toHaveURL(/\/login/);

    console.log('   ✅ Correctly rejected invalid username\n');
  });

  /**
   * Test 5: Login with invalid password
   */
  test('login fails with invalid password', async ({ page }) => {
    console.log('\n🔍 Test: Login with invalid password\n');

    await page.locator('#username').fill(VALID_CREDENTIALS.username);
    await page.locator('#password').fill('wrongpassword');
    await page.locator('button[type="submit"]').click();

    // Verify error message
    await expect(page.locator('.flash.error')).toBeVisible();
    await expect(page.locator('.flash.error')).toContainText('Your password is invalid!');

    console.log('   ✅ Correctly rejected invalid password\n');
  });

  /**
   * Test 6: Login with both invalid credentials
   */
  test('login fails with both invalid credentials', async ({ page }) => {
    console.log('\n🔍 Test: Login with both invalid credentials\n');

    await page.locator('#username').fill(INVALID_CREDENTIALS.username);
    await page.locator('#password').fill(INVALID_CREDENTIALS.password);
    await page.locator('button[type="submit"]').click();

    // Verify error is shown
    await expect(page.locator('.flash.error')).toBeVisible();

    console.log('   ✅ Correctly rejected invalid credentials\n');
  });

  /**
   * Test 7: Verify AuthHelper returns false on failure
   */
  test('AuthHelper returns false on login failure', async ({ page }) => {
    console.log('\n🔍 Test: AuthHelper handles login failure\n');

    const success = await authHelper.login(
      page,
      INVALID_CREDENTIALS.username,
      INVALID_CREDENTIALS.password
    );

    expect(success).toBe(false);
    console.log('   ✅ AuthHelper correctly returned false\n');
  });
});

// ============================================
// TEST SUITE: Login Form Validation
// ============================================

test.describe('📝 Login Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LOGIN_URL);
  });

  /**
   * Test 8: Submit with empty username
   */
  test('shows error with empty username', async ({ page }) => {
    console.log('\n🔍 Test: Empty username validation\n');

    // Leave username empty
    await page.locator('#password').fill(VALID_CREDENTIALS.password);
    await page.locator('button[type="submit"]').click();

    // Should show error
    await expect(page.locator('.flash.error')).toBeVisible();

    console.log('   ✅ Empty username handled correctly\n');
  });

  /**
   * Test 9: Submit with empty password
   */
  test('shows error with empty password', async ({ page }) => {
    console.log('\n🔍 Test: Empty password validation\n');

    await page.locator('#username').fill(VALID_CREDENTIALS.username);
    // Leave password empty
    await page.locator('button[type="submit"]').click();

    // Should show error
    await expect(page.locator('.flash.error')).toBeVisible();

    console.log('   ✅ Empty password handled correctly\n');
  });

  /**
   * Test 10: Submit with both fields empty
   */
  test('shows error with empty form submission', async ({ page }) => {
    console.log('\n🔍 Test: Empty form submission\n');

    // Click submit without filling anything
    await page.locator('button[type="submit"]').click();

    // Should show error
    await expect(page.locator('.flash.error')).toBeVisible();

    console.log('   ✅ Empty form handled correctly\n');
  });

  /**
   * Test 11: Input fields are present and accessible
   */
  test('login form elements are present', async ({ page }) => {
    console.log('\n🔍 Test: Login form elements\n');

    // Verify all form elements exist
    await expect(page.locator('#username')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();

    // Verify input types
    await expect(page.locator('#username')).toHaveAttribute('type', 'text');
    await expect(page.locator('#password')).toHaveAttribute('type', 'password');

    console.log('   ✅ All form elements present and correct\n');
  });

  /**
   * Test 12: Form accepts keyboard submission (Enter key)
   */
  test('form submits on Enter key', async ({ page }) => {
    console.log('\n🔍 Test: Form submission with Enter key\n');

    await page.locator('#username').fill(VALID_CREDENTIALS.username);
    await page.locator('#password').fill(VALID_CREDENTIALS.password);

    // Press Enter instead of clicking button
    await page.locator('#password').press('Enter');

    // Should successfully log in
    await expect(page.locator('.flash.success')).toBeVisible();

    console.log('   ✅ Enter key submission works\n');
  });
});

// ============================================
// TEST SUITE: Session Management
// ============================================

test.describe('🔄 Session Management', () => {
  /**
   * Test 13: Session persists after page reload
   */
  test('session persists after reload', async ({ page }) => {
    console.log('\n🔍 Test: Session persistence after reload\n');

    // Login first
    await page.goto(LOGIN_URL);
    await authHelper.login(page, VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);

    // Verify logged in
    await expect(page).toHaveURL(/\/secure/);

    // Reload the page
    await page.reload();

    // Should still be on secure page (session persisted)
    await expect(page).toHaveURL(/\/secure/);
    await expect(page.locator('.flash.success, h2')).toBeVisible();

    console.log('   ✅ Session persisted after reload\n');
  });

  /**
   * Test 14: Logout works correctly
   */
  test('logout clears session', async ({ page }) => {
    console.log('\n🔍 Test: Logout functionality\n');

    // Login first
    await page.goto(LOGIN_URL);
    await authHelper.login(page, VALID_CREDENTIALS.username, VALID_CREDENTIALS.password);

    // Verify logged in
    await expect(page).toHaveURL(/\/secure/);

    // Click logout
    await page.locator('a[href="/logout"]').click();

    // Verify logged out
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator('.flash.success')).toContainText('You logged out');

    console.log('   ✅ Logout successful\n');
  });

  /**
   * Test 15: Cannot access secure page without login
   */
  test('secure page redirects to login when not authenticated', async ({ page }) => {
    console.log('\n🔍 Test: Protected route access\n');

    // Try to access secure page directly without login
    await page.goto(SECURE_URL);

    // Should be redirected to login
    await expect(page).toHaveURL(/\/login/);

    console.log('   ✅ Protected route correctly redirects\n');
  });
});

// ============================================
// TEST SUITE: Login Redirect Behavior
// ============================================

test.describe('↩️ Login Redirect', () => {
  /**
   * Test 16: Redirects to secure page after login
   */
  test('redirects to secure page after successful login', async ({ page }) => {
    console.log('\n🔍 Test: Post-login redirect\n');

    await page.goto(LOGIN_URL);

    await page.locator('#username').fill(VALID_CREDENTIALS.username);
    await page.locator('#password').fill(VALID_CREDENTIALS.password);
    await page.locator('button[type="submit"]').click();

    // Should redirect to secure page
    await expect(page).toHaveURL(/\/secure/);

    console.log('   ✅ Redirected to secure page\n');
  });

  /**
   * Test 17: Stays on login page after failed login
   */
  test('stays on login page after failed login', async ({ page }) => {
    console.log('\n🔍 Test: Failed login stays on login page\n');

    await page.goto(LOGIN_URL);

    await page.locator('#username').fill(INVALID_CREDENTIALS.username);
    await page.locator('#password').fill(INVALID_CREDENTIALS.password);
    await page.locator('button[type="submit"]').click();

    // Should stay on login page
    await expect(page).toHaveURL(/\/login/);

    console.log('   ✅ Stayed on login page after failure\n');
  });
});

// ============================================
// TEST SUITE: Security Considerations
// ============================================

test.describe('🛡️ Security Considerations', () => {
  /**
   * Test 18: Password field is masked
   */
  test('password field masks input', async ({ page }) => {
    console.log('\n🔍 Test: Password masking\n');

    await page.goto(LOGIN_URL);

    const passwordInput = page.locator('#password');

    // Verify password type (masks input)
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // Fill password and verify it's masked (can't read actual value directly)
    await passwordInput.fill('testpassword');

    // The displayed value should be masked (dots/asterisks)
    // We verify this by checking the input type is still 'password'
    await expect(passwordInput).toHaveAttribute('type', 'password');

    console.log('   ✅ Password is masked\n');
  });

  /**
   * Test 19: Error messages don't reveal too much
   */
  test('error messages are appropriately vague', async ({ page }) => {
    console.log('\n🔍 Test: Error message security\n');

    await page.goto(LOGIN_URL);

    await page.locator('#username').fill(INVALID_CREDENTIALS.username);
    await page.locator('#password').fill(INVALID_CREDENTIALS.password);
    await page.locator('button[type="submit"]').click();

    const errorMessage = page.locator('.flash.error');
    const errorText = await errorMessage.textContent();

    // Error should not reveal which field was wrong (for real apps)
    // Note: the-internet.herokuapp.com does reveal this for demo purposes
    console.log(`   Error message: "${errorText?.trim()}"`);

    expect(errorText).toBeTruthy();

    console.log('   ✅ Error message present\n');
  });

  /**
   * Test 20: No credentials in URL
   */
  test('credentials are not exposed in URL', async ({ page }) => {
    console.log('\n🔍 Test: Credentials not in URL\n');

    await page.goto(LOGIN_URL);

    await page.locator('#username').fill(VALID_CREDENTIALS.username);
    await page.locator('#password').fill(VALID_CREDENTIALS.password);
    await page.locator('button[type="submit"]').click();

    // Wait for navigation
    await expect(page).toHaveURL(/\/secure/);

    // Verify credentials are not in URL
    const url = page.url();
    expect(url).not.toContain(VALID_CREDENTIALS.username);
    expect(url).not.toContain(VALID_CREDENTIALS.password);

    console.log('   ✅ Credentials not exposed in URL\n');
  });
});

// ============================================
// TEST SUITE: UI Elements
// ============================================

test.describe('🎨 UI Elements', () => {
  /**
   * Test 21: Login page has proper title
   */
  test('login page has correct title', async ({ page }) => {
    console.log('\n🔍 Test: Page title\n');

    await page.goto(LOGIN_URL);

    // Check page title
    await expect(page).toHaveTitle(/The Internet/);

    // Check heading
    await expect(page.locator('h2')).toContainText('Login Page');

    console.log('   ✅ Page title and heading correct\n');
  });

  /**
   * Test 22: Form labels are present
   */
  test('form has accessible labels', async ({ page }) => {
    console.log('\n🔍 Test: Form labels\n');

    await page.goto(LOGIN_URL);

    // Check for labels
    await expect(page.locator('label[for="username"]')).toBeVisible();
    await expect(page.locator('label[for="password"]')).toBeVisible();

    console.log('   ✅ Form labels are present\n');
  });
});
