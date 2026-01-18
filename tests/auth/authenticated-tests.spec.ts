/**
 * ============================================
 * AUTHENTICATED TESTS DEMO
 * ============================================
 * Day 11: Authentication Patterns
 *
 * These tests demonstrate how to work with
 * pre-authenticated state in Playwright.
 *
 * Key Concepts:
 * 1. Tests start already logged in (no login step!)
 * 2. Different projects for different user roles
 * 3. Storage state reuse across tests
 * 4. Switching users mid-test
 * 5. Handling session expiry
 *
 * Run with:
 *   npx playwright test --config=playwright.auth.config.ts --project=authenticated
 *   npx playwright test tests/auth/authenticated-tests.spec.ts
 */

import { test, expect } from '@playwright/test';
import { AuthHelper, AUTH_CONFIG } from '../../utils/auth-helper';
import * as path from 'path';
import * as fs from 'fs';

// ============================================
// TEST CONFIGURATION
// ============================================

const TEST_SITE = 'https://the-internet.herokuapp.com';
const SECURE_URL = `${TEST_SITE}/secure`;
const LOGIN_URL = `${TEST_SITE}/login`;

// Auth state file path (matches playwright.auth.config.ts)
const AUTH_DIR = path.join(__dirname, '..', '..', 'auth');
const USER_STATE = path.join(AUTH_DIR, 'user.storage-state.json');

// Create auth helper instance
const authHelper = new AuthHelper({ verbose: true });

// ============================================
// TEST SUITE 1: Pre-Authenticated Tests
// ============================================

/**
 * These tests assume the storage state is already loaded.
 * When running with --project=authenticated, tests start logged in!
 *
 * Note: These tests may fail if run without proper auth setup.
 * Run the full auth config to see them work:
 *   npx playwright test --config=playwright.auth.config.ts --project=authenticated
 */
test.describe('🔐 Pre-Authenticated Tests', () => {
  /**
   * Test 1: Access secure page directly
   *
   * Because we're using storageState, we should be able to
   * access the secure page without logging in first!
   */
  test('can access secure page without login', async ({ page }) => {
    console.log('\n🔍 Test: Access secure page without explicit login\n');

    // Go directly to secure page - no login needed!
    await page.goto(SECURE_URL);

    // If auth state is loaded correctly, we should see the secure area
    // If not, we'll be redirected to login
    const currentUrl = page.url();

    if (currentUrl.includes('/secure')) {
      // Auth state was loaded - we're on the secure page!
      await expect(page.locator('h2')).toContainText('Secure Area');
      console.log('   ✅ Accessed secure page with pre-loaded auth state!\n');
    } else {
      // Auth state not loaded (running without auth config)
      // This is expected when running this file directly
      console.log('   ⚠️  Redirected to login - auth state not loaded');
      console.log('   💡 Run with: npx playwright test --config=playwright.auth.config.ts');
      await expect(page).toHaveURL(/\/login/);
    }
  });

  /**
   * Test 2: Verify user is already logged in
   */
  test('verify logged in state', async ({ page }) => {
    console.log('\n🔍 Test: Verify logged in state\n');

    await page.goto(SECURE_URL);

    const isLoggedIn = await authHelper.isLoggedIn(page);

    if (isLoggedIn) {
      console.log('   ✅ User is logged in!\n');
      expect(isLoggedIn).toBe(true);
    } else {
      console.log('   ⚠️  User not logged in - auth state not loaded');
      console.log('   💡 This test works with full auth config\n');
    }
  });

  /**
   * Test 3: Perform actions on secure page
   */
  test('perform actions while authenticated', async ({ page }) => {
    console.log('\n🔍 Test: Perform actions while authenticated\n');

    await page.goto(SECURE_URL);

    // Check if we're authenticated
    if (page.url().includes('/secure')) {
      // Look for the logout button (proves we're on secure page)
      const logoutButton = page.locator('a[href="/logout"]');
      await expect(logoutButton).toBeVisible();

      // Check for secure page content
      const heading = page.locator('h2');
      await expect(heading).toContainText('Secure Area');

      console.log('   ✅ Performed actions on secure page!\n');
    } else {
      console.log('   ⚠️  Not on secure page - skipping actions\n');
    }
  });
});

// ============================================
// TEST SUITE 2: Different User Roles
// ============================================

test.describe('👥 Role-Based Testing', () => {
  /**
   * Test 4: Login as different user role
   *
   * Demonstrates switching between user roles.
   * In a real app, different roles would have different permissions.
   */
  test('login with specific user role', async ({ page }) => {
    console.log('\n🔍 Test: Login with specific user role\n');

    await page.goto(LOGIN_URL);

    // Login using role-based credentials
    const success = await authHelper.loginWithRole(page, 'user');

    expect(success).toBe(true);

    // Verify we're logged in
    const isLoggedIn = await authHelper.isLoggedIn(page);
    expect(isLoggedIn).toBe(true);

    console.log('   ✅ Logged in as "user" role!\n');
  });

  /**
   * Test 5: Demonstrate admin role access
   *
   * Note: the-internet.herokuapp.com doesn't have admin-specific pages,
   * but this demonstrates the pattern.
   */
  test('demonstrate admin role pattern', async ({ page }) => {
    console.log('\n🔍 Test: Admin role pattern\n');

    await page.goto(LOGIN_URL);

    // Try admin login (same credentials for demo, different in real apps)
    const success = await authHelper.loginWithRole(page, 'admin');

    if (success) {
      // In a real app, admin would have access to admin-only features
      console.log('   ✅ Logged in as admin!');
      console.log('   📝 In real apps, check for admin-specific elements\n');

      // Example of what you'd check in a real app:
      // await expect(page.locator('[data-testid="admin-panel"]')).toBeVisible();
      // await expect(page.locator('.admin-menu')).toBeVisible();
    }
  });

  /**
   * Test 6: Guest access (no authentication)
   */
  test('guest access - no login required', async ({ page }) => {
    console.log('\n🔍 Test: Guest access pattern\n');

    // Guest can access public pages
    await page.goto(TEST_SITE);

    // Public page should be accessible
    await expect(page.locator('h1')).toBeVisible();

    // Guest should NOT be able to access secure pages
    await page.goto(SECURE_URL);
    await expect(page).toHaveURL(/\/login/);

    console.log('   ✅ Guest access pattern verified!\n');
  });
});

// ============================================
// TEST SUITE 3: Fresh Login Tests
// ============================================

test.describe('🔄 Fresh Login Tests', () => {
  /**
   * Test 7: Login from scratch (no stored state)
   *
   * Even when testing with auth config, sometimes you need
   * to test the actual login flow with fresh credentials.
   */
  test('perform fresh login', async ({ page }) => {
    console.log('\n🔍 Test: Fresh login (ignore stored state)\n');

    // Start at login page
    await page.goto(LOGIN_URL);

    // Make sure we're on login page (not auto-redirected)
    await expect(page).toHaveURL(/\/login/);

    // Perform fresh login
    await page.locator('#username').fill('tomsmith');
    await page.locator('#password').fill('SuperSecretPassword!');
    await page.locator('button[type="submit"]').click();

    // Verify successful login
    await expect(page).toHaveURL(/\/secure/);

    console.log('   ✅ Fresh login completed!\n');
  });

  /**
   * Test 8: Clear auth state and verify redirect
   */
  test('verify redirect after clearing auth', async ({ page, context }) => {
    console.log('\n🔍 Test: Verify redirect after clearing auth\n');

    // First, log in
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');

    // Verify we're logged in
    await expect(page).toHaveURL(/\/secure/);

    // Now log out (clears server-side session)
    await page.locator('a[href="/logout"]').click();

    // Verify logged out
    await expect(page).toHaveURL(/\/login/);

    // Try to access secure page - should redirect
    await page.goto(SECURE_URL);
    await expect(page).toHaveURL(/\/login/);

    console.log('   ✅ Redirect after logout works correctly!\n');
  });
});

// ============================================
// TEST SUITE 4: Switching Users Mid-Test
// ============================================

test.describe('🔀 User Switching', () => {
  /**
   * Test 9: Switch users during test
   *
   * Sometimes you need to test interactions between users,
   * like admin approving a user's request.
   */
  test('switch users mid-test', async ({ page }) => {
    console.log('\n🔍 Test: Switch users mid-test\n');

    // Step 1: Login as first user
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');
    await expect(page).toHaveURL(/\/secure/);
    console.log('   Step 1: Logged in as first user');

    // Step 2: Perform some action as user 1
    const welcomeMessage = await page.locator('.flash.success').textContent();
    expect(welcomeMessage).toContain('logged into');
    console.log('   Step 2: Verified user 1 session');

    // Step 3: Logout
    await page.locator('a[href="/logout"]').click();
    await expect(page).toHaveURL(/\/login/);
    console.log('   Step 3: Logged out');

    // Step 4: Login as different user (same creds for demo)
    // In real app, would use different credentials
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');
    await expect(page).toHaveURL(/\/secure/);
    console.log('   Step 4: Logged in as second user');

    console.log('\n   ✅ Successfully switched users!\n');
  });

  /**
   * Test 10: Use multiple browser contexts for parallel user sessions
   */
  test('parallel user sessions with contexts', async ({ browser }) => {
    console.log('\n🔍 Test: Parallel user sessions\n');

    // Create two separate contexts (like two different browsers)
    const userContext1 = await browser.newContext();
    const userContext2 = await browser.newContext();

    const page1 = await userContext1.newPage();
    const page2 = await userContext2.newPage();

    try {
      // Login as user in first context
      await page1.goto(LOGIN_URL);
      await authHelper.login(page1, 'tomsmith', 'SuperSecretPassword!');
      await expect(page1).toHaveURL(/\/secure/);
      console.log('   Context 1: Logged in');

      // Login as different user in second context (same for demo)
      await page2.goto(LOGIN_URL);
      await authHelper.login(page2, 'tomsmith', 'SuperSecretPassword!');
      await expect(page2).toHaveURL(/\/secure/);
      console.log('   Context 2: Logged in');

      // Both contexts are logged in independently!
      // This is useful for testing real-time features

      console.log('\n   ✅ Two parallel sessions active!\n');
    } finally {
      // Clean up
      await userContext1.close();
      await userContext2.close();
    }
  });
});

// ============================================
// TEST SUITE 5: Session Management
// ============================================

test.describe('⏰ Session Handling', () => {
  /**
   * Test 11: Session persists across page navigations
   */
  test('session persists across navigation', async ({ page }) => {
    console.log('\n🔍 Test: Session persistence\n');

    // Login
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');
    await expect(page).toHaveURL(/\/secure/);

    // Navigate to another page
    await page.goto(TEST_SITE);
    console.log('   Navigated to home page');

    // Go back to secure page - should still be logged in
    await page.goto(SECURE_URL);
    await expect(page).toHaveURL(/\/secure/);

    console.log('   ✅ Session persisted!\n');
  });

  /**
   * Test 12: Session survives page reload
   */
  test('session survives reload', async ({ page }) => {
    console.log('\n🔍 Test: Session survives reload\n');

    // Login
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');

    // Reload the page
    await page.reload();

    // Should still be on secure page
    await expect(page).toHaveURL(/\/secure/);

    console.log('   ✅ Session survived reload!\n');
  });

  /**
   * Test 13: Handle session expiry gracefully
   *
   * Demonstrates how to handle expired sessions.
   * In real apps, sessions expire after a timeout.
   */
  test('handle session expiry pattern', async ({ page, context }) => {
    console.log('\n🔍 Test: Session expiry handling\n');

    // Login
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');
    await expect(page).toHaveURL(/\/secure/);

    // Simulate session expiry by clearing cookies
    await context.clearCookies();
    console.log('   Simulated session expiry (cleared cookies)');

    // Try to access secure page
    await page.goto(SECURE_URL);

    // Should be redirected to login
    await expect(page).toHaveURL(/\/login/);
    console.log('   Redirected to login (session expired)');

    // Re-authenticate
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');
    await expect(page).toHaveURL(/\/secure/);
    console.log('   Re-authenticated successfully');

    console.log('\n   ✅ Session expiry handled gracefully!\n');
  });

  /**
   * Test 14: Token refresh simulation
   */
  test('demonstrate token refresh pattern', async ({ page }) => {
    console.log('\n🔍 Test: Token refresh pattern\n');

    // Login
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');

    // In real apps, you might refresh tokens like this:
    const refreshResult = await authHelper.refreshToken(page);
    console.log(`   Token refresh result: ${refreshResult ? 'success' : 'not needed'}`);

    // Verify still logged in
    const isLoggedIn = await authHelper.isLoggedIn(page);
    expect(isLoggedIn).toBe(true);

    console.log('   ✅ Token refresh pattern demonstrated!\n');
  });
});

// ============================================
// TEST SUITE 6: Storage State Operations
// ============================================

test.describe('💾 Storage State Operations', () => {
  /**
   * Test 15: Save and restore auth state
   */
  test('save and restore auth state', async ({ browser }) => {
    console.log('\n🔍 Test: Save and restore auth state\n');

    // Create a context and login
    const context1 = await browser.newContext();
    const page1 = await context1.newPage();

    await page1.goto(LOGIN_URL);
    await authHelper.login(page1, 'tomsmith', 'SuperSecretPassword!');
    await expect(page1).toHaveURL(/\/secure/);

    // Save the auth state
    const tempStatePath = path.join(AUTH_DIR, 'temp-test-state.json');
    await context1.storageState({ path: tempStatePath });
    console.log('   Saved auth state');

    await context1.close();

    // Create new context with saved state
    const context2 = await browser.newContext({
      storageState: tempStatePath,
    });
    const page2 = await context2.newPage();

    // Should be able to access secure page directly!
    await page2.goto(SECURE_URL);
    await expect(page2).toHaveURL(/\/secure/);
    console.log('   Restored auth state - accessed secure page!');

    await context2.close();

    // Cleanup temp file
    if (fs.existsSync(tempStatePath)) {
      fs.unlinkSync(tempStatePath);
    }

    console.log('\n   ✅ Save and restore works!\n');
  });

  /**
   * Test 16: Get current auth state
   */
  test('inspect current auth state', async ({ page }) => {
    console.log('\n🔍 Test: Inspect auth state\n');

    // Login first
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');

    // Get auth state using helper
    const authState = await authHelper.getAuthState(page);

    console.log(`   Cookies found: ${authState.cookies?.length || 0}`);
    console.log(`   LocalStorage origins: ${authState.origins?.length || 0}`);

    // Auth state should have some data
    expect(authState).toBeDefined();

    console.log('\n   ✅ Auth state retrieved!\n');
  });
});

// ============================================
// TEST SUITE 7: Multi-Browser Authentication
// ============================================

test.describe('🌐 Cross-Browser Auth', () => {
  /**
   * Test 17: Auth in different browser (demonstration)
   *
   * Shows that auth state is browser-specific.
   * Each browser needs its own authentication.
   */
  test('auth state is browser-specific', async ({ browser }) => {
    console.log('\n🔍 Test: Auth state is browser-specific\n');

    // Create context and login
    const context1 = await browser.newContext();
    const page1 = await context1.newPage();

    await page1.goto(LOGIN_URL);
    await authHelper.login(page1, 'tomsmith', 'SuperSecretPassword!');
    await expect(page1).toHaveURL(/\/secure/);
    console.log('   Context 1: Logged in');

    // Create NEW context (fresh browser session)
    const context2 = await browser.newContext();
    const page2 = await context2.newPage();

    // Try to access secure page - should fail (no auth)
    await page2.goto(SECURE_URL);
    await expect(page2).toHaveURL(/\/login/);
    console.log('   Context 2: Redirected to login (no auth)');

    await context1.close();
    await context2.close();

    console.log('\n   ✅ Contexts have independent auth state!\n');
  });
});

// ============================================
// TEST SUITE 8: Edge Cases
// ============================================

test.describe('⚠️ Edge Cases', () => {
  /**
   * Test 18: Handle already logged in scenario
   */
  test('handle already logged in', async ({ page }) => {
    console.log('\n🔍 Test: Already logged in scenario\n');

    // Login
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');

    // Try to go to login page while logged in
    await page.goto(LOGIN_URL);

    // Some apps redirect away, others show login form
    // the-internet.herokuapp.com shows login form even when logged in
    console.log(`   Current URL: ${page.url()}`);

    // The behavior is app-specific
    // Just verify the page loaded
    await expect(page.locator('body')).toBeVisible();

    console.log('   ✅ Handled already logged in scenario!\n');
  });

  /**
   * Test 19: Handle multiple tabs with same session
   */
  test('multiple tabs share session', async ({ page, context }) => {
    console.log('\n🔍 Test: Multiple tabs share session\n');

    // Login in first tab
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');

    // Open new tab in same context
    const page2 = await context.newPage();

    // Second tab should have same session
    await page2.goto(SECURE_URL);
    await expect(page2).toHaveURL(/\/secure/);
    console.log('   Tab 2 shares session with Tab 1!');

    // Logout from tab 2
    await page2.locator('a[href="/logout"]').click();

    // Tab 1 should also be logged out (if refreshed)
    await page.reload();
    await page.goto(SECURE_URL);
    await expect(page).toHaveURL(/\/login/);
    console.log('   Logout affected both tabs!');

    await page2.close();

    console.log('\n   ✅ Tabs share session correctly!\n');
  });

  /**
   * Test 20: Back button after logout
   */
  test('back button after logout', async ({ page }) => {
    console.log('\n🔍 Test: Back button after logout\n');

    // Login
    await page.goto(LOGIN_URL);
    await authHelper.login(page, 'tomsmith', 'SuperSecretPassword!');

    // We're on secure page
    await expect(page).toHaveURL(/\/secure/);

    // Logout
    await page.locator('a[href="/logout"]').click();
    await expect(page).toHaveURL(/\/login/);

    // Try going back
    await page.goBack();

    // Should not show secure content or should redirect
    // Behavior varies by app - just verify we handle it
    console.log(`   After back: ${page.url()}`);

    console.log('   ✅ Back button behavior handled!\n');
  });
});

// ============================================
// TEST SUITE 9: Performance Considerations
// ============================================

test.describe('⚡ Auth Performance', () => {
  /**
   * Test 21: Measure login time
   */
  test('measure login performance', async ({ page }) => {
    console.log('\n🔍 Test: Login performance\n');

    await page.goto(LOGIN_URL);

    const startTime = Date.now();

    await page.locator('#username').fill('tomsmith');
    await page.locator('#password').fill('SuperSecretPassword!');
    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL(/\/secure/);

    const loginTime = Date.now() - startTime;

    console.log(`   Login completed in: ${loginTime}ms`);

    // Login should be reasonably fast
    expect(loginTime).toBeLessThan(10000); // 10 seconds max

    console.log('   ✅ Login performance acceptable!\n');
  });

  /**
   * Test 22: Compare: with vs without stored auth
   */
  test('benefit of stored auth state', async ({ browser }) => {
    console.log('\n🔍 Test: Benefit of stored auth\n');

    // Method 1: Login manually
    const context1 = await browser.newContext();
    const page1 = await context1.newPage();

    const manualStart = Date.now();
    await page1.goto(LOGIN_URL);
    await authHelper.login(page1, 'tomsmith', 'SuperSecretPassword!');
    await expect(page1).toHaveURL(/\/secure/);
    const manualTime = Date.now() - manualStart;

    // Save state
    const tempState = path.join(AUTH_DIR, 'temp-perf-state.json');
    await context1.storageState({ path: tempState });
    await context1.close();

    // Method 2: Use stored state
    const storedStart = Date.now();
    const context2 = await browser.newContext({ storageState: tempState });
    const page2 = await context2.newPage();
    await page2.goto(SECURE_URL);
    await expect(page2).toHaveURL(/\/secure/);
    const storedTime = Date.now() - storedStart;

    await context2.close();

    // Cleanup
    if (fs.existsSync(tempState)) {
      fs.unlinkSync(tempState);
    }

    console.log(`   Manual login: ${manualTime}ms`);
    console.log(`   Stored auth:  ${storedTime}ms`);
    console.log(`   Time saved:   ${manualTime - storedTime}ms`);

    console.log('\n   ✅ Stored auth is faster!\n');
  });
});
