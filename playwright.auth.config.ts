/**
 * ============================================
 * PLAYWRIGHT AUTHENTICATION CONFIG
 * ============================================
 * Day 11: Authentication Patterns
 *
 * This configuration demonstrates how to set up
 * Playwright for authentication-based testing:
 *
 * 1. Global Setup - Logs in once, saves state
 * 2. Projects with dependencies
 * 3. Storage state reuse
 *
 * Run with:
 *   npx playwright test --config=playwright.auth.config.ts
 *
 * Or add to package.json:
 *   "test:auth": "playwright test --config=playwright.auth.config.ts"
 */

import { defineConfig, devices } from '@playwright/test';
import * as path from 'path';

// Auth state file paths
const AUTH_DIR = path.join(__dirname, 'auth');
const USER_STATE = path.join(AUTH_DIR, 'user.storage-state.json');
const ADMIN_STATE = path.join(AUTH_DIR, 'admin.storage-state.json');

export default defineConfig({
  // ========================================
  // TEST DIRECTORY
  // ========================================
  testDir: './tests',

  // ========================================
  // GLOBAL SETUP
  // ========================================
  /**
   * Global Setup runs ONCE before all tests.
   *
   * This is where we:
   * 1. Launch a browser
   * 2. Log in as each required user role
   * 3. Save authentication state to files
   *
   * These state files are then used by tests via storageState.
   */
  globalSetup: require.resolve('./auth/auth.setup.ts'),

  // ========================================
  // EXECUTION SETTINGS
  // ========================================
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  // ========================================
  // TIMEOUTS
  // ========================================
  timeout: 30000,
  expect: {
    timeout: 10000,
  },

  // ========================================
  // REPORTING
  // ========================================
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report-auth' }],
  ],

  // Output directory for test artifacts
  outputDir: 'test-results-auth',

  // ========================================
  // SHARED SETTINGS
  // ========================================
  use: {
    // Base URL for all tests
    baseURL: process.env.BASE_URL || 'https://the-internet.herokuapp.com',

    // Browser settings
    headless: true,
    viewport: { width: 1280, height: 720 },

    // Debugging aids
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  // ========================================
  // PROJECTS (The Key to Auth Patterns!)
  // ========================================
  /**
   * Projects allow us to:
   * 1. Run setup before other tests
   * 2. Use different storage states for different tests
   * 3. Create dependencies between test suites
   *
   * The flow is:
   * setup → authenticated-tests (uses saved state)
   * setup → admin-tests (uses admin state)
   *        → guest-tests (no state needed)
   */
  projects: [
    // ======================================
    // SETUP PROJECT
    // ======================================
    /**
     * Setup Project
     *
     * This project runs the global setup which:
     * - Logs in as different user roles
     * - Saves authentication state to JSON files
     *
     * Other projects depend on this one.
     */
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      teardown: 'cleanup',
    },

    /**
     * Cleanup Project
     *
     * Runs after all tests to clean up auth state files.
     * Optional - remove if you want to keep state between runs.
     */
    {
      name: 'cleanup',
      testMatch: /auth\.cleanup\.ts/,
    },

    // ======================================
    // AUTHENTICATED TESTS
    // ======================================
    /**
     * Authenticated Tests (Default User)
     *
     * These tests run with pre-loaded authentication state.
     * No need to log in - tests start already authenticated!
     *
     * storageState: Loads cookies and localStorage from file
     * dependencies: Waits for 'setup' project to complete
     */
    {
      name: 'authenticated',
      testMatch: /.*authenticated.*\.spec\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        // Load saved authentication state
        storageState: USER_STATE,
      },
    },

    // ======================================
    // ADMIN TESTS
    // ======================================
    /**
     * Admin Tests
     *
     * Tests that require admin privileges.
     * Uses admin storage state.
     */
    {
      name: 'admin',
      testMatch: /.*admin.*\.spec\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: ADMIN_STATE,
      },
    },

    // ======================================
    // GUEST TESTS (No Auth)
    // ======================================
    /**
     * Guest/Unauthenticated Tests
     *
     * Tests for pages that don't require login.
     * No storageState = fresh browser with no auth.
     * No dependencies = can run in parallel with setup.
     */
    {
      name: 'guest',
      testMatch: /.*guest.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        // No storageState = unauthenticated
      },
    },

    // ======================================
    // LOGIN TESTS (Test the Login Itself)
    // ======================================
    /**
     * Login Tests
     *
     * Tests that verify the login functionality.
     * These should NOT use cached auth state!
     * No dependencies = doesn't need setup
     */
    {
      name: 'login-tests',
      testMatch: /.*login\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        // No storageState = must log in fresh
      },
    },

    // ======================================
    // AUTH DEMO TESTS
    // ======================================
    /**
     * Auth Demo Tests
     *
     * Demonstration tests for auth patterns.
     */
    {
      name: 'auth-demos',
      testDir: './tests/auth',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: USER_STATE,
      },
    },
  ],

  // ========================================
  // WEB SERVER (Optional)
  // ========================================
  /**
   * If testing against local app, start it automatically.
   * Comment out if using external test site.
   */
  // webServer: {
  //   command: 'npm run demo:start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 30000,
  // },
});
