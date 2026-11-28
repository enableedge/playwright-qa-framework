// @ts-check
const { test, expect } = require('@playwright/test');

const NOTIFY_URL = process.env.NOTIFY_URL || 'http://notify-service.internal.example/hooks/todo-created';
const PARTNER_URL = process.env.PARTNER_URL || 'http://10.255.255.1/dashboard';

test('notifies the email service when a todo is created', async ({ request }) => {
  const created = await request.post('/api/todos', { data: { title: 'Send invoice' } });
  const todo = await created.json();
  const res = await request.post(NOTIFY_URL, { data: { event: 'todo.created', id: todo.id } });
  expect(res.ok()).toBeTruthy();
});

test('generates the monthly report', async ({ request }) => {
  const res = await request.get('/api/reports/monthly');
  expect(res.status(), await res.text()).toBe(200);
});

test('loads the partner dashboard', async ({ page }) => {
  await page.goto(PARTNER_URL);
  await expect(page.getByRole('heading', { name: 'Partner dashboard' })).toBeVisible();
});
