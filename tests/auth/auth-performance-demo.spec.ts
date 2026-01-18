/**
 * ============================================
 * AUTH PERFORMANCE COMPARISON DEMO
 * ============================================
 * Day 11: Authentication Patterns
 *
 * This demo shows the TIME SAVINGS when using stored auth state
 * vs logging in before each test.
 *
 * IMPORTANT: Both test suites are IDENTICAL!
 * The only difference is:
 *   - 'with-auth' project: storageState loaded → no login needed
 *   - 'without-auth' project: no storageState → must login each time
 *
 * Prerequisites:
 *   1. Start demo app: npm run demo:start
 *   2. Run: npx playwright test --config=playwright.demo-auth.config.ts
 *
 * Expected Results:
 *   - WITH auth: ~8-10 seconds total
 *   - WITHOUT auth: ~25-30 seconds total (login overhead × 5)
 */

import { test, expect } from '@playwright/test';
import { getRandomValues, randomInt } from 'crypto';

// Credentials for manual login (only used when auth state not loaded)
const CREDENTIALS = {
  email: 'valid@example.com',
  password: 'SecurePass123!',
};

// ============================================
// SHARED TEST LOGIC
// ============================================
// These tests check if we're authenticated and login if needed.
// With storageState: Already authenticated → no login
// Without storageState: Not authenticated → must login

async function ensureLoggedIn(page: import('@playwright/test').Page): Promise<void> {
  // Go to dashboard
  await page.goto('/dashboard');

  // Check if we're authenticated
  const authRequired = page.locator('[data-testid="auth-required"]');
  const isBlocked = await authRequired.isVisible().catch(() => false);

  if (isBlocked) {
    // Not authenticated - must login
    console.log('   🔐 Not authenticated - logging in...');

    await page.locator('[data-testid="login-link"]').click();
    await page.waitForURL('**/login');

    await page.locator('[data-testid="email-input"]').fill(CREDENTIALS.email);
    await page.locator('[data-testid="password-input"]').fill(CREDENTIALS.password);
    await page.locator('[data-testid="login-button"]').click();

    await page.waitForURL('**/dashboard');
    await page.waitForTimeout(randomInt(1, 3)*1000); // Simulate some wait time
    console.log('   ✅ Login complete');
  } else {
    console.log('   ⚡ Already authenticated - no login needed');
  }
  
}

// ============================================
// TEST SUITE: 5 Dashboard Tests
// ============================================
// This suite runs TWICE via projects:
//   1. 'with-auth' project: storageState loaded → fast (no logins)
//   2. 'without-auth' project: fresh browser → slow (5 logins)

test.describe('Dashboard Tests (5 tests)', () => {
  test.beforeEach(async ({ page }) => {
    await ensureLoggedIn(page);
    await page.waitForTimeout(500); // Small wait to simulate realistic pacing
  });

  test('Test 1: View welcome message', async ({ page }) => {
    await expect(page.locator('[data-testid="welcome-message"]')).toBeVisible();
    await page.waitForTimeout(500); // Small wait to simulate realistic pacing
    console.log('   ✅ Test 1 complete');
  });

  test('Test 2: Check user name', async ({ page }) => {
    await expect(page.locator('[data-testid="user-name"]')).toContainText('Valid User');
    await page.waitForTimeout(500); // Small wait to simulate realistic pacing
    console.log('   ✅ Test 2 complete');
  });

  test('Test 3: View total todos count', async ({ page }) => {
    await expect(page.locator('[data-testid="total-todos"]')).toBeVisible();
    await page.waitForTimeout(500); // Small wait to simulate realistic pacing
    console.log('   ✅ Test 3 complete');
  });

  test('Test 4: View completed todos count', async ({ page }) => {
    await expect(page.locator('[data-testid="completed-todos"]')).toBeVisible();
    await page.waitForTimeout(500); // Small wait to simulate realistic pacing
    console.log('   ✅ Test 4 complete');
  });

  test('Test 5: View pending todos count', async ({ page }) => {
    await expect(page.locator('[data-testid="pending-todos"]')).toBeVisible();
    await page.waitForTimeout(500); // Small wait to simulate realistic pacing
    console.log('   ✅ Test 5 complete');
  });
});
