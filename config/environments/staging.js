// @ts-check

/**
 * ============================================
 * STAGING ENVIRONMENT CONFIGURATION
 * ============================================
 *
 * Settings specific to the STAGING environment.
 * Staging is a "production-like" environment for final testing.
 *
 * STAGING ENVIRONMENT CHARACTERISTICS:
 * - Headless browser (faster execution)
 * - Production-like timeouts
 * - Some retries (staging can be flaky)
 * - Full reporting for QA review
 */

module.exports = {
  // Environment identifier
  name: 'staging',

  // ========================================
  // APPLICATION URLs
  // ========================================
  baseURL: process.env.STAGING_BASE_URL || 'https://staging.playwright.dev',
  apiURL: process.env.STAGING_API_URL || 'https://api.staging.example.com',

  // ========================================
  // STAGING-SPECIFIC BROWSER SETTINGS
  // ========================================
  browser: {
    // Headless for faster execution
    headless: true,

    // No slowdown - run at full speed
    slowMo: 0,

    viewport: {
      width: 1280,
      height: 720,
    },
  },

  // ========================================
  // STAGING-SPECIFIC TIMEOUTS
  // ========================================
  // Moderate timeouts - staging should be stable
  timeouts: {
    test: 45000,      // 45 seconds per test
    action: 20000,    // 20 seconds per action
    navigation: 45000, // 45 seconds for page loads
    expect: 7500,     // 7.5 seconds for assertions
  },

  // ========================================
  // STAGING-SPECIFIC EXECUTION
  // ========================================
  execution: {
    // Parallel execution for faster feedback
    fullyParallel: true,

    // 1 retry - staging can have occasional flakiness
    retries: 1,

    // Half the available workers
    workers: '50%',

    // Still allow test.only for debugging
    forbidOnly: false,
  },

  // ========================================
  // STAGING-SPECIFIC REPORTING
  // ========================================
  reporting: {
    reporter: 'html', // Full HTML report for QA review
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  // ========================================
  // STAGING-SPECIFIC NETWORK
  // ========================================
  network: {
    // Staging should have valid certs, but allow override
    ignoreHTTPSErrors: process.env.STAGING_IGNORE_HTTPS === 'true',

    extraHTTPHeaders: {
      'X-Test-Environment': 'staging',
    },
  },

  // ========================================
  // STAGING-SPECIFIC TEST DATA
  // ========================================
  testData: {
    testUser: {
      email: process.env.STAGING_TEST_USER || 'test@staging.example.com',
      password: process.env.STAGING_TEST_PASSWORD || '',
    },
  },
};
