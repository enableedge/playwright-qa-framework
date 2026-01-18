/**
 * Simple Visual Testing Demo
 * 3 basic visual regression tests
 */

import { test, expect } from '@playwright/test';
import { VisualTestingHelper } from '../../utils/visual-testing-helper';

const visualHelper = new VisualTestingHelper({
  pixelDiffThreshold: 0.02, // 2% threshold
  updateBaselines: process.env.UPDATE_BASELINES === 'true',
});

test('1. Login Page', async ({ page }) => {
  await page.goto('http://localhost:3000/login.html');
  await page.waitForLoadState('networkidle');
  
  const result = await visualHelper.fullPageScreenshot(page, 'login-page', {
    fullPage: true,
  });
  
  expect(result).toBe(true);
});



test('3. Payment Page', async ({ page }) => {
  await page.goto('http://localhost:3000/payment.html');
  await page.waitForLoadState('networkidle');
  
  const result = await visualHelper.fullPageScreenshot(page, 'payment-page', {
    fullPage: true,
  });
  
  expect(result).toBe(true);
});

test('4. Todo App (Home)', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.waitForLoadState('networkidle');
  
  const result = await visualHelper.fullPageScreenshot(page, 'todo-page', {
    fullPage: true,
  });
  
  expect(result).toBe(true);
});
