/**
 * ============================================
 * AUTHENTICATION HELPER UTILITY
 * ============================================
 * Day 11: Authentication Patterns
 *
 * A comprehensive utility class for handling all
 * authentication scenarios in Playwright tests.
 *
 * Features:
 * - Standard login/logout flows
 * - Multi-role support (admin, user, guest)
 * - MFA/2FA handling
 * - SSO/OAuth support
 * - Session management
 * - State injection/extraction
 *
 * @example
 * import { AuthHelper } from './utils/auth-helper';
 * const auth = new AuthHelper({ verbose: true });
 * await auth.login(page, 'user@example.com', 'password');
 */

import { Page, BrowserContext, Cookie } from '@playwright/test';

// ============================================
// TYPES & INTERFACES
// ============================================

/**
 * Supported user roles
 */
export type UserRole = 'admin' | 'user' | 'guest';

/**
 * User credentials
 */
export interface UserCredentials {
  username: string;
  password: string;
  role: UserRole;
  displayName?: string;
}

/**
 * Authentication state (cookies + localStorage)
 */
export interface AuthState {
  cookies: Cookie[];
  localStorage: Record<string, string>;
  sessionStorage: Record<string, string>;
}

/**
 * SSO Provider types
 */
export type SSOProvider = 'google' | 'microsoft' | 'github' | 'okta';

/**
 * Authentication configuration
 */
export interface AuthConfig {
  /** Base URL for authentication */
  baseUrl: string;
  /** Login page path */
  loginPath: string;
  /** Logout path */
  logoutPath: string;
  /** URL to redirect after login */
  redirectAfterLogin: string;
  /** Selectors for login form elements */
  selectors: {
    usernameInput: string;
    passwordInput: string;
    submitButton: string;
    rememberMe?: string;
    mfaInput?: string;
    mfaSubmit?: string;
    logoutButton?: string;
    userMenu?: string;
    errorMessage?: string;
    successIndicator: string;
  };
  /** Credentials for different roles */
  credentials: Record<UserRole, UserCredentials>;
  /** Timeouts */
  timeouts: {
    login: number;
    logout: number;
    mfa: number;
  };
}

/**
 * Options for AuthHelper
 */
export interface AuthHelperOptions {
  /** Custom configuration (merged with defaults) */
  config?: Partial<AuthConfig>;
  /** Enable verbose logging */
  verbose?: boolean;
}

// ============================================
// DEFAULT CONFIGURATION
// ============================================

/**
 * Default authentication configuration
 *
 * Uses the-internet.herokuapp.com for demo
 * Override this for your application
 */
export const AUTH_CONFIG: AuthConfig = {
  // Using the-internet.herokuapp.com for demo
  baseUrl: 'https://the-internet.herokuapp.com',
  loginPath: '/login',
  logoutPath: '/logout',
  redirectAfterLogin: '/secure',

  selectors: {
    usernameInput: '#username',
    passwordInput: '#password',
    submitButton: 'button[type="submit"]',
    rememberMe: '#remember-me',
    mfaInput: '#mfa-code',
    mfaSubmit: '#mfa-submit',
    logoutButton: 'a[href="/logout"]',
    userMenu: '.user-menu',
    errorMessage: '#flash.error, .flash.error',
    successIndicator: '#flash.success, .flash.success, .secure-area',
  },

  credentials: {
    admin: {
      username: process.env.ADMIN_USERNAME || 'tomsmith',
      password: process.env.ADMIN_PASSWORD || 'SuperSecretPassword!',
      role: 'admin',
      displayName: 'Admin User',
    },
    user: {
      username: process.env.USER_USERNAME || 'tomsmith',
      password: process.env.USER_PASSWORD || 'SuperSecretPassword!',
      role: 'user',
      displayName: 'Regular User',
    },
    guest: {
      username: process.env.GUEST_USERNAME || 'guest',
      password: process.env.GUEST_PASSWORD || 'guest123',
      role: 'guest',
      displayName: 'Guest User',
    },
  },

  timeouts: {
    login: 30000,
    logout: 10000,
    mfa: 60000,
  },
};

// ============================================
// LOCAL APP CONFIGURATION
// ============================================

/**
 * Configuration for local demo app
 */
export const LOCAL_AUTH_CONFIG: AuthConfig = {
  baseUrl: 'http://localhost:3000',
  loginPath: '/login',
  logoutPath: '/logout',
  redirectAfterLogin: '/',

  selectors: {
    usernameInput: '#email, [name="email"], [data-testid="email-input"]',
    passwordInput: '#password, [name="password"], [data-testid="password-input"]',
    submitButton: '#login-button, button[type="submit"], [data-testid="login-button"]',
    rememberMe: '#remember-me, [name="rememberMe"]',
    errorMessage: '.error, .error-message, [data-testid="error-message"]',
    successIndicator: '.welcome, .dashboard, [data-testid="welcome-message"]',
    logoutButton: '#logout, .logout-button, [data-testid="logout-button"]',
  },

  credentials: {
    admin: {
      username: process.env.ADMIN_USERNAME || 'admin@example.com',
      password: process.env.ADMIN_PASSWORD || 'AdminPass123!',
      role: 'admin',
      displayName: 'Admin User',
    },
    user: {
      username: process.env.USER_USERNAME || 'valid@example.com',
      password: process.env.USER_PASSWORD || 'SecurePass123!',
      role: 'user',
      displayName: 'Regular User',
    },
    guest: {
      username: process.env.GUEST_USERNAME || 'guest@example.com',
      password: process.env.GUEST_PASSWORD || 'GuestPass123!',
      role: 'guest',
      displayName: 'Guest User',
    },
  },

  timeouts: {
    login: 10000,
    logout: 5000,
    mfa: 30000,
  },
};

// ============================================
// AUTH HELPER CLASS
// ============================================

export class AuthHelper {
  private config: AuthConfig;
  private verbose: boolean;

  constructor(options: AuthHelperOptions = {}) {
    // Merge custom config with defaults
    this.config = {
      ...AUTH_CONFIG,
      ...options.config,
      selectors: { ...AUTH_CONFIG.selectors, ...options.config?.selectors },
      credentials: { ...AUTH_CONFIG.credentials, ...options.config?.credentials },
      timeouts: { ...AUTH_CONFIG.timeouts, ...options.config?.timeouts },
    };
    this.verbose = options.verbose || false;
  }

  /**
   * Log message if verbose mode is enabled
   */
  private log(message: string): void {
    if (this.verbose) {
      console.log(`🔐 [AuthHelper] ${message}`);
    }
  }

  // ============================================
  // CORE LOGIN METHODS
  // ============================================

  /**
   * Standard login flow with username and password.
   *
   * @param page - Playwright Page object
   * @param username - Username/email
   * @param password - Password
   * @returns true if login successful
   *
   * @example
   * await auth.login(page, 'user@example.com', 'password123');
   */
  async login(
    page: Page,
    username: string,
    password: string
  ): Promise<boolean> {
    this.log(`Logging in as: ${username}`);

    try {
      // Navigate to login page
      const loginUrl = `${this.config.baseUrl}${this.config.loginPath}`;
      await page.goto(loginUrl, { waitUntil: 'domcontentloaded' });
      this.log(`Navigated to: ${loginUrl}`);

      // Fill username
      await page.locator(this.config.selectors.usernameInput).fill(username);
      this.log('Filled username');

      // Fill password
      await page.locator(this.config.selectors.passwordInput).fill(password);
      this.log('Filled password');

      // Click submit
      await page.locator(this.config.selectors.submitButton).click();
      this.log('Clicked submit button');

      // Wait for either success or error
      const successSelector = this.config.selectors.successIndicator;
      const errorSelector = this.config.selectors.errorMessage;

      try {
        // Wait for success indicator
        await page.locator(successSelector).waitFor({
          state: 'visible',
          timeout: this.config.timeouts.login,
        });

        this.log('✅ Login successful!');
        return true;
      } catch {
        // Check if there's an error message
        const errorElement = page.locator(errorSelector);
        if (await errorElement.isVisible()) {
          const errorText = await errorElement.textContent();
          this.log(`❌ Login failed: ${errorText}`);
          return false;
        }

        // Check if we're on the expected page anyway
        if (page.url().includes(this.config.redirectAfterLogin)) {
          this.log('✅ Login successful (redirect detected)');
          return true;
        }

        this.log('❌ Login failed: Unknown error');
        return false;
      }
    } catch (error) {
      this.log(`❌ Login error: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Login with a predefined user role.
   *
   * @param page - Playwright Page object
   * @param role - User role (admin, user, guest)
   * @returns true if login successful
   *
   * @example
   * await auth.loginWithRole(page, 'admin');
   */
  async loginWithRole(page: Page, role: UserRole): Promise<boolean> {
    const credentials = this.config.credentials[role];
    if (!credentials) {
      throw new Error(`Unknown role: ${role}`);
    }

    this.log(`Logging in with role: ${role} (${credentials.displayName})`);
    return this.login(page, credentials.username, credentials.password);
  }

  /**
   * Login with Multi-Factor Authentication (MFA/2FA).
   *
   * @param page - Playwright Page object
   * @param username - Username/email
   * @param password - Password
   * @param mfaCode - MFA/2FA code
   * @returns true if login successful
   *
   * @example
   * await auth.loginWithMFA(page, 'user@example.com', 'password', '123456');
   */
  async loginWithMFA(
    page: Page,
    username: string,
    password: string,
    mfaCode: string
  ): Promise<boolean> {
    this.log(`Logging in with MFA as: ${username}`);

    // First, do standard login
    const loginUrl = `${this.config.baseUrl}${this.config.loginPath}`;
    await page.goto(loginUrl);

    await page.locator(this.config.selectors.usernameInput).fill(username);
    await page.locator(this.config.selectors.passwordInput).fill(password);
    await page.locator(this.config.selectors.submitButton).click();

    // Wait for MFA input to appear
    const mfaInput = page.locator(this.config.selectors.mfaInput!);
    try {
      await mfaInput.waitFor({ state: 'visible', timeout: 10000 });
      this.log('MFA input appeared');
    } catch {
      // MFA might not be required for this user
      this.log('MFA not required');
      return this.isLoggedIn(page);
    }

    // Enter MFA code
    await mfaInput.fill(mfaCode);
    this.log('Entered MFA code');

    // Submit MFA
    const mfaSubmit = this.config.selectors.mfaSubmit;
    if (mfaSubmit) {
      await page.locator(mfaSubmit).click();
    } else {
      await mfaInput.press('Enter');
    }

    // Wait for success
    await page.locator(this.config.selectors.successIndicator).waitFor({
      state: 'visible',
      timeout: this.config.timeouts.mfa,
    });

    this.log('✅ MFA login successful!');
    return true;
  }

  /**
   * Login via Single Sign-On (SSO/OAuth).
   *
   * NOTE: SSO testing is complex due to third-party pages.
   * This provides a basic structure - customize for your SSO provider.
   *
   * @param page - Playwright Page object
   * @param provider - SSO provider (google, microsoft, github, okta)
   * @param credentials - Optional credentials for the SSO provider
   * @returns true if login successful
   *
   * @example
   * await auth.loginWithSSO(page, 'google', { email: 'user@gmail.com', password: 'pass' });
   */
  async loginWithSSO(
    page: Page,
    provider: SSOProvider,
    credentials?: { email: string; password: string }
  ): Promise<boolean> {
    this.log(`Logging in via SSO: ${provider}`);

    // Navigate to login page
    await page.goto(`${this.config.baseUrl}${this.config.loginPath}`);

    // Click SSO button (adjust selector for your app)
    const ssoButton = page.locator(`[data-provider="${provider}"], .btn-${provider}, #${provider}-login`);
    await ssoButton.click();

    // Handle SSO provider-specific flow
    switch (provider) {
      case 'google':
        await this.handleGoogleSSO(page, credentials);
        break;
      case 'microsoft':
        await this.handleMicrosoftSSO(page, credentials);
        break;
      case 'github':
        await this.handleGitHubSSO(page, credentials);
        break;
      default:
        this.log(`SSO provider ${provider} not implemented`);
        throw new Error(`SSO provider ${provider} not implemented`);
    }

    return this.isLoggedIn(page);
  }

  /**
   * Handle Google SSO flow (simplified)
   */
  private async handleGoogleSSO(
    page: Page,
    credentials?: { email: string; password: string }
  ): Promise<void> {
    this.log('Handling Google SSO...');

    if (!credentials) {
      throw new Error('Google SSO requires credentials');
    }

    // Wait for Google login page
    await page.waitForURL(/accounts\.google\.com/);

    // Enter email
    await page.locator('input[type="email"]').fill(credentials.email);
    await page.locator('#identifierNext, button:has-text("Next")').click();

    // Wait for password page
    await page.locator('input[type="password"]').waitFor({ state: 'visible' });
    await page.locator('input[type="password"]').fill(credentials.password);
    await page.locator('#passwordNext, button:has-text("Next")').click();

    // Wait to be redirected back
    await page.waitForURL(`${this.config.baseUrl}/**`);
  }

  /**
   * Handle Microsoft SSO flow (simplified)
   */
  private async handleMicrosoftSSO(
    page: Page,
    credentials?: { email: string; password: string }
  ): Promise<void> {
    this.log('Handling Microsoft SSO...');

    if (!credentials) {
      throw new Error('Microsoft SSO requires credentials');
    }

    // Wait for Microsoft login page
    await page.waitForURL(/login\.microsoftonline\.com|login\.live\.com/);

    // Enter email
    await page.locator('input[type="email"]').fill(credentials.email);
    await page.locator('input[type="submit"]').click();

    // Wait for password page
    await page.locator('input[type="password"]').waitFor({ state: 'visible' });
    await page.locator('input[type="password"]').fill(credentials.password);
    await page.locator('input[type="submit"]').click();

    // Handle "Stay signed in?" prompt
    try {
      await page.locator('input[value="No"]').click({ timeout: 5000 });
    } catch {
      // Prompt might not appear
    }

    // Wait to be redirected back
    await page.waitForURL(`${this.config.baseUrl}/**`);
  }

  /**
   * Handle GitHub SSO flow (simplified)
   */
  private async handleGitHubSSO(
    page: Page,
    credentials?: { email: string; password: string }
  ): Promise<void> {
    this.log('Handling GitHub SSO...');

    if (!credentials) {
      throw new Error('GitHub SSO requires credentials');
    }

    // Wait for GitHub login page
    await page.waitForURL(/github\.com\/login/);

    // Enter credentials
    await page.locator('#login_field').fill(credentials.email);
    await page.locator('#password').fill(credentials.password);
    await page.locator('input[type="submit"]').click();

    // Handle authorization if needed
    try {
      await page.locator('button:has-text("Authorize")').click({ timeout: 5000 });
    } catch {
      // Authorization might not be needed
    }

    // Wait to be redirected back
    await page.waitForURL(`${this.config.baseUrl}/**`);
  }

  // ============================================
  // LOGOUT METHODS
  // ============================================

  /**
   * Logout from the application.
   *
   * @param page - Playwright Page object
   * @returns true if logout successful
   *
   * @example
   * await auth.logout(page);
   */
  async logout(page: Page): Promise<boolean> {
    this.log('Logging out...');

    try {
      // Try clicking logout button directly
      const logoutButton = page.locator(this.config.selectors.logoutButton!);

      if (await logoutButton.isVisible()) {
        await logoutButton.click();
      } else {
        // Navigate to logout URL
        await page.goto(`${this.config.baseUrl}${this.config.logoutPath}`);
      }

      // Wait for logout to complete
      await page.waitForLoadState('domcontentloaded');

      // Verify logged out
      const isStillLoggedIn = await this.isLoggedIn(page);
      if (!isStillLoggedIn) {
        this.log('✅ Logout successful!');
        return true;
      }

      this.log('❌ Logout may have failed');
      return false;
    } catch (error) {
      this.log(`❌ Logout error: ${(error as Error).message}`);
      return false;
    }
  }

  // ============================================
  // STATE MANAGEMENT
  // ============================================

  /**
   * Check if user is currently logged in.
   *
   * @param page - Playwright Page object
   * @returns true if logged in
   *
   * @example
   * if (await auth.isLoggedIn(page)) {
   *   console.log('User is authenticated');
   * }
   */
  async isLoggedIn(page: Page): Promise<boolean> {
    try {
      // Check for success indicator
      const successSelector = this.config.selectors.successIndicator;
      const successElement = page.locator(successSelector);

      // Quick check - don't wait long
      const isVisible = await successElement.isVisible();

      if (isVisible) {
        this.log('User is logged in (success indicator found)');
        return true;
      }

      // Check URL as fallback
      const currentUrl = page.url();
      if (currentUrl.includes(this.config.redirectAfterLogin)) {
        this.log('User is logged in (on authenticated page)');
        return true;
      }

      // Check for auth cookies
      const context = page.context();
      const cookies = await context.cookies();
      const hasAuthCookie = cookies.some(
        (c) =>
          c.name.toLowerCase().includes('session') ||
          c.name.toLowerCase().includes('auth') ||
          c.name.toLowerCase().includes('token')
      );

      if (hasAuthCookie) {
        this.log('User is logged in (auth cookie found)');
        return true;
      }

      this.log('User is not logged in');
      return false;
    } catch {
      return false;
    }
  }

  /**
   * Extract current authentication state from the page.
   *
   * @param page - Playwright Page object
   * @returns AuthState object with cookies and storage
   *
   * @example
   * const state = await auth.getAuthState(page);
   * // Save state for later use
   */
  async getAuthState(page: Page): Promise<AuthState> {
    this.log('Extracting auth state...');

    const context = page.context();

    // Get cookies
    const cookies = await context.cookies();

    // Get localStorage
    const localStorage = await page.evaluate(() => {
      const storage: Record<string, string> = {};
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key) {
          storage[key] = window.localStorage.getItem(key) || '';
        }
      }
      return storage;
    });

    // Get sessionStorage
    const sessionStorage = await page.evaluate(() => {
      const storage: Record<string, string> = {};
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const key = window.sessionStorage.key(i);
        if (key) {
          storage[key] = window.sessionStorage.getItem(key) || '';
        }
      }
      return storage;
    });

    this.log(`Extracted: ${cookies.length} cookies, ${Object.keys(localStorage).length} localStorage items`);

    return { cookies, localStorage, sessionStorage };
  }

  /**
   * Inject saved authentication state into the page.
   *
   * @param page - Playwright Page object
   * @param state - AuthState to inject
   *
   * @example
   * await auth.injectAuthState(page, savedState);
   */
  async injectAuthState(page: Page, state: AuthState): Promise<void> {
    this.log('Injecting auth state...');

    const context = page.context();

    // Add cookies
    if (state.cookies.length > 0) {
      await context.addCookies(state.cookies);
      this.log(`Injected ${state.cookies.length} cookies`);
    }

    // Navigate to base URL first (needed for localStorage)
    await page.goto(this.config.baseUrl);

    // Set localStorage
    if (Object.keys(state.localStorage).length > 0) {
      await page.evaluate((storage) => {
        for (const [key, value] of Object.entries(storage)) {
          window.localStorage.setItem(key, value);
        }
      }, state.localStorage);
      this.log(`Injected ${Object.keys(state.localStorage).length} localStorage items`);
    }

    // Set sessionStorage
    if (Object.keys(state.sessionStorage).length > 0) {
      await page.evaluate((storage) => {
        for (const [key, value] of Object.entries(storage)) {
          window.sessionStorage.setItem(key, value);
        }
      }, state.sessionStorage);
      this.log(`Injected ${Object.keys(state.sessionStorage).length} sessionStorage items`);
    }

    // Reload to apply state
    await page.reload();
    this.log('Auth state injected');
  }

  /**
   * Refresh authentication token.
   *
   * @param page - Playwright Page object
   * @returns true if refresh successful
   *
   * @example
   * await auth.refreshToken(page);
   */
  async refreshToken(page: Page): Promise<boolean> {
    this.log('Refreshing auth token...');

    try {
      // Common refresh strategies:
      // 1. Call refresh endpoint
      // 2. Reload page (if app auto-refreshes)
      // 3. Re-login silently

      // Strategy 1: Try to find and call refresh token endpoint
      const response = await page.evaluate(async () => {
        const refreshEndpoints = ['/api/auth/refresh', '/auth/refresh', '/token/refresh'];

        for (const endpoint of refreshEndpoints) {
          try {
            const res = await fetch(endpoint, {
              method: 'POST',
              credentials: 'include',
            });
            if (res.ok) return true;
          } catch {
            // Try next endpoint
          }
        }
        return false;
      });

      if (response) {
        this.log('✅ Token refreshed via API');
        return true;
      }

      // Strategy 2: Reload and check if still logged in
      await page.reload();
      const isLoggedIn = await this.isLoggedIn(page);

      if (isLoggedIn) {
        this.log('✅ Session still valid after reload');
        return true;
      }

      this.log('❌ Token refresh failed');
      return false;
    } catch (error) {
      this.log(`❌ Token refresh error: ${(error as Error).message}`);
      return false;
    }
  }

  /**
   * Switch to a different user mid-test.
   *
   * @param page - Playwright Page object
   * @param role - New user role to switch to
   * @returns true if switch successful
   *
   * @example
   * // Start as user, switch to admin
   * await auth.loginWithRole(page, 'user');
   * // ... do some tests ...
   * await auth.switchUser(page, 'admin');
   * // ... continue as admin ...
   */
  async switchUser(page: Page, role: UserRole): Promise<boolean> {
    this.log(`Switching user to: ${role}`);

    // First logout current user
    await this.logout(page);

    // Clear any remaining state
    await page.context().clearCookies();
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });

    // Login as new role
    return this.loginWithRole(page, role);
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  /**
   * Wait for login to complete (success or failure).
   *
   * @param page - Playwright Page object
   * @param timeout - Maximum wait time
   * @returns 'success' | 'failure' | 'timeout'
   */
  async waitForLoginResult(
    page: Page,
    timeout: number = this.config.timeouts.login
  ): Promise<'success' | 'failure' | 'timeout'> {
    const successSelector = this.config.selectors.successIndicator;
    const errorSelector = this.config.selectors.errorMessage;

    try {
      // Race between success and error
      const result = await Promise.race([
        page.locator(successSelector).waitFor({ state: 'visible', timeout }).then(() => 'success' as const),
        page.locator(errorSelector).waitFor({ state: 'visible', timeout }).then(() => 'failure' as const),
      ]);

      return result;
    } catch {
      return 'timeout';
    }
  }

  /**
   * Get current user info (if available).
   *
   * @param page - Playwright Page object
   * @returns User info object or null
   */
  async getCurrentUser(
    page: Page
  ): Promise<{ username?: string; role?: string; displayName?: string } | null> {
    try {
      // Try to find user info on the page
      const userInfo = await page.evaluate(() => {
        // Check for common patterns
        const userElement =
          document.querySelector('.user-name') ||
          document.querySelector('.username') ||
          document.querySelector('[data-testid="user-name"]');

        const roleElement =
          document.querySelector('.user-role') ||
          document.querySelector('[data-testid="user-role"]');

        return {
          username: userElement?.textContent?.trim() || undefined,
          role: roleElement?.textContent?.trim() || undefined,
        };
      });

      return userInfo.username ? userInfo : null;
    } catch {
      return null;
    }
  }

  /**
   * Handle session expiry gracefully.
   *
   * @param page - Playwright Page object
   * @param onExpiry - Callback when session expires
   */
  async handleSessionExpiry(
    page: Page,
    onExpiry: () => Promise<void>
  ): Promise<void> {
    // Listen for common session expiry indicators
    page.on('response', async (response) => {
      if (response.status() === 401 || response.status() === 403) {
        this.log('Session expired detected (401/403)');
        await onExpiry();
      }
    });

    // Also check for redirect to login page
    page.on('framenavigated', async (frame) => {
      if (frame === page.mainFrame()) {
        const url = frame.url();
        if (url.includes(this.config.loginPath)) {
          this.log('Session expired (redirected to login)');
          await onExpiry();
        }
      }
    });
  }

  /**
   * Update configuration at runtime.
   *
   * @param newConfig - Partial config to merge
   */
  setConfig(newConfig: Partial<AuthConfig>): void {
    this.config = {
      ...this.config,
      ...newConfig,
      selectors: { ...this.config.selectors, ...newConfig.selectors },
      credentials: { ...this.config.credentials, ...newConfig.credentials },
      timeouts: { ...this.config.timeouts, ...newConfig.timeouts },
    };
  }

  /**
   * Get current configuration.
   */
  getConfig(): AuthConfig {
    return { ...this.config };
  }
}

// Export singleton instance for convenience
export const authHelper = new AuthHelper();
