/**
 * ============================================
 * GLOBAL AUTHENTICATION SETUP
 * ============================================
 * Day 11: Authentication Patterns
 *
 * This file runs ONCE before all tests to:
 * 1. Log into the application
 * 2. Save authentication state (cookies, localStorage)
 * 3. Make that state available to all tests
 *
 * WHY DO THIS?
 * - Avoids logging in before every test (slow!)
 * - Tests start already authenticated
 * - Reduces test flakiness from login issues
 * - Faster test execution overall
 *
 * Run with: npx playwright test --project=setup
 */

import { chromium, FullConfig } from '@playwright/test';
import { AuthHelper, UserRole, AUTH_CONFIG } from '../utils/auth-helper';
import * as path from 'path';
import * as fs from 'fs';

// ============================================
// CONFIGURATION
// ============================================

/** Directory to store auth state files */
const AUTH_DIR = path.join(__dirname);

/** Auth state file paths for different roles */
export const AUTH_STATE_FILES = {
  admin: path.join(AUTH_DIR, 'admin.storage-state.json'),
  user: path.join(AUTH_DIR, 'user.storage-state.json'),
  guest: path.join(AUTH_DIR, 'guest.storage-state.json'),
  default: path.join(AUTH_DIR, 'storage-state.json'),
};

// ============================================
// GLOBAL SETUP FUNCTION
// ============================================

/**
 * Global setup function that runs once before all tests.
 *
 * This function:
 * 1. Launches a browser
 * 2. Logs in as each required user role
 * 3. Saves the authentication state for each role
 * 4. Closes the browser
 *
 * The saved states are then used by tests via storageState config.
 */
async function globalSetup(config: FullConfig): Promise<void> {
  console.log('\n');
  console.log('═'.repeat(60));
  console.log('🔐 AUTHENTICATION SETUP');
  console.log('═'.repeat(60));
  console.log('');

  // Ensure auth directory exists
  if (!fs.existsSync(AUTH_DIR)) {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
  }

  // Launch browser
  const browser = await chromium.launch({
    headless: true, // Run headless for setup
  });

  try {
    // Setup authentication for each role we need
    const rolesToSetup: UserRole[] = ['user']; // Add 'admin' if needed

    for (const role of rolesToSetup) {
      await setupAuthForRole(browser, role);
    }

    // Also create a default auth state (using 'user' role)
    const defaultStatePath = AUTH_STATE_FILES.default;
    const userStatePath = AUTH_STATE_FILES.user;

    if (fs.existsSync(userStatePath)) {
      fs.copyFileSync(userStatePath, defaultStatePath);
      console.log(`📋 Copied user state to default: ${defaultStatePath}`);
    }

    console.log('');
    console.log('═'.repeat(60));
    console.log('✅ AUTHENTICATION SETUP COMPLETE');
    console.log('═'.repeat(60));
    console.log('');
  } catch (error) {
    console.error('');
    console.error('═'.repeat(60));
    console.error('❌ AUTHENTICATION SETUP FAILED');
    console.error('═'.repeat(60));
    console.error(`Error: ${(error as Error).message}`);
    console.error('');
    throw error;
  } finally {
    await browser.close();
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Setup authentication for a specific user role.
 *
 * @param browser - Browser instance
 * @param role - User role to authenticate as
 */
async function setupAuthForRole(
  browser: import('@playwright/test').Browser,
  role: UserRole
): Promise<void> {
  console.log(`\n🔑 Setting up auth for role: ${role.toUpperCase()}`);

  const context = await browser.newContext();
  const page = await context.newPage();
  const authHelper = new AuthHelper({ verbose: true });

  const maxRetries = 3;
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`   Attempt ${attempt}/${maxRetries}...`);

      // Login with the specified role
      await authHelper.loginWithRole(page, role);

      // Validate login was successful
      const isLoggedIn = await authHelper.isLoggedIn(page);
      if (!isLoggedIn) {
        throw new Error('Login validation failed - user not logged in');
      }

      // Save the authentication state
      const statePath = AUTH_STATE_FILES[role];
      await context.storageState({ path: statePath });

      console.log(`   ✅ Auth state saved: ${statePath}`);
      await context.close();
      return;
    } catch (error) {
      lastError = error as Error;
      console.log(`   ❌ Attempt ${attempt} failed: ${lastError.message}`);

      if (attempt < maxRetries) {
        console.log(`   ⏳ Retrying in 2 seconds...`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  }

  await context.close();
  throw new Error(
    `Failed to setup auth for ${role} after ${maxRetries} attempts: ${lastError?.message}`
  );
}

/**
 * Check if auth state file exists and is valid.
 *
 * @param role - User role to check
 * @returns true if valid auth state exists
 */
export function hasValidAuthState(role: UserRole = 'user'): boolean {
  const statePath = AUTH_STATE_FILES[role];

  if (!fs.existsSync(statePath)) {
    return false;
  }

  try {
    const state = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
    // Basic validation - check if it has cookies or origins
    return !!(state.cookies?.length || state.origins?.length);
  } catch {
    return false;
  }
}

/**
 * Clear all saved auth states.
 * Useful for cleanup or forcing re-authentication.
 */
export function clearAuthStates(): void {
  console.log('🧹 Clearing all auth states...');

  for (const [role, statePath] of Object.entries(AUTH_STATE_FILES)) {
    if (fs.existsSync(statePath)) {
      fs.unlinkSync(statePath);
      console.log(`   Deleted: ${role} state`);
    }
  }
}

/**
 * Get the age of an auth state file in minutes.
 *
 * @param role - User role to check
 * @returns Age in minutes, or -1 if file doesn't exist
 */
export function getAuthStateAge(role: UserRole = 'user'): number {
  const statePath = AUTH_STATE_FILES[role];

  if (!fs.existsSync(statePath)) {
    return -1;
  }

  const stats = fs.statSync(statePath);
  const ageMs = Date.now() - stats.mtimeMs;
  return Math.floor(ageMs / 1000 / 60);
}

export default globalSetup;
