// @ts-check

/**
 * ============================================
 * CI/CD ENVIRONMENT CONFIGURATION
 * ============================================
 *
 * Day 7: Settings specific to CI/CD pipelines (GitHub Actions, Jenkins, etc.)
 *
 * CI ENVIRONMENT CHARACTERISTICS:
 * - Always headless (no GUI in CI)
 * - Parallel execution (maximize speed)
 * - Retries for flaky tests
 * - Full reporting for debugging failures
 * - Optimized timeouts
 *
 * KEY DIFFERENCES FROM OTHER ENVIRONMENTS:
 * - No slowMo (run at full speed)
 * - More retries (CI can have flakiness)
 * - Always capture artifacts on failure
 * - Stricter checks (forbidOnly: true)
 */

module.exports = {
  // Environment identifier
  name: 'ci',

  // ========================================
  // APPLICATION URLs
  // ========================================
  // In CI, we start the local demo server
  // The webServer config in playwright.config.js handles this
  baseURL: process.env.CI_BASE_URL || 'http://localhost:3000',
  apiURL: process.env.CI_API_URL || 'http://localhost:3000/api',

  // ========================================
  // CI-SPECIFIC BROWSER SETTINGS
  // ========================================
  browser: {
    // ALWAYS headless in CI - no GUI available
    headless: true,

    // No slowdown - run at maximum speed
    slowMo: 0,

    // Standard viewport
    viewport: {
      width: 1280,
      height: 720,
    },
  },

  // ========================================
  // CI-SPECIFIC TIMEOUTS
  // ========================================
  // CI servers can be slower - give more time
  timeouts: {
    test: 60000,       // 60 seconds per test
    action: 30000,     // 30 seconds per action
    navigation: 60000, // 60 seconds for page loads
    expect: 15000,     // 15 seconds for assertions (CI can be slow)
  },

  // ========================================
  // CI-SPECIFIC EXECUTION
  // ========================================
  execution: {
    // Full parallel execution for speed
    fullyParallel: true,

    // 2 retries - CI environments can be flaky
    retries: 0,

    // Use all available CPU cores
    // GitHub Actions runners have 2 cores
    workers: process.env.CI_WORKERS || '100%',

    // CRITICAL: Fail if test.only is committed
    // This prevents accidental focused tests in CI
    forbidOnly: true,
  },

  // ========================================
  // CI-SPECIFIC REPORTING
  // ========================================
  reporting: {
    // Use HTML reporter for CI (generates downloadable report)
    // Note: 'list' output still shows in console automatically
    reporter: 'html',

    // Capture everything on failure for debugging
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  // ========================================
  // CI-SPECIFIC NETWORK
  // ========================================
  network: {
    // Ignore HTTPS errors (self-signed certs in CI)
    ignoreHTTPSErrors: true,

    // Add CI-specific headers for tracking
    extraHTTPHeaders: {
      'X-Test-Environment': 'ci',
      'X-CI-Run': process.env.GITHUB_RUN_ID || 'local',
    },
  },

  // ========================================
  // CI-SPECIFIC TEST DATA
  // ========================================
  testData: {
    // Use GitHub Secrets for credentials
    testUser: {
      email: process.env.CI_TEST_USER || 'valid@example.com',
      password: process.env.CI_TEST_PASSWORD || 'SecurePass123!',
    },
  },

  // ========================================
  // CI-SPECIFIC OUTPUT DIRECTORIES
  // ========================================
  outputDirs: {
    testResults: 'test-results',
    htmlReport: 'playwright-report',
    traces: 'test-results/traces',
  },
};
