/**
 * ============================================
 * PLAYWRIGHT CONFIG FOR DEMO APP AUTH TESTS
 * ============================================
 * Day 11: Authentication Patterns
 *
 * Demonstrates the TIME SAVINGS of stored auth state:
 *
 * Projects:
 *   'setup'          → Logs in ONCE, saves cookies
 *   'with-auth'      → Uses saved cookies (FAST - no login per test)
 *   'without-auth'   → Fresh browser, must login each test (SLOW)
 *
 * Prerequisites:
 *   npm run demo:start  (start the demo app first)
 *
 * Run all:
 *   npx playwright test --config=playwright.demo-auth.config.ts
 *
 * Run only WITH auth (fast):
 *   npx playwright test --config=playwright.demo-auth.config.ts --project=with-auth
 *
 * Run only WITHOUT auth (slow):
 *   npx playwright test --config=playwright.demo-auth.config.ts --project=without-auth
 *
 * Compare side-by-side (headed mode):
 *   npx playwright test --config=playwright.demo-auth.config.ts --headed
 */

import { defineConfig, devices } from '@playwright/test';
import * as path from 'path';

// Auth state file path
const AUTH_STATE = path.join(__dirname, 'auth', 'demo-app.storage-state.json');

export default defineConfig({
  testDir: './tests/auth',

  // Run performance demo tests
  testMatch: 'auth-performance-demo.spec.ts',

  // Global setup - runs ONCE before all tests
  globalSetup: require.resolve('./auth/demo-app.setup.ts'),

  // Run sequentially to see timing clearly
  fullyParallel: false,
  workers: 1,

  // No retries for demo
  retries: 0,

  // Timeouts
  timeout: 30000,
  expect: { timeout: 5000 },

  // Reporter - shows timing for each test
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report-demo-auth' }],
  ],

  // Shared settings
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
    screenshot: 'off',
    trace: 'off',
    // Uncomment to slow down actions for demo visibility:
    // launchOptions: { slowMo: 500 },
  },

  // ========================================
  // PROJECTS - Compare WITH vs WITHOUT Auth
  // ========================================
  projects: [
    // Setup project - runs first, saves auth state
    {
      name: 'setup',
      testMatch: /demo-app\.setup\.ts/,
    },

    // =======================================
    // WITH AUTH STATE (FAST)
    // =======================================
    // Login happens ONCE in setup
    // All tests reuse the saved cookies
    {
      name: 'with-auth',
      testMatch: 'auth-performance-demo.spec.ts',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        // KEY: Load saved authentication state
        storageState: AUTH_STATE,
      },
    },

    // =======================================
    // WITHOUT AUTH STATE (SLOW)
    // =======================================
    // Each test starts with fresh browser
    // Must login in beforeEach hook
    {
      name: 'without-auth',
      testMatch: 'auth-performance-demo.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        // No storageState = fresh browser each test
      },
    },
  ],
});
