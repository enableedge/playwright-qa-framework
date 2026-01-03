// @ts-check

/**
 * ============================================
 * PRODUCTION ENVIRONMENT CONFIGURATION
 * ============================================
 *
 * Settings specific to the PRODUCTION environment.
 *
 * PRODUCTION TESTING CHARACTERISTICS:
 * - Headless, fast execution
 * - Strict timeouts (prod should be fast)
 * - Multiple retries (must be reliable)
 * - Minimal footprint (don't stress prod)
 * - READ-ONLY tests only (never modify prod data!)
 *
 * WARNING: Only run smoke tests against production!
 * Never run destructive tests that create/modify/delete data.
 */

module.exports = {
  // Environment identifier
  name: 'prod',

  // ========================================
  // APPLICATION URLs
  // ========================================
  baseURL: process.env.PROD_BASE_URL || 'https://playwright.dev',
  apiURL: process.env.PROD_API_URL || 'https://api.example.com',

  // ========================================
  // PROD-SPECIFIC BROWSER SETTINGS
  // ========================================
  browser: {
    // Always headless in production
    headless: true,

    // No slowdown - production should be fast
    slowMo: 0,

    viewport: {
      width: 1280,
      height: 720,
    },
  },

  // ========================================
  // PROD-SPECIFIC TIMEOUTS
  // ========================================
  // Strict timeouts - production should be responsive
  timeouts: {
    test: 30000,      // 30 seconds max per test
    action: 10000,    // 10 seconds per action
    navigation: 30000, // 30 seconds for page loads
    expect: 5000,     // 5 seconds for assertions
  },

  // ========================================
  // PROD-SPECIFIC EXECUTION
  // ========================================
  execution: {
    // Parallel for speed, but limited workers
    fullyParallel: true,

    // 2 retries - production tests MUST pass
    retries: 2,

    // Limited workers to not stress production
    workers: 2,

    // STRICT: No test.only allowed in prod runs
    forbidOnly: true,
  },

  // ========================================
  // PROD-SPECIFIC REPORTING
  // ========================================
  reporting: {
    // JSON for CI/CD integration + HTML for humans
    reporter: [['html'], ['json', { outputFile: 'test-results/results.json' }]],
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  // ========================================
  // PROD-SPECIFIC NETWORK
  // ========================================
  network: {
    // NEVER ignore HTTPS errors in production
    ignoreHTTPSErrors: false,

    extraHTTPHeaders: {
      'X-Test-Environment': 'production',
      // Add monitoring headers so ops knows it's a test
      'X-Synthetic-Test': 'true',
    },
  },

  // ========================================
  // PROD-SPECIFIC TEST DATA
  // ========================================
  // WARNING: Use read-only test accounts in production!
  testData: {
    testUser: {
      email: process.env.PROD_TEST_USER || '',
      password: process.env.PROD_TEST_PASSWORD || '',
    },
    // Flag to remind developers this is PROD
    isProduction: true,
    // Only run smoke tests in prod
    allowedTestTags: ['@smoke', '@readonly'],
  },
};
