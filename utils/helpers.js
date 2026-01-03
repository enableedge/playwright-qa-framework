// @ts-check

/**
 * Utility helpers for Playwright tests
 *
 * Common reusable functions go here.
 */

/**
 * Wait for a specific amount of time
 * Use sparingly - prefer waiting for specific conditions
 * @param {number} ms - Milliseconds to wait
 */
async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Generate a random string (useful for test data)
 * @param {number} length - Length of string
 * @returns {string}
 */
function randomString(length = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Get current timestamp as string
 * @returns {string}
 */
function timestamp() {
  return new Date().toISOString();
}

module.exports = {
  sleep,
  randomString,
  timestamp,
};
