/**
 * ============================================
 * DEMO APP AUTHENTICATION SETUP
 * ============================================
 * Day 11: Authentication Patterns
 *
 * This setup runs ONCE before demo app tests to:
 * 1. Log into the local demo app
 * 2. Save authentication state (cookies + localStorage)
 * 3. Make that state available to authenticated tests
 *
 * Prerequisites:
 *   npm run demo:start  (start the demo app first)
 *
 * Run with:
 *   npx playwright test --config=playwright.demo-auth.config.ts
 */

import { chromium, FullConfig } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

// ============================================
// CONFIGURATION
// ============================================

const AUTH_DIR = path.join(__dirname);
const BASE_URL = 'http://localhost:3000';

// Auth state file path
export const DEMO_AUTH_STATE = path.join(AUTH_DIR, 'demo-app.storage-state.json');

// Credentials for demo app
const CREDENTIALS = {
  email: 'valid@example.com',
  password: 'SecurePass123!',
};

// ============================================
// SETUP FUNCTION
// ============================================

async function globalSetup(config: FullConfig): Promise<void> {
  console.log('\n');
  console.log('═'.repeat(50));
  console.log('🔐 DEMO APP AUTHENTICATION SETUP');
  console.log('═'.repeat(50));
  console.log('');

  // Ensure auth directory exists
  if (!fs.existsSync(AUTH_DIR)) {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    console.log('📍 Navigating to login page...');
    await page.goto(`${BASE_URL}/login`);

    console.log('📝 Filling credentials...');
    await page.locator('[data-testid="email-input"]').fill(CREDENTIALS.email);
    await page.locator('[data-testid="password-input"]').fill(CREDENTIALS.password);

    console.log('🔑 Submitting login...');
    await page.locator('[data-testid="login-button"]').click();

    // Wait for redirect to dashboard
    await page.waitForURL('**/dashboard', { timeout: 10000 });

    // Verify we're logged in
    await page.locator('[data-testid="welcome-message"]').waitFor({ state: 'visible' });
    console.log('✅ Login successful!');

    // Save auth state
    await context.storageState({ path: DEMO_AUTH_STATE });
    console.log(`💾 Auth state saved: ${DEMO_AUTH_STATE}`);

    await context.close();

    console.log('');
    console.log('═'.repeat(50));
    console.log('✅ DEMO APP AUTH SETUP COMPLETE');
    console.log('═'.repeat(50));
    console.log('');
  } catch (error) {
    console.error('');
    console.error('═'.repeat(50));
    console.error('❌ DEMO APP AUTH SETUP FAILED');
    console.error('═'.repeat(50));
    console.error(`Error: ${(error as Error).message}`);
    console.error('');
    console.error('💡 Make sure demo app is running: npm run demo:start');
    console.error('');
    throw error;
  } finally {
    await browser.close();
  }
}

export default globalSetup;
