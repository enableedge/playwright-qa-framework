// @ts-check
/**
 * Triage bench: tests that fail on purpose, each with a known cause (see labels.json).
 * Used to score Enable Edge PR Triage. Run: npx playwright test -c triage-bench
 */
const { defineConfig, devices } = require('@playwright/test');

const PORT = 3100;

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 2,
  timeout: 20000,
  expect: { timeout: 3000 },
  reporter: [
    ['list'],
    ['json', { outputFile: 'results/results.json' }],
    ['junit', { outputFile: 'results/junit.xml' }],
  ],
  outputDir: 'results/artifacts',
  use: {
    baseURL: `http://localhost:${PORT}`,
    headless: true,
    actionTimeout: 4000,
    navigationTimeout: 8000,
    screenshot: 'only-on-failure',
    trace: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node ../demo-app/server.js',
    url: `http://localhost:${PORT}/api/todos`,
    reuseExistingServer: false,
    env: {
      PORT: String(PORT),
      BUG_LOWERCASE_TITLES: '1',
      BUG_DELETE_NOOP: '1',
      BUG_FILTER_IGNORED: '1',
      STATS_COLD_START_MS: '5000',
      SIMULATE_DB_DOWN: '1',
    },
  },
});
