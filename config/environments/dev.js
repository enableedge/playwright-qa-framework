// @ts-check

/**
 * ============================================
 * DEVELOPMENT ENVIRONMENT CONFIGURATION
 * ============================================
 *
 * Settings specific to the DEVELOPMENT environment.
 * These values OVERRIDE the base.config.js settings.
 *
 * DEV ENVIRONMENT CHARACTERISTICS:
 * - Headed browser (see what's happening)
 * - Slower execution for debugging
 * - More verbose logging
 * - Relaxed security (ignore HTTPS errors)
 * - No retries (fail fast, fix fast)
 */

module.exports = {
  // Environment identifier
  name: 'dev',

  // ========================================
  // APPLICATION URLs
  // ========================================
  // Local demo app (Day 8: Mobile testing)
  baseURL: process.env.DEV_BASE_URL || 'http://localhost:3000',

  // API endpoint (if your app has one)
  apiURL: process.env.DEV_API_URL || 'https://api.dev.example.com',

  // ========================================
  // DEV-SPECIFIC BROWSER SETTINGS
  // ========================================
  browser: {
    // Show the browser window (helpful for debugging)
    headless: false,

    // Slow down actions so you can see what's happening
    slowMo: 100,

    // Viewport (same as base, but you could override)
    viewport: {
      width: 1280,
      height: 720,
    },
  },

  // ========================================
  // DEV-SPECIFIC TIMEOUTS
  // ========================================
  // Longer timeouts for dev (slower servers, debugging)
  timeouts: {
    test: 60000,      // 60 seconds per test
    action: 30000,    // 30 seconds per action
    navigation: 60000, // 60 seconds for page loads
    expect: 10000,    // 10 seconds for assertions
  },

  // ========================================
  // DEV-SPECIFIC EXECUTION
  // ========================================
  execution: {
    // Don't run parallel in dev (easier to debug)
    fullyParallel: false,

    // No retries in dev - fail fast, fix fast
    retries: 0,

    // Single worker in dev for predictable execution
    workers: 1,

    // Allow test.only in dev (for focusing on single test)
    forbidOnly: false,
  },

  // ========================================
  // DEV-SPECIFIC REPORTING
  // ========================================
  reporting: {
    reporter: 'list', // Simple console output
    screenshot: 'on', // Always capture screenshots
    video: 'on',      // Always record video
    trace: 'on',      // Always record trace
  },

  // ========================================
  // DEV-SPECIFIC NETWORK
  // ========================================
  network: {
    // Ignore HTTPS errors (self-signed certs in dev)
    ignoreHTTPSErrors: true,

    // Add dev-specific headers if needed
    extraHTTPHeaders: {
      'X-Test-Environment': 'development',
    },
  },

  // ========================================
  // DEV-SPECIFIC TEST DATA
  // ========================================
  testData: {
    // Default test user for dev
    testUser: {
      email: process.env.DEV_TEST_USER || 'test@dev.example.com',
      // NEVER put real passwords here - use env vars
      password: process.env.DEV_TEST_PASSWORD || '',
    },
  },
};
