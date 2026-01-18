/**
 * ============================================
 * AUTHENTICATION FIXTURES
 * ============================================
 * Day 11: Authentication Patterns
 *
 * Custom Playwright fixtures for authentication scenarios.
 *
 * Fixtures provide pre-configured pages with authentication
 * state already loaded, so tests don't need to log in.
 *
 * WHY USE FIXTURES?
 * - Cleaner test code (no login boilerplate)
 * - Consistent authentication setup
 * - Easy role-based testing
 * - Proper cleanup between tests
 *
 * @example
 * // In your test file:
 * import { test, expect } from '../fixtures/auth-fixtures';
 *
 * test('test with authenticated page', async ({ authenticatedPage }) => {
 *   // Already logged in!
 *   await authenticatedPage.goto('/dashboard');
 * });
 */

import { test as base, Page, BrowserContext } from '@playwright/test';
import { AuthHelper, UserRole, AUTH_CONFIG, LOCAL_AUTH_CONFIG } from '../utils/auth-helper';
import { AUTH_STATE_FILES } from '../auth/auth.setup';
import * as path from 'path';
import * as fs from 'fs';

// ============================================
// FIXTURE TYPES
// ============================================

/**
 * Extended test fixtures for authentication
 */
export interface AuthFixtures {
  /** Page with pre-loaded authentication state (default user) */
  authenticatedPage: Page;

  /** Page logged in as admin */
  adminPage: Page;

  /** Page logged in as regular user */
  userPage: Page;

  /** Page with no authentication (guest) */
  guestPage: Page;

  /** Page that logs in fresh (no cached state) */
  freshLoginPage: Page;

  /** Auth helper instance */
  authHelper: AuthHelper;

  /** Current user role */
  currentRole: UserRole;
}

/**
 * Extended worker fixtures
 */
export interface AuthWorkerFixtures {
  /** Whether auth states are available */
  authStatesAvailable: boolean;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Check if auth state file exists
 */
function authStateExists(role: UserRole): boolean {
  const statePath = AUTH_STATE_FILES[role];
  return fs.existsSync(statePath);
}

/**
 * Get the auth state file path for a role
 */
function getAuthStatePath(role: UserRole): string {
  return AUTH_STATE_FILES[role];
}

/**
 * Determine which config to use based on URL availability
 */
async function getAppConfig(): Promise<typeof AUTH_CONFIG> {
  // Try local app first, fall back to demo site
  try {
    const response = await fetch('http://localhost:3000', { method: 'HEAD' });
    if (response.ok) {
      return LOCAL_AUTH_CONFIG;
    }
  } catch {
    // Local app not running
  }
  return AUTH_CONFIG;
}

// ============================================
// CUSTOM TEST FIXTURE
// ============================================

/**
 * Extended test with authentication fixtures
 */
export const test = base.extend<AuthFixtures, AuthWorkerFixtures>({
  // ============================================
  // WORKER FIXTURES (shared across tests)
  // ============================================

  /**
   * Check if auth states are available at worker level
   */
  authStatesAvailable: [
    async ({}, use) => {
      const available = authStateExists('user');
      await use(available);
    },
    { scope: 'worker' },
  ],

  // ============================================
  // TEST FIXTURES
  // ============================================

  /**
   * AuthHelper instance fixture
   *
   * Provides an AuthHelper configured for the test environment.
   */
  authHelper: async ({}, use) => {
    const config = await getAppConfig();
    const helper = new AuthHelper({ config, verbose: true });
    await use(helper);
  },

  /**
   * Current user role (default: user)
   */
  currentRole: 'user',

  /**
   * Authenticated page fixture
   *
   * Provides a page with pre-loaded authentication state.
   * Uses the cached storage state if available.
   *
   * @example
   * test('my test', async ({ authenticatedPage }) => {
   *   // Already logged in!
   *   await authenticatedPage.goto('/dashboard');
   * });
   */
  authenticatedPage: async ({ browser, authHelper }, use) => {
    console.log('📋 Creating authenticated page fixture...');

    let context: BrowserContext;

    // Check if we have a saved auth state
    if (authStateExists('user')) {
      console.log('   Using saved auth state');
      context = await browser.newContext({
        storageState: getAuthStatePath('user'),
      });
    } else {
      console.log('   No saved state - logging in fresh');
      context = await browser.newContext();
      const page = await context.newPage();
      await authHelper.loginWithRole(page, 'user');
    }

    const page = await context.newPage();

    // Provide the page to the test
    await use(page);

    // Cleanup
    await context.close();
  },

  /**
   * Admin page fixture
   *
   * Provides a page logged in as admin user.
   *
   * @example
   * test('admin test', async ({ adminPage }) => {
   *   await adminPage.goto('/admin/settings');
   * });
   */
  adminPage: async ({ browser, authHelper }, use) => {
    console.log('📋 Creating admin page fixture...');

    let context: BrowserContext;

    if (authStateExists('admin')) {
      context = await browser.newContext({
        storageState: getAuthStatePath('admin'),
      });
    } else {
      context = await browser.newContext();
      const page = await context.newPage();
      // Note: Using 'user' role since demo site doesn't have admin
      await authHelper.loginWithRole(page, 'admin');
    }

    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  /**
   * User page fixture
   *
   * Provides a page logged in as regular user.
   * Same as authenticatedPage but explicit about role.
   *
   * @example
   * test('user test', async ({ userPage }) => {
   *   await userPage.goto('/profile');
   * });
   */
  userPage: async ({ browser, authHelper }, use) => {
    console.log('📋 Creating user page fixture...');

    let context: BrowserContext;

    if (authStateExists('user')) {
      context = await browser.newContext({
        storageState: getAuthStatePath('user'),
      });
    } else {
      context = await browser.newContext();
      const page = await context.newPage();
      await authHelper.loginWithRole(page, 'user');
    }

    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  /**
   * Guest page fixture
   *
   * Provides a page with no authentication.
   * Clean context with no cookies or storage.
   *
   * @example
   * test('guest test', async ({ guestPage }) => {
   *   // Not logged in
   *   await guestPage.goto('/public-page');
   * });
   */
  guestPage: async ({ browser }, use) => {
    console.log('📋 Creating guest page fixture...');

    // Fresh context with no auth state
    const context = await browser.newContext();
    const page = await context.newPage();

    await use(page);
    await context.close();
  },

  /**
   * Fresh login page fixture
   *
   * Provides a page that logs in fresh without using cached state.
   * Useful for testing the login flow itself.
   *
   * @example
   * test('login test', async ({ freshLoginPage, authHelper }) => {
   *   // Must log in manually
   *   await authHelper.login(freshLoginPage, 'user@example.com', 'password');
   * });
   */
  freshLoginPage: async ({ browser }, use) => {
    console.log('📋 Creating fresh login page fixture...');

    // Fresh context without any saved state
    const context = await browser.newContext();
    const page = await context.newPage();

    await use(page);
    await context.close();
  },
});

// ============================================
// CUSTOM EXPECT
// ============================================

export { expect } from '@playwright/test';

// ============================================
// UTILITY FIXTURES
// ============================================

/**
 * Create a page fixture for a specific role
 *
 * @param role - User role
 * @returns Fixture function
 */
export function createRolePage(role: UserRole) {
  return async (
    { browser, authHelper }: { browser: any; authHelper: AuthHelper },
    use: (page: Page) => Promise<void>
  ) => {
    let context: BrowserContext;

    if (authStateExists(role)) {
      context = await browser.newContext({
        storageState: getAuthStatePath(role),
      });
    } else {
      context = await browser.newContext();
      const page = await context.newPage();
      await authHelper.loginWithRole(page, role);
    }

    const page = await context.newPage();
    await use(page);
    await context.close();
  };
}

// ============================================
// TEST DECORATORS / HELPERS
// ============================================

/**
 * Skip test if auth state is not available
 */
export function requiresAuth(role: UserRole = 'user') {
  return (testFn: () => void) => {
    test.beforeEach(async ({ authStatesAvailable }) => {
      test.skip(!authStatesAvailable, `Auth state for ${role} not available`);
    });
    testFn();
  };
}

/**
 * Test that requires admin access
 */
export const adminTest = test.extend<{ page: Page }>({
  page: async ({ adminPage }, use) => {
    await use(adminPage);
  },
});

/**
 * Test that requires user access
 */
export const userTest = test.extend<{ page: Page }>({
  page: async ({ userPage }, use) => {
    await use(userPage);
  },
});

/**
 * Test for guests (unauthenticated)
 */
export const guestTest = test.extend<{ page: Page }>({
  page: async ({ guestPage }, use) => {
    await use(guestPage);
  },
});

// ============================================
// MULTI-USER TEST SUPPORT
// ============================================

/**
 * Fixture for tests that need multiple users simultaneously
 */
export interface MultiUserFixtures {
  /** First user page */
  user1Page: Page;
  /** Second user page */
  user2Page: Page;
}

export const multiUserTest = test.extend<MultiUserFixtures>({
  user1Page: async ({ browser, authHelper }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await authHelper.loginWithRole(page, 'user');
    await use(page);
    await context.close();
  },

  user2Page: async ({ browser, authHelper }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    // Using same role but different context simulates different session
    await authHelper.loginWithRole(page, 'user');
    await use(page);
    await context.close();
  },
});
