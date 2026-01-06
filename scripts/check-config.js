/**
 * Script to check current configuration
 * Usage: node scripts/check-config.js
 *        TEST_ENV=ci node scripts/check-config.js
 */
const config = require('../config');
config.debug();
