// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * ============================================
 * PLAYWRIGHT CONFIGURATION
 * ============================================
 *
 * Day 4: Enhanced with Professional Reporting & Debugging
 * Day 7: CI/CD Integration with GitHub Actions
 * Day 8: Mobile Testing with Device Emulation
 *
 * This config now includes:
 * - Multi-format reporting (HTML, JSON, Console)
 * - Screenshots on failure
 * - Video recording for failed tests
 * - Trace collection for debugging
 * - Environment-aware settings
 * - CI/CD pipeline support with auto-starting local server
 *
 * Run tests:
 *   npm run test:dev      - Development environment
 *   npm run test:staging  - Staging environment
 *   npm run test:prod     - Production environment
 *   npm run test:ci       - CI environment (auto-starts server)
 *
 * View reports:
 *   npm run report        - Open HTML report
 *   npm run show:trace    - View trace file
 */

// Load environment-aware configuration
const config = require('./config');

// Log which environment we're using
config.debug();

module.exports = defineConfig({
  // ========================================
  // TEST LOCATION
  // ========================================
  testDir: './tests',

  // ========================================
  // EXECUTION SETTINGS (from environment config)
  // ========================================
  fullyParallel: config.execution.fullyParallel,
  forbidOnly: config.execution.forbidOnly,
  retries: config.execution.retries,
  workers: config.execution.workers,

  // ========================================
  // TIMEOUT SETTINGS (from environment config)
  // ========================================
  timeout: config.timeouts.test,
  expect: {
    timeout: config.timeouts.expect,
  },

  // ========================================
  // REPORTING CONFIGURATION (Day 4 Enhanced)
  // ========================================
  /**
   * Multiple reporters run simultaneously:
   * 1. 'list' - Real-time console output
   * 2. 'html' - Rich HTML report with screenshots/videos
   * 3. 'json' - Machine-readable for CI/CD integration
   *
   * The HTML report includes:
   * - Test execution timeline
   * - Screenshots embedded on failure
   * - Video playback for failed tests
   * - Trace viewer integration
   * - Filter by status (passed/failed/skipped)
   */
  reporter: config.reporting.reporter,

  // ========================================
  // OUTPUT DIRECTORIES
  // ========================================
  outputDir: config.outputDirs?.testResults || 'test-results',

  // ========================================
  // SHARED SETTINGS FOR ALL TESTS
  // ========================================
  use: {
    // Base URL - the most important environment-specific setting!
    baseURL: config.baseURL,

    // Browser behavior
    headless: config.browser.headless,
    viewport: config.browser.viewport,
    actionTimeout: config.timeouts.action,
    navigationTimeout: config.timeouts.navigation,

    // ======================================
    // DEBUGGING AIDS (Day 4 Focus)
    // ======================================

    /**
     * SCREENSHOTS
     * -----------
     * Automatically captures screenshot when test fails.
     * Screenshots are embedded in HTML report.
     * Saved to: test-results/<test-name>/test-failed-1.png
     */
    screenshot: config.reporting.screenshot,

    /**
     * VIDEO RECORDING
     * ---------------
     * Records video of test execution.
     * 'retain-on-failure' = Only keep videos for failed tests (saves disk space)
     * Saved to: test-results/<test-name>/video.webm
     * Playable directly in HTML report!
     */
    video: config.reporting.video,

    /**
     * TRACE RECORDING
     * ---------------
     * Traces capture EVERYTHING:
     * - DOM snapshots at each step
     * - Network requests/responses
     * - Console logs
     * - Action timeline
     *
     * View with: npx playwright show-trace <trace-file>
     * Saved to: test-results/<test-name>/trace.zip
     */
    trace: config.reporting.trace,

    // Network settings
    ignoreHTTPSErrors: config.network.ignoreHTTPSErrors,
    extraHTTPHeaders: config.network.extraHTTPHeaders,
  },

  // ========================================
  // BROWSER PROJECTS
  // ========================================
  projects: [
    // ======================================
    // DESKTOP BROWSERS
    // ======================================
    {
      name: 'chromium',
      testIgnore: /mobile\/.*\.spec\.js/, // Don't run mobile tests on desktop
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          slowMo: config.browser.slowMo,
        },
      },
    },

    // Uncomment to test on Firefox
    // {
    //   name: 'firefox',
    //   use: {
    //     ...devices['Desktop Firefox'],
    //     launchOptions: {
    //       slowMo: config.browser.slowMo,
    //     },
    //   },
    // },

    // Uncomment to test on Safari
    // {
    //   name: 'webkit',
    //   use: {
    //     ...devices['Desktop Safari'],
    //     launchOptions: {
    //       slowMo: config.browser.slowMo,
    //     },
    //   },
    // },

    // ======================================
    // MOBILE DEVICES (Day 8)
    // ======================================
    /**
     * Mobile testing is crucial for Indian market:
     * - 60%+ users are mobile-first
     * - Budget Android phones dominate
     * - UPI payments are mobile-centric
     *
     * Run mobile tests only:
     *   npm run test:mobile
     *
     * Run specific device:
     *   npx playwright test --project="Mobile Chrome"
     */
    {
      name: 'Mobile-Chrome',
      testMatch: /mobile\/.*\.spec\.js/,
      use: {
        ...devices['Pixel 5'],
      },
    },

    {
      name: 'Mobile-Safari',
      testMatch: /mobile\/.*\.spec\.js/,
      use: {
        ...devices['iPhone 12'],
      },
    },

    // Indian Budget Phone (Redmi Note 12 - most popular)
    {
      name: 'Redmi-Note-12',
      testMatch: /mobile\/.*\.spec\.js/,
      use: {
        viewport: { width: 393, height: 873 },
        deviceScaleFactor: 2.75,
        isMobile: true,
        hasTouch: true,
        userAgent: 'Mozilla/5.0 (Linux; Android 13; 23021RAA2Y) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36',
      },
    },

    // Budget Android (360x640 - common in tier 2/3 cities)
    {
      name: 'Budget-Android',
      testMatch: /mobile\/.*\.spec\.js/,
      use: {
        viewport: { width: 360, height: 640 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        userAgent: 'Mozilla/5.0 (Linux; Android 10; Generic) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.210 Mobile Safari/537.36',
      },
    },

    // Tablet
    {
      name: 'iPad-Mini',
      testMatch: /mobile\/.*\.spec\.js/,
      use: {
        ...devices['iPad Mini'],
      },
    },
  ],

  // ========================================
  // METADATA (shown in reports)
  // ========================================
  metadata: {
    environment: config.environment,
    baseURL: config.baseURL,
    // CI metadata (automatically populated by GitHub Actions)
    branch: process.env.GITHUB_REF_NAME || process.env.GIT_BRANCH || 'local',
    commit: process.env.GITHUB_SHA?.substring(0, 7) || process.env.GIT_COMMIT || 'local',
    runId: process.env.GITHUB_RUN_ID || 'local',
    actor: process.env.GITHUB_ACTOR || 'local',
  },

  // ========================================
  // WEB SERVER (Day 7: CI/CD Support)
  // ========================================
  /**
   * Automatically start the demo server before tests.
   * This solves the "local app in CI" problem!
   *
   * How it works:
   * 1. Playwright starts the command before running tests
   * 2. Waits for the URL to be available
   * 3. Runs all tests
   * 4. Shuts down the server when done
   *
   * This runs in ALL environments, but is especially useful for CI
   * where the app isn't already running.
   */
  webServer: {
    // Command to start your application
    command: 'npm run demo:start',

    // URL to wait for before starting tests
    url: 'http://localhost:3000',

    // Reuse existing server if already running (for local dev)
    // In CI, this will be false since nothing is running yet
    reuseExistingServer: !process.env.CI,

    // How long to wait for server to start (30 seconds)
    timeout: 30000,

    // Show server output in console (helpful for debugging)
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
