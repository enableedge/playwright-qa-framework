// @ts-check
const { test, expect } = require('@playwright/test');
const {
  ApiClient,
  validateJsonContentType,
  validateRequiredFields,
  validateResponseTime,
} = require('../../utils/apiHelpers');

/**
 * ============================================
 * API TESTING WITH PLAYWRIGHT (Day 5)
 * ============================================
 *
 * WHAT YOU'LL LEARN:
 * ------------------
 * 1. How Playwright handles API requests (no axios/fetch needed!)
 * 2. Testing all CRUD operations (Create, Read, Update, Delete)
 * 3. Validating responses (status, headers, body, timing)
 * 4. Real-world API testing patterns
 *
 * WHY PLAYWRIGHT FOR API TESTING?
 * --------------------------------
 * - Same framework for UI and API tests (one tool to learn)
 * - Built-in request fixture handles cookies/sessions
 * - Automatic retries on flaky requests
 * - Easy to combine with browser tests
 * - No extra dependencies (axios, supertest, etc.)
 *
 * THE TEST API:
 * -------------
 * We're using our demo TODO app (demo-app/server.js)
 * - Local Express.js REST API
 * - Supports GET, POST, PUT, PATCH, DELETE
 * - Data actually persists during server runtime
 * - Reset endpoint for test isolation
 *
 * PREREQUISITES:
 * --------------
 * Start the demo app before running tests:
 *   npm run demo:start
 *
 * RUN THESE TESTS:
 * ----------------
 * npm run test:api          - Run all API tests
 * npm run test:api:posts    - Run only this file
 */

// Base URL for our demo TODO app
const API_BASE_URL = 'http://localhost:3000/api';

/**
 * ============================================
 * RESET STATE BEFORE EACH TEST
 * ============================================
 *
 * This ensures each test starts with a clean, known state.
 * This is a CRITICAL best practice for API testing!
 */
test.beforeEach(async ({ request }) => {
  const response = await request.post(`${API_BASE_URL}/todos/reset`);
  expect(response.status()).toBe(200);
  console.log('[SETUP] Reset todos to initial state');
});

/**
 * ============================================
 * READ OPERATIONS (GET)
 * ============================================
 *
 * GET requests retrieve data without modifying it.
 * These are the most common API operations.
 */
test.describe('GET /todos - Read Operations', () => {

  /**
   * ========================================
   * TEST: Get All Todos
   * ========================================
   *
   * The most basic API test - fetch a list of resources.
   *
   * WHAT WE'RE TESTING:
   * - Endpoint returns 200 OK
   * - Response is JSON
   * - Response is an array
   * - Array has expected items
   */
  test('should fetch all todos successfully', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    // Make the GET request
    const response = await api.get('/todos');

    // ASSERTION 1: Status code is 200 (OK)
    expect(response.status()).toBe(200);

    // ASSERTION 2: Response is JSON
    validateJsonContentType(response);

    // ASSERTION 3: Parse the JSON response
    const todos = await response.json();

    // ASSERTION 4: Response is an array
    expect(Array.isArray(todos)).toBe(true);

    // ASSERTION 5: Initial state has 3 todos
    expect(todos.length).toBe(3);

    // ASSERTION 6: Each todo has the expected structure
    const firstTodo = todos[0];
    validateRequiredFields(firstTodo, ['id', 'title', 'completed', 'createdAt']);

    console.log(`Fetched ${todos.length} todos successfully`);
  });

  /**
   * ========================================
   * TEST: Get Single Todo
   * ========================================
   *
   * Fetching a specific resource by ID.
   *
   * WHAT WE'RE TESTING:
   * - Correct endpoint format (/todos/{id})
   * - Returns single object (not array)
   * - Correct todo is returned (matching ID)
   */
  test('should fetch a single todo by ID', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const todoId = 1;

    // Make request for specific todo
    const response = await api.get(`/todos/${todoId}`);

    // Validate status
    expect(response.status()).toBe(200);

    // Parse response
    const todo = await response.json();
    console.log(`[API] Fetched todo: ${JSON.stringify(todo)}`);

    // Validate it's the correct todo
    expect(todo.id).toBe(todoId);
    expect(todo.title).toBe('Learn Playwright');

    // Validate structure
    expect(todo).toHaveProperty('completed');
    expect(todo).toHaveProperty('createdAt');

    // Validate data types
    expect(typeof todo.title).toBe('string');
    expect(typeof todo.completed).toBe('boolean');

    console.log(`Todo ${todoId}: "${todo.title}"`);
  });

  /**
   * ========================================
   * TEST: Response Time Validation
   * ========================================
   *
   * PERFORMANCE TESTING IS IMPORTANT!
   * Slow APIs = bad user experience
   */
  test('should respond within acceptable time', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const maxAllowedTime = 500; // Local API should be fast!

    // Make the request
    const response = await api.get('/todos');

    // Get the response time from our API client
    const responseTime = api.getLastRequestTime();

    // Validate response is successful
    expect(response.status()).toBe(200);

    // Validate response time
    validateResponseTime(responseTime, maxAllowedTime);

    console.log(`Response time: ${responseTime}ms (max allowed: ${maxAllowedTime}ms)`);
  });

  /**
   * ========================================
   * TEST: Filter Todos by Query Parameter
   * ========================================
   *
   * Our API supports filtering by completed status.
   */
  test('should filter todos by completed status', async ({ request }) => {
    // Get only completed todos
    const response = await request.get(`${API_BASE_URL}/todos`, {
      params: {
        completed: 'true',
      },
    });

    expect(response.status()).toBe(200);

    const todos = await response.json();

    // All returned todos should be completed
    expect(todos.length).toBeGreaterThan(0);
    todos.forEach((todo) => {
      expect(todo.completed).toBe(true);
    });

    console.log(`Found ${todos.length} completed todos`);
  });

  /**
   * ========================================
   * TEST: Handle Non-Existent Resource (404)
   * ========================================
   *
   * TESTING ERROR CASES IS CRITICAL!
   */
  test('should return 404 for non-existent todo', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const invalidTodoId = 99999;

    const response = await api.get(`/todos/${invalidTodoId}`);

    // Should return 404
    expect(response.status()).toBe(404);

    // Should have error message
    const body = await response.json();
    expect(body).toHaveProperty('error');

    console.log(`Correctly received 404 for todo ID ${invalidTodoId}`);
  });

});

/**
 * ============================================
 * CREATE OPERATIONS (POST)
 * ============================================
 *
 * POST requests create new resources.
 * Status code 201 = "Created"
 */
test.describe('POST /todos - Create Operations', () => {

  /**
   * ========================================
   * TEST: Create New Todo
   * ========================================
   *
   * WHAT WE'RE TESTING:
   * - POST request with JSON body
   * - Returns 201 Created
   * - Response includes the created resource
   * - Server assigns an ID
   */
  test('should create a new todo successfully', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    const newTodo = {
      title: 'Buy groceries',
      completed: false,
    };

    console.log('Creating todo:', newTodo.title);

    // Make POST request
    const response = await api.post('/todos', newTodo);

    // IMPORTANT: 201 = Created (not 200!)
    expect(response.status()).toBe(201);

    // Parse the response
    const createdTodo = await response.json();

    // The server should return the created todo WITH an ID
    expect(createdTodo).toHaveProperty('id');
    expect(createdTodo.id).toBeDefined();

    // Verify our data was saved correctly
    expect(createdTodo.title).toBe(newTodo.title);
    expect(createdTodo.completed).toBe(false);
    expect(createdTodo).toHaveProperty('createdAt');

    console.log(`Created todo with ID: ${createdTodo.id}`);
  });

  /**
   * ========================================
   * TEST: Validate Required Fields
   * ========================================
   *
   * APIs should validate input data and return errors.
   */
  test('should return 400 for missing title', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    // Try to create without title
    const invalidTodo = {
      completed: false,
    };

    const response = await api.post('/todos', invalidTodo);

    // Should return 400 Bad Request
    expect(response.status()).toBe(400);

    const body = await response.json();
    expect(body).toHaveProperty('error');
    expect(body.error).toContain('Title');

    console.log('Correctly rejected invalid todo');
  });

  /**
   * ========================================
   * TEST: Verify Todo Persists
   * ========================================
   *
   * Unlike JSONPlaceholder, our API actually saves data!
   */
  test('should persist created todo', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    // Create a todo
    const createResponse = await api.post('/todos', {
      title: 'Persistent todo',
    });
    expect(createResponse.status()).toBe(201);

    const created = await createResponse.json();

    // Fetch it back
    const getResponse = await api.get(`/todos/${created.id}`);
    expect(getResponse.status()).toBe(200);

    const fetched = await getResponse.json();
    expect(fetched.title).toBe('Persistent todo');

    console.log('Verified todo persists after creation');
  });

});

/**
 * ============================================
 * UPDATE OPERATIONS (PUT & PATCH)
 * ============================================
 *
 * PUT = Full replacement (send complete object)
 * PATCH = Partial update (send only changed fields)
 */
test.describe('PUT/PATCH /todos - Update Operations', () => {

  /**
   * ========================================
   * TEST: Full Update with PUT
   * ========================================
   *
   * PUT replaces the ENTIRE resource.
   */
  test('should update a todo completely with PUT', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const todoId = 1;

    // PUT requires the COMPLETE object
    const updatedTodo = {
      title: 'Completely Updated Title',
      completed: true,
    };

    console.log(`Updating todo ${todoId} with PUT...`);

    const response = await api.put(`/todos/${todoId}`, updatedTodo);

    // PUT returns 200 (OK)
    expect(response.status()).toBe(200);

    const result = await response.json();

    // Verify all fields were updated
    expect(result.id).toBe(todoId);
    expect(result.title).toBe(updatedTodo.title);
    expect(result.completed).toBe(true);
    expect(result).toHaveProperty('updatedAt');

    console.log(`Successfully updated todo ${todoId}`);
  });

  /**
   * ========================================
   * TEST: Partial Update with PATCH
   * ========================================
   *
   * PATCH only updates specified fields.
   */
  test('should partially update a todo with PATCH', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const todoId = 1;

    // Get original todo first
    const originalResponse = await api.get(`/todos/${todoId}`);
    const original = await originalResponse.json();

    // PATCH only sends the fields we want to change
    const partialUpdate = {
      completed: true,
      // Notice: we're NOT sending title
    };

    console.log(`Patching todo ${todoId} - marking as completed...`);

    const response = await api.patch(`/todos/${todoId}`, partialUpdate);

    expect(response.status()).toBe(200);

    const result = await response.json();

    // Completed should be updated
    expect(result.completed).toBe(true);

    // Title should remain unchanged
    expect(result.title).toBe(original.title);

    console.log(`Successfully patched todo ${todoId}`);
  });

  /**
   * ========================================
   * TEST: Update Non-Existent Todo
   * ========================================
   */
  test('should return 404 when updating non-existent todo', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    const response = await api.put('/todos/99999', {
      title: 'Will not work',
      completed: false,
    });

    expect(response.status()).toBe(404);
    console.log('Correctly returned 404 for non-existent todo');
  });

});

/**
 * ============================================
 * DELETE OPERATIONS
 * ============================================
 *
 * DELETE removes resources from the server.
 */
test.describe('DELETE /todos - Delete Operations', () => {

  /**
   * ========================================
   * TEST: Delete a Todo
   * ========================================
   */
  test('should delete a todo successfully', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const todoId = 1;

    // Verify it exists first
    const beforeResponse = await api.get(`/todos/${todoId}`);
    expect(beforeResponse.status()).toBe(200);

    console.log(`Deleting todo ${todoId}...`);

    // Delete it
    const deleteResponse = await api.delete(`/todos/${todoId}`);
    expect(deleteResponse.status()).toBe(200);

    // Verify it's gone
    const afterResponse = await api.get(`/todos/${todoId}`);
    expect(afterResponse.status()).toBe(404);

    console.log(`Successfully deleted todo ${todoId}`);
  });

  /**
   * ========================================
   * TEST: Delete Returns Deleted Item
   * ========================================
   */
  test('should return deleted todo info', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const todoId = 2;

    const response = await api.delete(`/todos/${todoId}`);

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('message');
    expect(body).toHaveProperty('todo');
    expect(body.todo.id).toBe(todoId);

    console.log(`Delete response included info about todo ${todoId}`);
  });

  /**
   * ========================================
   * TEST: Delete All Todos
   * ========================================
   */
  test('should delete all todos', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    // Delete all
    const deleteResponse = await request.delete(`${API_BASE_URL}/todos`);
    expect(deleteResponse.status()).toBe(200);

    // Verify empty
    const getResponse = await api.get('/todos');
    const todos = await getResponse.json();
    expect(todos.length).toBe(0);

    console.log('Successfully deleted all todos');
  });

  /**
   * ========================================
   * TEST: Delete Non-Existent Todo
   * ========================================
   */
  test('should return 404 when deleting non-existent todo', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    const response = await api.delete('/todos/99999');

    expect(response.status()).toBe(404);
    console.log('Correctly returned 404 for non-existent todo');
  });

});

/**
 * ============================================
 * HEADER VALIDATION TESTS
 * ============================================
 *
 * Headers carry important metadata about responses.
 */
test.describe('Response Headers Validation', () => {

  /**
   * ========================================
   * TEST: Content-Type Header
   * ========================================
   */
  test('should return correct Content-Type header', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    const response = await api.get('/todos/1');

    const headers = response.headers();

    // Validate Content-Type
    expect(headers['content-type']).toContain('application/json');

    console.log('Response Headers:');
    console.log(`  Content-Type: ${headers['content-type']}`);
  });

  /**
   * ========================================
   * TEST: Check Multiple Headers
   * ========================================
   */
  test('should have expected response headers', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    const response = await api.get('/todos');

    const headers = response.headers();

    // These headers should exist
    expect(headers).toHaveProperty('content-type');

    // Validate content type includes JSON
    validateJsonContentType(response);
  });

});

/**
 * ============================================
 * ERROR HANDLING & EDGE CASES
 * ============================================
 *
 * Good API tests cover error scenarios!
 */
test.describe('Error Handling & Edge Cases', () => {

  /**
   * ========================================
   * TEST: Invalid Endpoint
   * ========================================
   */
  test('should return 404 for invalid endpoint', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/invalid-endpoint`);

    expect(response.status()).toBe(404);
  });

  /**
   * ========================================
   * TEST: Empty Title Validation
   * ========================================
   */
  test('should reject empty title', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    const response = await api.post('/todos', {
      title: '   ', // Just whitespace
    });

    expect(response.status()).toBe(400);

    const body = await response.json();
    expect(body.error).toContain('Title');
  });

  /**
   * ========================================
   * TEST: Reset Endpoint
   * ========================================
   */
  test('should reset todos to initial state', async ({ request }) => {
    const api = new ApiClient(request, API_BASE_URL);

    // Delete all first
    await request.delete(`${API_BASE_URL}/todos`);

    // Reset
    const resetResponse = await request.post(`${API_BASE_URL}/todos/reset`);
    expect(resetResponse.status()).toBe(200);

    // Verify back to 3 todos
    const getResponse = await api.get('/todos');
    const todos = await getResponse.json();
    expect(todos.length).toBe(3);

    console.log('Reset endpoint works correctly');
  });

});

/**
 * ============================================
 * REAL-WORLD PATTERNS SUMMARY
 * ============================================
 *
 * WHEN TO USE API TESTS:
 * 1. Backend validation logic
 * 2. Data transformation
 * 3. Error responses
 * 4. Performance benchmarks
 * 5. Integration testing
 * 6. Test data setup (faster than UI)
 *
 * BEST PRACTICES:
 * 1. Test both success AND error cases
 * 2. Validate status codes carefully (200 vs 201 vs 204)
 * 3. Check response structure, not just status
 * 4. Include performance assertions
 * 5. Use helper functions for common validations
 * 6. Group tests by endpoint/resource
 * 7. Reset state before each test for isolation
 *
 * NEXT: See combined.spec.js for API + UI testing pattern!
 */
