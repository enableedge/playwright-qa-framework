// @ts-check

/**
 * ============================================
 * ENVIRONMENT CONFIGURATION LOADER
 * ============================================
 *
 * This is the "brain" of the configuration system.
 * It loads the correct environment config and merges it with base config.
 *
 * HOW IT WORKS:
 * 1. Reads TEST_ENV from environment variable (or defaults to 'dev')
 * 2. Loads the base configuration
 * 3. Loads the environment-specific configuration
 * 4. Deep merges them (environment overrides base)
 * 5. Exports the final configuration
 *
 * USAGE:
 *   const config = require('./config');
 *   console.log(config.baseURL);  // Gets correct URL for current env
 */

const baseConfig = require('./base.config');

// ========================================
// ENVIRONMENT DETECTION
// ========================================
// Priority: TEST_ENV > CI detection > NODE_ENV > default 'dev'
// If running in CI (GitHub Actions sets CI=true), default to 'ci' environment
const detectEnvironment = () => {
  // Explicit TEST_ENV takes priority
  if (process.env.TEST_ENV) {
    return process.env.TEST_ENV;
  }
  // Auto-detect CI environment
  if (process.env.CI === 'true') {
    return 'ci';
  }
  // Fall back to NODE_ENV or 'dev'
  return process.env.NODE_ENV || 'dev';
};

const environment = detectEnvironment();

// Valid environments (Day 7: Added 'ci')
const validEnvironments = ['dev', 'staging', 'prod', 'ci'];

// Validate environment
if (!validEnvironments.includes(environment)) {
  console.error(`
    ============================================
    ERROR: Invalid environment "${environment}"
    ============================================
    Valid environments are: ${validEnvironments.join(', ')}

    Set the environment using:
      - TEST_ENV=staging npm test
      - npm run test:staging
    ============================================
  `);
  process.exit(1);
}

// ========================================
// LOAD ENVIRONMENT CONFIG
// ========================================
let envConfig;
try {
  envConfig = require(`./environments/${environment}`);
  console.log(`[Config] Loaded environment: ${environment.toUpperCase()}`);
} catch (error) {
  console.error(`
    ============================================
    ERROR: Could not load config for "${environment}"
    ============================================
    Make sure the file exists:
      config/environments/${environment}.js
    ============================================
  `);
  process.exit(1);
}

// ========================================
// DEEP MERGE FUNCTION
// ========================================
/**
 * Deep merge two objects. Source values override target values.
 * @param {Object} target - Base object
 * @param {Object} source - Object with overrides
 * @returns {Object} - Merged object
 */
function deepMerge(target, source) {
  const result = { ...target };

  for (const key in source) {
    if (source[key] instanceof Object && key in target && target[key] instanceof Object) {
      // Recursively merge nested objects
      result[key] = deepMerge(target[key], source[key]);
    } else {
      // Override with source value
      result[key] = source[key];
    }
  }

  return result;
}

// ========================================
// MERGE CONFIGURATIONS
// ========================================
const config = deepMerge(baseConfig, envConfig);

// Add convenience properties
config.environment = environment;
config.isProduction = environment === 'prod';
config.isDevelopment = environment === 'dev';
config.isStaging = environment === 'staging';

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Get a config value with a fallback
 * @param {string} path - Dot-notation path (e.g., 'timeouts.action')
 * @param {*} fallback - Default value if path not found
 * @returns {*} - Config value or fallback
 */
config.get = function(path, fallback = undefined) {
  const keys = path.split('.');
  let value = config;

  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return fallback;
    }
  }

  return value;
};

/**
 * Log current configuration (for debugging)
 */
config.debug = function() {
  console.log('\n============================================');
  console.log('CURRENT CONFIGURATION');
  console.log('============================================');
  console.log(`Environment: ${config.environment.toUpperCase()}`);
  console.log(`Base URL: ${config.baseURL}`);
  console.log(`Headless: ${config.browser?.headless}`);
  console.log(`Timeout: ${config.timeouts?.test}ms`);
  console.log(`Retries: ${config.execution?.retries}`);
  console.log('============================================\n');
};

// ========================================
// EXPORT
// ========================================
module.exports = config;
