// @ts-check
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ request }) => {
  await request.post('/api/todos/reset');
});

test('deleting a todo removes it', async ({ request }) => {
  const del = await request.delete('/api/todos/2');
  expect(del.status()).toBe(200);
  const after = await request.get('/api/todos/2');
  expect(after.status()).toBe(404);
});

test('filters completed todos', async ({ request }) => {
  const res = await request.get('/api/todos?completed=true');
  const todos = await res.json();
  expect(todos).toHaveLength(1);
});

test('returns a todo with a display title', async ({ request }) => {
  const res = await request.get('/api/todos/1');
  const todo = await res.json();
  // eslint-disable-next-line no-undef
  expect(formatTitle(todo)).toBe('#1 Learn Playwright');
});

test('reports live stats', async ({ request }) => {
  const res = await request.get('/api/stats', { timeout: 2000 });
  expect(await res.json()).toMatchObject({ total: 3 });
});
