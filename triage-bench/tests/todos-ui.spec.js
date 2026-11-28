// @ts-check
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page, request }) => {
  await request.post('/api/todos/reset');
  await page.goto('/');
  await expect(page.getByTestId('todo-list')).toBeVisible();
});

test('shows the seeded todos on first load', async ({ page }) => {
  await expect(page.getByTestId('todo-item')).toHaveCount(4);
});

test('adds a todo with the title the user typed', async ({ page }) => {
  await page.getByTestId('todo-input').fill('Buy Milk');
  await page.getByTestId('add-todo-button').click();
  await expect(page.getByTestId('todo-title-4')).toHaveText('Buy Milk');
});

test('shows the new total right after adding a todo', async ({ page }) => {
  await page.getByTestId('todo-input').fill('Call the bank');
  await page.getByTestId('add-todo-button').click();
  const total = await page.getByTestId('todo-count').textContent();
  expect(total).toBe('4');
});

test('can type into the new todo field', async ({ page }) => {
  await page.getByTestId('todo-inputt').fill('Water the plants');
  await expect(page.getByTestId('todo-input')).toHaveValue('Water the plants');
});

test('completes a todo from the list', async ({ page }) => {
  await page.locator('.todo-checkbox').check();
  await expect(page.getByTestId('completed-count')).toHaveText('2');
});
