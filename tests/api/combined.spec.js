// @ts-check
const { test, expect } = require('@playwright/test');
const { ApiClient } = require('../../utils/apiHelpers');

/**
 * ============================================
 * COMBINED API + UI TESTING (Day 5)
 * ============================================
 *
 * THE KILLER FEATURE OF PLAYWRIGHT!
 * ----------------------------------
 * These tests demonstrate the real power of Playwright:
 * Using API to perform CRUD operations, then validating
 * the results are correctly displayed in the UI.
 *
 * PREREQUISITES:
 * --------------
 * Start the demo TODO app before running these tests:
 *   npm run demo:start
 *
 * Then run the tests:
 *   npm run demo:test
 *
 * WHY THIS PATTERN IS POWERFUL:
 * -----------------------------
 * 1. SPEED: Create test data via API in ~50ms vs 5+ seconds via UI
 * 2. RELIABILITY: API calls don't have flaky UI issues
 * 3. REAL VALIDATION: Verify the UI shows what the API created
 * 4. ISOLATION: Each test can set up its own data state
 *
 * REAL-WORLD USE CASES:
 * ---------------------
 * - E-commerce: Create product via API, verify in catalog
 * - Social media: Create post via API, verify in feed
 * - CRM: Create customer via API, verify in search
 * - Banking: Transfer via API, verify balance in dashboard
 */

// Demo app URLs
const API_BASE_URL = 'http://localhost:3000/api';
const UI_BASE_URL = 'http://localhost:3000';

/**
 * ============================================
 * HELPER: Reset app state before each test
 * ============================================
 */
test.beforeEach(async ({ request }) => {
  // Reset the TODO app to a clean state before each test
  const response = await request.post(`${API_BASE_URL}/todos/reset`);
  expect(response.status()).toBe(200);
});

/**
 * ============================================
 * PATTERN 1: CREATE via API, VERIFY via UI
 * ============================================
 *
 * The most common and powerful pattern:
 * - Use API to quickly create test data
 * - Use UI to verify it displays correctly to users
 */
test.describe('Pattern 1: Create via API, Verify via UI', () => {

  /**
   * Create a TODO via API, verify it appears in the UI list
   */
  test('should create todo via API and see it in UI', async ({ request, page }) => {
    const api = new ApiClient(request, API_BASE_URL);

    // ========================================
    // STEP 1: Create TODO via API (fast!)
    // ========================================
    console.log('\n[API] Creating todo...');
    const startApi = Date.now();

    const response = await api.post('/todos', {
      title: 'Buy groceries',
      completed: false,
    });

    expect(response.status()).toBe(201);
    const createdTodo = await response.json();

    console.log(`[API] Created in ${Date.now() - startApi}ms: "${createdTodo.title}" (ID: ${createdTodo.id})`);

    // ========================================
    // STEP 2: Verify in UI
    // ========================================
    console.log('[UI] Opening app and verifying...');
    const startUi = Date.now();

    await page.goto(UI_BASE_URL);

    // Wait for the todo list to load
    await expect(page.getByTestId('todo-list')).toBeVisible();

    // Verify our created todo appears in the list
    const todoItem = page.getByTestId(`todo-title-${createdTodo.id}`);
    await expect(todoItem).toBeVisible();
    await expect(todoItem).toHaveText('Buy milk');

    console.log(`[UI] Verified in ${Date.now() - startUi}ms`);
    console.log(`[TOTAL] API + UI completed in ${Date.now() - startApi}ms\n`);
  });

  /**
   * Create multiple TODOs via API, verify count in UI
   */
  test('should create multiple todos via API and verify count in UI', async ({ request, page }) => {
    const api = new ApiClient(request, API_BASE_URL);

    // ========================================
    // STEP 1: Create 3 new TODOs via API
    // ========================================
    console.log('\n[API] Creating 3 todos...');

    const todosToCreate = [
      { title: 'Morning run', completed: false },
      { title: 'Team meeting', completed: false },
      { title: 'Code review', completed: true },
    ];

    for (const todo of todosToCreate) {
      const response = await api.post('/todos', todo);
      expect(response.status()).toBe(201);
    }

    console.log('[API] Created 3 todos');

    // ========================================
    // STEP 2: Verify count in UI (3 new + 3 initial = 6)
    // ========================================
    await page.goto(UI_BASE_URL);
    await expect(page.getByTestId('todo-list')).toBeVisible();

    // Check the stats show correct counts
    // Initial state has 3 todos (1 completed, 2 active)
    // We added 3 more (1 completed, 2 active)
    // Total: 6 todos (2 completed, 4 active)
    await expect(page.getByTestId('todo-count')).toHaveText('6');
    await expect(page.getByTestId('completed-count')).toHaveText('2');
    await expect(page.getByTestId('active-count')).toHaveText('4');

    console.log('[UI] Verified all counts are correct\n');
  });

});

/**
 * ============================================
 * PATTERN 2: UPDATE via API, VERIFY via UI
 * ============================================
 *
 * Modify data through API, confirm UI reflects changes
 */
test.describe('Pattern 2: Update via API, Verify via UI', () => {

  /**
   * Mark a TODO as completed via API, verify checkbox is checked in UI
   */
  test('should mark todo complete via API and see checkbox checked in UI', async ({ request, page }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const todoId = 1; // "Learn Playwright" from initial state

    // ========================================
    // STEP 1: Mark as completed via API
    // ========================================
    console.log(`\n[API] Marking todo ${todoId} as completed...`);

    const response = await api.patch(`/todos/${todoId}`, {
      completed: true,
    });

    expect(response.status()).toBe(200);
    const updated = await response.json();
    expect(updated.completed).toBe(true);

    console.log(`[API] Todo "${updated.title}" is now completed`);

    // ========================================
    // STEP 2: Verify checkbox is checked in UI
    // ========================================
    await page.goto(UI_BASE_URL);

    const checkbox = page.getByTestId(`todo-checkbox-${todoId}`);
    await expect(checkbox).toBeChecked();

    // Also verify the item has the "completed" visual style
    const todoItem = page.locator(`[data-todo-id="${todoId}"]`);
    await expect(todoItem).toHaveClass(/completed/);

    console.log('[UI] Verified checkbox is checked and item styled as completed\n');
  });

  /**
   * Update TODO title via API, verify new title in UI
   */
  test('should update todo title via API and see new title in UI', async ({ request, page }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const todoId = 2; // "Write API tests" from initial state

    // ========================================
    // STEP 1: Update title via API
    // ========================================
    const newTitle = 'Write comprehensive API tests';

    console.log(`\n[API] Updating todo ${todoId} title...`);

    const response = await api.patch(`/todos/${todoId}`, {
      title: newTitle,
    });

    expect(response.status()).toBe(200);

    // ========================================
    // STEP 2: Verify new title in UI
    // ========================================
    await page.goto(UI_BASE_URL);

    const todoTitle = page.getByTestId(`todo-title-${todoId}`);
    await expect(todoTitle).toHaveText(newTitle);

    console.log(`[UI] Verified title updated to "${newTitle}"\n`);
  });

});

/**
 * ============================================
 * PATTERN 3: DELETE via API, VERIFY via UI
 * ============================================
 *
 * Remove data through API, confirm it's gone from UI
 */
test.describe('Pattern 3: Delete via API, Verify via UI', () => {

  /**
   * Delete a TODO via API, verify it's removed from UI
   */
  test('should delete todo via API and not see it in UI', async ({ request, page }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const todoId = 1; // "Learn Playwright"

    // ========================================
    // STEP 1: Verify todo exists first (via UI)
    // ========================================
    await page.goto(UI_BASE_URL);
    await expect(page.getByTestId(`todo-title-${todoId}`)).toBeVisible();
    console.log('\n[UI] Confirmed todo exists before deletion');

    // ========================================
    // STEP 2: Delete via API
    // ========================================
    console.log(`[API] Deleting todo ${todoId}...`);

    const response = await api.delete(`/todos/${todoId}`);
    expect(response.status()).toBe(200);

    console.log('[API] Todo deleted');

    // ========================================
    // STEP 3: Refresh and verify gone from UI
    // ========================================
    await page.reload();

    // The todo should no longer exist
    await expect(page.getByTestId(`todo-title-${todoId}`)).not.toBeVisible();

    // Count should be reduced (3 -> 2)
    await expect(page.getByTestId('todo-count')).toHaveText('2');

    console.log('[UI] Verified todo is removed from list\n');
  });

  /**
   * Delete all TODOs via API, verify empty state in UI
   */
  test('should delete all todos via API and see empty state in UI', async ({ request, page }) => {
    const api = new ApiClient(request, API_BASE_URL);

    // ========================================
    // STEP 1: Delete all via API
    // ========================================
    console.log('\n[API] Deleting all todos...');

    const response = await request.delete(`${API_BASE_URL}/todos`);
    expect(response.status()).toBe(200);

    // ========================================
    // STEP 2: Verify empty state in UI
    // ========================================
    await page.goto(UI_BASE_URL);

    // Should show empty state
    await expect(page.getByTestId('empty-state')).toBeVisible();
    await expect(page.getByTestId('todo-count')).toHaveText('0');

    console.log('[UI] Verified empty state is displayed\n');
  });

});

/**
 * ============================================
 * PATTERN 4: UI ACTION, VERIFY via API
 * ============================================
 *
 * Sometimes you want to test the reverse:
 * - User performs action in UI
 * - Verify backend state via API
 */
test.describe('Pattern 4: UI Action, Verify via API', () => {

  /**
   * Add TODO via UI form, verify it exists in API
   */
  test('should add todo via UI and verify via API', async ({ request, page }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const newTitle = 'Created via UI form';

    // ========================================
    // STEP 1: Add todo via UI
    // ========================================
    console.log('\n[UI] Adding todo via form...');

    await page.goto(UI_BASE_URL);

    // Fill the form and submit
    await page.getByTestId('todo-input').fill(newTitle);
    await page.getByTestId('add-todo-button').click();

    // Wait for it to appear in the list
    await expect(page.getByText(newTitle)).toBeVisible();

    console.log('[UI] Todo added via form');

    // ========================================
    // STEP 2: Verify via API
    // ========================================
    console.log('[API] Verifying todo exists in backend...');

    const response = await api.get('/todos');
    expect(response.status()).toBe(200);

    const todos = await response.json();
    const createdTodo = todos.find(t => t.title === newTitle);

    expect(createdTodo).toBeDefined();
    expect(createdTodo.title).toBe(newTitle);
    expect(createdTodo.completed).toBe(false);

    console.log(`[API] Verified todo exists with ID: ${createdTodo.id}\n`);
  });

  /**
   * Toggle TODO via UI checkbox, verify state change in API
   */
  test('should toggle todo via UI and verify via API', async ({ request, page }) => {
    const api = new ApiClient(request, API_BASE_URL);
    const todoId = 1; // "Learn Playwright" - initially not completed

    // ========================================
    // STEP 1: Verify initial state via API
    // ========================================
    let response = await api.get(`/todos/${todoId}`);
    let todo = await response.json();
    expect(todo.completed).toBe(false);
    console.log('\n[API] Confirmed todo is initially not completed');

    // ========================================
    // STEP 2: Toggle via UI
    // ========================================
    await page.goto(UI_BASE_URL);

    const checkbox = page.getByTestId(`todo-checkbox-${todoId}`);
    await checkbox.click();

    // Wait for the visual change
    const todoItem = page.locator(`[data-todo-id="${todoId}"]`);
    await expect(todoItem).toHaveClass(/completed/);

    console.log('[UI] Toggled checkbox');

    // ========================================
    // STEP 3: Verify new state via API
    // ========================================
    response = await api.get(`/todos/${todoId}`);
    todo = await response.json();

    expect(todo.completed).toBe(true);
    console.log('[API] Verified todo is now completed\n');
  });

});

/**
 * ============================================
 * PATTERN 5: SPEED COMPARISON
 * ============================================
 *
 * Demonstrates the time savings of API setup
 */
test.describe('Pattern 5: Speed Comparison', () => {

  /**
   * Compare: Create 5 todos via API vs what UI would take
   */
  test('should demonstrate API speed advantage', async ({ request, page }) => {
    const api = new ApiClient(request, API_BASE_URL);

    console.log('\n=== SPEED COMPARISON ===\n');

    // ========================================
    // Create 5 todos via API
    // ========================================
    const startApi = Date.now();

    for (let i = 1; i <= 5; i++) {
      const response = await api.post('/todos', {
        title: `API Todo ${i}`,
        completed: false,
      });
      expect(response.status()).toBe(201);
    }

    const apiTime = Date.now() - startApi;

    // ========================================
    // Quick UI verification
    // ========================================
    const startUi = Date.now();

    await page.goto(UI_BASE_URL);
    await expect(page.getByTestId('todo-count')).toHaveText('8'); // 3 initial + 5 new

    const uiTime = Date.now() - startUi;

    // ========================================
    // Report timing
    // ========================================
    console.log('TIMING RESULTS:');
    console.log(`  API: Created 5 todos in ${apiTime}ms`);
    console.log(`  UI:  Loaded and verified in ${uiTime}ms`);
    console.log(`  TOTAL: ${apiTime + uiTime}ms`);
    console.log('');
    console.log('COMPARISON (estimated):');
    console.log(`  If created via UI: ~${5 * 2000}ms (5 x 2 seconds each)`);
    console.log(`  Time saved: ~${(5 * 2000) - apiTime}ms`);
    console.log('');
    console.log('KEY INSIGHT:');
    console.log('  API setup is 10-100x faster than UI clicks!');
    console.log('  Use API for test data setup, UI for user verification.\n');
  });

});

/**
 * ============================================
 * SUMMARY: WHEN TO USE EACH APPROACH
 * ============================================
 *
 * USE API FOR:
 * - Creating test data (users, products, orders)
 * - Cleaning up after tests
 * - Setting up complex test scenarios
 * - Backend validation testing
 * - Performance/load testing
 *
 * USE UI FOR:
 * - Verifying user experience
 * - Testing visual elements
 * - E2E user workflows
 * - Accessibility testing
 * - Cross-browser testing
 *
 * COMBINE BOTH FOR:
 * - Fast setup + real verification
 * - Comprehensive test coverage
 * - Maximum reliability
 * - Production-ready test suites
 */
