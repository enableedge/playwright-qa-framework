// @ts-check

/**
 * ============================================
 * BASE CONFIGURATION
 * ============================================
 *
 * This file contains settings that are SHARED across ALL environments.
 * Think of it as the "default" settings that every environment inherits.
 *
 * Environment-specific configs (dev, staging, prod) will OVERRIDE
 * these values where needed.
 *
 * WHY SEPARATE BASE CONFIG?
 * - DRY principle: Don't repeat yourself
 * - Consistency: Same browser settings everywhere
 * - Maintainability: Change once, applies everywhere
 */

module.exports = {
  // ========================================
  // BROWSER SETTINGS
  // ========================================
  browser: {
    // Default browser for tests
    defaultBrowser: 'chromium',

    // Viewport size (standard desktop)
    viewport: {
      width: 1280,
      height: 720,
    },

    // Slow down actions for debugging (milliseconds)
    // Set to 0 for full speed in CI
    slowMo: 0,
  },

  // ========================================
  // TIMEOUT SETTINGS
  // ========================================
  timeouts: {
    // Maximum time for a single test (30 seconds)
    test: 30000,

    // Maximum time for a single action (click, fill, etc.)
    action: 15000,

    // Maximum time to wait for navigation
    navigation: 30000,

    // Maximum time to wait for element to be visible
    expect: 5000,
  },

  // ========================================
  // TEST EXECUTION SETTINGS
  // ========================================
  execution: {
    // Run tests in parallel
    fullyParallel: true,

    // Number of retries for failed tests
    retries: 0,

    // Number of parallel workers (undefined = auto-detect)
    workers: undefined,

    // Fail build if test.only is left in code
    forbidOnly: false,
  },

  // ========================================
  // REPORTING SETTINGS (Day 4 - Enhanced)
  // ========================================
  reporting: {
    /**
     * Reporter Configuration
     * ----------------------
     * Multiple reporters can run simultaneously.
     * Common options:
     *   - 'list'  : Simple console output
     *   - 'html'  : Rich HTML report with screenshots/videos
     *   - 'json'  : Machine-readable JSON output
     *   - 'junit' : CI/CD compatible XML format
     *   - 'dot'   : Minimal dot output
     */
    reporter: [
      // Console output during test run
      ['list'],
      // HTML report for detailed analysis
      ['html', {
        outputFolder: 'playwright-report',
        open: 'never', // 'always', 'never', 'on-failure'
      }],
      // JSON for CI/CD integration
      ['json', {
        outputFile: 'test-results/results.json',
      }],
    ],

    /**
     * Screenshot Options
     * ------------------
     * 'off'             : No screenshots
     * 'on'              : Screenshot after each test
     * 'only-on-failure' : Screenshot only when test fails (RECOMMENDED)
     */
    screenshot: 'only-on-failure',

    /**
     * Video Recording Options
     * -----------------------
     * 'off'               : No video recording
     * 'on'                : Record video for every test
     * 'retain-on-failure' : Keep video only for failed tests (RECOMMENDED)
     * 'on-first-retry'    : Record video only on retry
     */
    video: 'retain-on-failure',

    /**
     * Trace Recording Options
     * -----------------------
     * Traces capture EVERYTHING: DOM snapshots, network, console logs
     * View with: npx playwright show-trace trace.zip
     *
     * 'off'               : No trace recording
     * 'on'                : Record trace for every test
     * 'retain-on-failure' : Keep trace only for failed tests (RECOMMENDED)
     * 'on-first-retry'    : Record trace only on retry
     */
    trace: 'retain-on-failure',
  },

  // ========================================
  // OUTPUT DIRECTORIES
  // ========================================
  outputDirs: {
    // Test artifacts (screenshots, videos, traces)
    testResults: 'test-results',
    // HTML report output
    htmlReport: 'playwright-report',
  },

  // ========================================
  // API/NETWORK SETTINGS
  // ========================================
  network: {
    // Ignore HTTPS errors (useful for self-signed certs in dev/staging)
    ignoreHTTPSErrors: false,

    // Extra HTTP headers to send with every request
    extraHTTPHeaders: {},
  },
};
