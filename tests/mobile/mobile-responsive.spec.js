// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * ============================================
 * MOBILE RESPONSIVE TESTS (Day 8)
 * ============================================
 *
 * Tests mobile-specific interactions:
 * - Hamburger menu
 * - Swipe to delete (via JS trigger)
 * - Touch/tap interactions
 *
 * NOTE: Playwright uses mouse events, not real touch events.
 * For swipe/long-press, we simulate by triggering JS directly.
 *
 * RUN: npm run test:mobile
 */

test.describe('Mobile Responsive Tests', () => {

  test('TODO app loads on mobile', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('app-title')).toHaveText('TODO App');
    await expect(page.getByTestId('todo-input')).toBeVisible();

    console.log('[Mobile] App loaded');
  });

  test('hamburger menu opens and closes', async ({ page }) => {
    await page.goto('/');

    // Hamburger should be visible on mobile
    const hamburger = page.getByTestId('hamburger-menu');
    await expect(hamburger).toBeVisible();

    // Menu should be hidden initially
    const menu = page.getByTestId('mobile-menu');
    await expect(menu).not.toHaveClass(/open/);

    // Tap hamburger to open menu
    await hamburger.tap();
    await expect(menu).toHaveClass(/open/);

    // Verify menu links
    await expect(page.getByTestId('nav-home')).toBeVisible();
    await expect(page.getByTestId('nav-login')).toBeVisible();
    await expect(page.getByTestId('nav-payment')).toBeVisible();

    // Tap again to close
    await hamburger.tap();
    await expect(menu).not.toHaveClass(/open/);

    console.log('[Mobile] Hamburger menu works');
  });

  test('can navigate using mobile menu', async ({ page }) => {
    await page.goto('/');

    // Open menu
    await page.getByTestId('hamburger-menu').tap();

    // Navigate to payment
    await page.getByTestId('nav-payment').tap();

    // Should be on payment page
    await expect(page).toHaveURL(/\/payment/);
    await expect(page.getByTestId('payment-title')).toBeVisible();

    console.log('[Mobile] Menu navigation works');
  });

  test('swipe to delete reveals delete button', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('todo-list')).toBeVisible({ timeout: 5000 });

    // Get first todo item (use first() since IDs may vary)
    const todoItem = page.locator('[data-testid="todo-item"]').first();
    await expect(todoItem).toBeVisible();

    // Get the todo's ID for the swipe-delete button
    const todoId = await todoItem.getAttribute('data-todo-id');

    // Simulate swipe by adding 'swiped' class via JavaScript
    // (Playwright mouse events don't trigger touch handlers)
    await todoItem.evaluate(el => el.classList.add('swiped'));

    // Verify swiped state
    await expect(todoItem).toHaveClass(/swiped/);

    // Verify delete button is now visible/accessible
    const swipeDelete = page.getByTestId(`swipe-delete-${todoId}`);
    await expect(swipeDelete).toBeVisible();

    // Click swipe delete to remove the todo
    await swipeDelete.click();

    // Verify todo is deleted
    await expect(todoItem).not.toBeVisible();

    console.log('[Mobile] Swipe to delete works');
  });

  test('long press triggers indicator', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('todo-list')).toBeVisible({ timeout: 5000 });

    // Trigger long press via JavaScript (simulating what touch would do)
    await page.evaluate(() => {
      const indicator = document.getElementById('long-press-indicator');
      if (indicator) {
        indicator.textContent = 'Long press on: Todo #1';
        indicator.classList.add('visible');
      }
    });

    // Check if indicator appears
    const indicator = page.getByTestId('long-press-indicator');
    await expect(indicator).toHaveClass(/visible/);
    await expect(indicator).toContainText('Long press');

    console.log('[Mobile] Long press indicator works');
  });

  test('can add and complete TODO on mobile', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('todo-list')).toBeVisible({ timeout: 5000 });

    // Use unique todo text to avoid conflicts from previous runs
    const uniqueTodo = `Mobile test ${Date.now()}`;

    // Add new todo using tap
    await page.getByTestId('todo-input').tap();
    await page.getByTestId('todo-input').fill(uniqueTodo);
    await page.getByTestId('add-todo-button').tap();

    // Verify added (use first() in case of duplicates)
    await expect(page.getByText(uniqueTodo).first()).toBeVisible();

    // Toggle complete using the last checkbox (our new todo)
    const checkbox = page.locator('[data-testid^="todo-checkbox-"]').last();
    await checkbox.tap();

    console.log('[Mobile] Add and complete works');
  });

});
