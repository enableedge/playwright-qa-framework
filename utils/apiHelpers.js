// @ts-check

/**
 * ============================================
 * API HELPER UTILITIES (Day 5)
 * ============================================
 *
 * Reusable functions for API testing with Playwright.
 *
 * WHY USE HELPERS?
 * ----------------
 * 1. DRY (Don't Repeat Yourself) - write once, use everywhere
 * 2. Consistent error handling across all API tests
 * 3. Easy to update when API changes (change in one place)
 * 4. Makes tests more readable and focused on business logic
 *
 * PLAYWRIGHT'S REQUEST CONTEXT:
 * -----------------------------
 * Playwright provides a built-in `request` fixture that:
 * - Handles cookies and sessions automatically
 * - Supports all HTTP methods (GET, POST, PUT, DELETE, PATCH)
 * - Returns responses with easy-to-use methods (.json(), .text(), .status())
 * - Can share authentication state with browser tests
 *
 * USAGE IN TESTS:
 * ---------------
 * const { ApiClient, validateResponse, measureResponseTime } = require('../utils/apiHelpers');
 *
 * test('example', async ({ request }) => {
 *   const api = new ApiClient(request, 'https://api.example.com');
 *   const response = await api.get('/users');
 *   validateResponse(response, 200);
 * });
 */

/**
 * ============================================
 * API CLIENT CLASS
 * ============================================
 *
 * A wrapper around Playwright's request context that provides:
 * - Consistent base URL handling
 * - Built-in timing for all requests
 * - Automatic JSON content-type for POST/PUT requests
 * - Easy method chaining
 */
class ApiClient {
  /**
   * Create a new API client instance
   *
   * @param {import('@playwright/test').APIRequestContext} request - Playwright's request context
   * @param {string} baseURL - The base URL for all API requests
   *
   * @example
   * const api = new ApiClient(request, 'https://jsonplaceholder.typicode.com');
   */
  constructor(request, baseURL) {
    this.request = request;
    this.baseURL = baseURL;

    // Track the last request timing (useful for performance tests)
    this.lastRequestTime = 0;
  }

  /**
   * ========================================
   * GET REQUEST
   * ========================================
   *
   * Fetch data from the API.
   *
   * @param {string} endpoint - The API endpoint (e.g., '/posts', '/users/1')
   * @param {object} options - Additional options (headers, params, etc.)
   * @returns {Promise<import('@playwright/test').APIResponse>}
   *
   * @example
   * // Get all posts
   * const response = await api.get('/posts');
   *
   * // Get single post
   * const response = await api.get('/posts/1');
   *
   * // Get with query parameters
   * const response = await api.get('/posts', { params: { userId: 1 } });
   */
  async get(endpoint, options = {}) {
    const startTime = Date.now();

    const response = await this.request.get(`${this.baseURL}${endpoint}`, {
      ...options,
    });

    this.lastRequestTime = Date.now() - startTime;
    console.log(`[API] GET ${endpoint} - ${response.status()} (${this.lastRequestTime}ms)`);

    return response;
  }

  /**
   * ========================================
   * POST REQUEST
   * ========================================
   *
   * Create new data on the API.
   *
   * @param {string} endpoint - The API endpoint
   * @param {object} data - The data to send in the request body
   * @param {object} options - Additional options
   * @returns {Promise<import('@playwright/test').APIResponse>}
   *
   * @example
   * const response = await api.post('/posts', {
   *   title: 'My New Post',
   *   body: 'This is the content',
   *   userId: 1
   * });
   */
  async post(endpoint, data, options = {}) {
    const startTime = Date.now();

    const response = await this.request.post(`${this.baseURL}${endpoint}`, {
      data,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    this.lastRequestTime = Date.now() - startTime;
    console.log(`[API] POST ${endpoint} - ${response.status()} (${this.lastRequestTime}ms)`);

    return response;
  }

  /**
   * ========================================
   * PUT REQUEST
   * ========================================
   *
   * Update existing data (full replacement).
   *
   * @param {string} endpoint - The API endpoint
   * @param {object} data - The complete updated data
   * @param {object} options - Additional options
   * @returns {Promise<import('@playwright/test').APIResponse>}
   *
   * @example
   * const response = await api.put('/posts/1', {
   *   id: 1,
   *   title: 'Updated Title',
   *   body: 'Updated content',
   *   userId: 1
   * });
   */
  async put(endpoint, data, options = {}) {
    const startTime = Date.now();

    const response = await this.request.put(`${this.baseURL}${endpoint}`, {
      data,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    this.lastRequestTime = Date.now() - startTime;
    console.log(`[API] PUT ${endpoint} - ${response.status()} (${this.lastRequestTime}ms)`);

    return response;
  }

  /**
   * ========================================
   * PATCH REQUEST
   * ========================================
   *
   * Partially update existing data.
   *
   * @param {string} endpoint - The API endpoint
   * @param {object} data - Only the fields to update
   * @param {object} options - Additional options
   * @returns {Promise<import('@playwright/test').APIResponse>}
   *
   * @example
   * // Only update the title, keep everything else
   * const response = await api.patch('/posts/1', {
   *   title: 'Just the new title'
   * });
   */
  async patch(endpoint, data, options = {}) {
    const startTime = Date.now();

    const response = await this.request.patch(`${this.baseURL}${endpoint}`, {
      data,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    this.lastRequestTime = Date.now() - startTime;
    console.log(`[API] PATCH ${endpoint} - ${response.status()} (${this.lastRequestTime}ms)`);

    return response;
  }

  /**
   * ========================================
   * DELETE REQUEST
   * ========================================
   *
   * Remove data from the API.
   *
   * @param {string} endpoint - The API endpoint
   * @param {object} options - Additional options
   * @returns {Promise<import('@playwright/test').APIResponse>}
   *
   * @example
   * const response = await api.delete('/posts/1');
   */
  async delete(endpoint, options = {}) {
    const startTime = Date.now();

    const response = await this.request.delete(`${this.baseURL}${endpoint}`, {
      ...options,
    });

    this.lastRequestTime = Date.now() - startTime;
    console.log(`[API] DELETE ${endpoint} - ${response.status()} (${this.lastRequestTime}ms)`);

    return response;
  }

  /**
   * Get the response time of the last request in milliseconds
   * @returns {number}
   */
  getLastRequestTime() {
    return this.lastRequestTime;
  }
}

/**
 * ============================================
 * RESPONSE VALIDATION HELPERS
 * ============================================
 *
 * Standalone functions for validating API responses.
 * These work with Playwright's expect() for clear assertions.
 */

/**
 * Validate response status code
 *
 * @param {import('@playwright/test').APIResponse} response
 * @param {number} expectedStatus
 *
 * @example
 * validateStatus(response, 200);
 * validateStatus(response, 201); // for POST creating new resource
 * validateStatus(response, 404); // for testing not found
 */
function validateStatus(response, expectedStatus) {
  const actualStatus = response.status();
  if (actualStatus !== expectedStatus) {
    throw new Error(
      `Expected status ${expectedStatus}, got ${actualStatus}. URL: ${response.url()}`
    );
  }
}

/**
 * Validate response is JSON and has expected Content-Type
 *
 * @param {import('@playwright/test').APIResponse} response
 *
 * @example
 * validateJsonContentType(response);
 */
function validateJsonContentType(response) {
  const contentType = response.headers()['content-type'];
  if (!contentType || !contentType.includes('application/json')) {
    throw new Error(
      `Expected Content-Type to include 'application/json', got '${contentType}'`
    );
  }
}

/**
 * Validate response body has required fields
 *
 * @param {object} body - The parsed JSON response body
 * @param {string[]} requiredFields - Array of field names that must exist
 *
 * @example
 * const body = await response.json();
 * validateRequiredFields(body, ['id', 'title', 'body', 'userId']);
 */
function validateRequiredFields(body, requiredFields) {
  const missingFields = requiredFields.filter((field) => !(field in body));
  if (missingFields.length > 0) {
    throw new Error(
      `Response missing required fields: ${missingFields.join(', ')}`
    );
  }
}

/**
 * Validate response time is under a threshold
 *
 * @param {number} actualTime - The actual response time in ms
 * @param {number} maxTime - Maximum allowed time in ms (default: 1000ms)
 *
 * @example
 * validateResponseTime(api.getLastRequestTime(), 500); // Must be under 500ms
 */
function validateResponseTime(actualTime, maxTime = 1000) {
  if (actualTime > maxTime) {
    throw new Error(
      `Response time ${actualTime}ms exceeded maximum ${maxTime}ms`
    );
  }
}

/**
 * ============================================
 * ALL-IN-ONE RESPONSE VALIDATOR
 * ============================================
 *
 * Combines multiple validations into one call.
 * Great for standard API response checks.
 */

/**
 * Comprehensive response validation
 *
 * @param {import('@playwright/test').APIResponse} response
 * @param {object} options
 * @param {number} options.status - Expected status code
 * @param {string[]} [options.requiredFields] - Fields that must exist in response
 * @param {number} [options.maxTime] - Maximum response time in ms
 * @param {boolean} [options.checkJson] - Validate JSON content type (default: true)
 *
 * @example
 * await validateResponse(response, {
 *   status: 200,
 *   requiredFields: ['id', 'title'],
 *   maxTime: 500,
 *   checkJson: true
 * });
 */
async function validateResponse(response, options) {
  const { status, requiredFields, maxTime, checkJson = true } = options;

  // Validate status code
  validateStatus(response, status);

  // Validate JSON content type
  if (checkJson) {
    validateJsonContentType(response);
  }

  // Validate required fields if specified
  if (requiredFields && requiredFields.length > 0) {
    const body = await response.json();
    validateRequiredFields(body, requiredFields);
  }

  // Note: maxTime validation should be done separately with api.getLastRequestTime()
}

/**
 * ============================================
 * DATA EXTRACTION HELPERS
 * ============================================
 *
 * Helpers for extracting and transforming response data.
 */

/**
 * Safely extract JSON from response with error handling
 *
 * @param {import('@playwright/test').APIResponse} response
 * @returns {Promise<object|null>}
 *
 * @example
 * const data = await safeJson(response);
 * if (data) {
 *   console.log(data.title);
 * }
 */
async function safeJson(response) {
  try {
    return await response.json();
  } catch (error) {
    console.error('Failed to parse JSON response:', error.message);
    return null;
  }
}

/**
 * Extract a specific field from the response
 *
 * @param {import('@playwright/test').APIResponse} response
 * @param {string} fieldName
 * @returns {Promise<any>}
 *
 * @example
 * const id = await extractField(response, 'id');
 * const title = await extractField(response, 'title');
 */
async function extractField(response, fieldName) {
  const body = await response.json();
  return body[fieldName];
}

/**
 * ============================================
 * TEST DATA GENERATORS
 * ============================================
 *
 * Helpers for generating test data.
 */

/**
 * Generate a unique test post
 *
 * @param {object} overrides - Override default values
 * @returns {object}
 *
 * @example
 * const post = generateTestPost();
 * // { title: 'Test Post 1234567890', body: '...', userId: 1 }
 *
 * const customPost = generateTestPost({ title: 'My Custom Title' });
 * // { title: 'My Custom Title', body: '...', userId: 1 }
 */
function generateTestPost(overrides = {}) {
  const timestamp = Date.now();
  return {
    title: `Test Post ${timestamp}`,
    body: `This is a test post created at ${new Date().toISOString()}`,
    userId: 1,
    ...overrides,
  };
}

/**
 * Generate a unique test user
 *
 * @param {object} overrides - Override default values
 * @returns {object}
 */
function generateTestUser(overrides = {}) {
  const timestamp = Date.now();
  return {
    name: `Test User ${timestamp}`,
    username: `testuser${timestamp}`,
    email: `test${timestamp}@example.com`,
    ...overrides,
  };
}

/**
 * ============================================
 * EXPORTS
 * ============================================
 */
module.exports = {
  // Main API client class
  ApiClient,

  // Individual validators
  validateStatus,
  validateJsonContentType,
  validateRequiredFields,
  validateResponseTime,

  // Combined validator
  validateResponse,

  // Data extraction
  safeJson,
  extractField,

  // Test data generators
  generateTestPost,
  generateTestUser,
};
