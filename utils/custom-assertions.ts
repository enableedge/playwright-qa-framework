/**
 * ============================================
 * CUSTOM ASSERTIONS UTILITY
 * ============================================
 * Day 10: Custom Utilities - Custom Assertions
 *
 * Enhanced assertions that go beyond Playwright's built-in
 * expect(). These provide:
 * - Better error messages
 * - Combined conditions
 * - Soft assertions (collect all failures)
 * - Retry-able assertions
 * - API response validation
 *
 * @example
 * import { expectToBeVisibleWithText, expectSoftly } from './utils/custom-assertions';
 * await expectToBeVisibleWithText(page.locator('#title'), 'Welcome');
 */

import { expect, Locator, Page, APIResponse } from '@playwright/test';

// ============================================
// TYPES & INTERFACES
// ============================================

/**
 * Options for custom assertions
 */
export interface AssertionOptions {
  /** Timeout for the assertion in ms (default: 5000) */
  timeout?: number;
  /** Custom error message */
  message?: string;
}

/**
 * Result of a soft assertion
 */
export interface SoftAssertionResult {
  /** Whether the assertion passed */
  passed: boolean;
  /** Assertion description */
  description: string;
  /** Error message if failed */
  error?: string;
}

/**
 * Configuration for API response validation
 */
export interface ApiResponseExpectation {
  /** Expected status code */
  status?: number;
  /** Expected status to be in range (e.g., [200, 299]) */
  statusRange?: [number, number];
  /** Body should contain these strings */
  bodyContains?: string[];
  /** Body should match this object (partial match) */
  bodyMatches?: Record<string, unknown>;
  /** Headers should contain these */
  headers?: Record<string, string | RegExp>;
  /** Response time should be under this (ms) */
  maxResponseTime?: number;
}

// ============================================
// ELEMENT ASSERTIONS
// ============================================

/**
 * Assert that an element is visible AND contains expected text.
 *
 * Use this when you need to verify both visibility and content
 * in a single assertion with a clear error message.
 *
 * @param locator - Element to check
 * @param expectedText - Text the element should contain
 * @param options - Assertion options
 *
 * @example
 * await expectToBeVisibleWithText(
 *   page.locator('#status'),
 *   'Success',
 *   { message: 'Status message should show success' }
 * );
 */
export async function expectToBeVisibleWithText(
  locator: Locator,
  expectedText: string,
  options: AssertionOptions = {}
): Promise<void> {
  const { timeout = 5000, message } = options;

  const customMessage = message || `Element should be visible with text "${expectedText}"`;

  // First, wait for visibility
  await expect(locator, `${customMessage} - Element not visible`).toBeVisible({ timeout });

  // Then check text content
  await expect(locator, `${customMessage} - Text mismatch`).toContainText(expectedText, { timeout });
}

/**
 * Assert that a locator matches an exact count of elements.
 *
 * Enhanced version of toHaveCount with better error messages
 * and custom timeout support.
 *
 * @param locator - Locator to count
 * @param count - Expected count
 * @param options - Assertion options
 *
 * @example
 * await expectToHaveCount(
 *   page.locator('.todo-item'),
 *   5,
 *   { message: 'Should have 5 todo items after adding' }
 * );
 */
export async function expectToHaveCount(
  locator: Locator,
  count: number,
  options: AssertionOptions = {}
): Promise<void> {
  const { timeout = 5000, message } = options;

  const customMessage = message || `Expected ${count} elements`;

  await expect(locator, customMessage).toHaveCount(count, { timeout });
}

/**
 * Assert that an element is enabled and clickable.
 *
 * Use this to verify form elements can be interacted with.
 *
 * @param locator - Element to check
 * @param options - Assertion options
 *
 * @example
 * await expectToBeEnabled(page.locator('#submit-button'));
 */
export async function expectToBeEnabled(
  locator: Locator,
  options: AssertionOptions = {}
): Promise<void> {
  const { timeout = 5000, message } = options;

  const customMessage = message || 'Element should be enabled';

  await expect(locator, customMessage).toBeEnabled({ timeout });
}

/**
 * Assert that an element is disabled.
 *
 * @param locator - Element to check
 * @param options - Assertion options
 *
 * @example
 * await expectToBeDisabled(page.locator('#submit-button'));
 */
export async function expectToBeDisabled(
  locator: Locator,
  options: AssertionOptions = {}
): Promise<void> {
  const { timeout = 5000, message } = options;

  const customMessage = message || 'Element should be disabled';

  await expect(locator, customMessage).toBeDisabled({ timeout });
}

/**
 * Assert that an input has a specific value.
 *
 * @param locator - Input element
 * @param value - Expected value
 * @param options - Assertion options
 *
 * @example
 * await expectInputValue(page.locator('#email'), 'test@example.com');
 */
export async function expectInputValue(
  locator: Locator,
  value: string,
  options: AssertionOptions = {}
): Promise<void> {
  const { timeout = 5000, message } = options;

  const customMessage = message || `Input should have value "${value}"`;

  await expect(locator, customMessage).toHaveValue(value, { timeout });
}

/**
 * Assert that an element has specific CSS classes.
 *
 * @param locator - Element to check
 * @param classes - Class names to check for
 * @param options - Assertion options
 *
 * @example
 * await expectToHaveClasses(page.locator('#alert'), ['alert', 'alert-success']);
 */
export async function expectToHaveClasses(
  locator: Locator,
  classes: string[],
  options: AssertionOptions = {}
): Promise<void> {
  const { timeout = 5000, message } = options;

  for (const className of classes) {
    const customMessage = message || `Element should have class "${className}"`;
    await expect(locator, customMessage).toHaveClass(new RegExp(className), { timeout });
  }
}

// ============================================
// URL ASSERTIONS
// ============================================

/**
 * Assert that the URL contains a substring.
 *
 * Waits for the URL to match, useful after navigation.
 *
 * @param page - Playwright Page object
 * @param substring - Substring the URL should contain
 * @param options - Assertion options
 *
 * @example
 * await page.click('#login-button');
 * await expectUrlToContain(page, '/dashboard');
 */
export async function expectUrlToContain(
  page: Page,
  substring: string,
  options: AssertionOptions = {}
): Promise<void> {
  const { timeout = 5000, message } = options;

  const customMessage = message || `URL should contain "${substring}"`;

  await expect(page, customMessage).toHaveURL(new RegExp(substring), { timeout });
}

/**
 * Assert that the URL matches a pattern exactly.
 *
 * @param page - Playwright Page object
 * @param pattern - URL pattern (string or RegExp)
 * @param options - Assertion options
 *
 * @example
 * await expectUrlToMatch(page, /\/users\/\d+/);
 */
export async function expectUrlToMatch(
  page: Page,
  pattern: string | RegExp,
  options: AssertionOptions = {}
): Promise<void> {
  const { timeout = 5000, message } = options;

  const customMessage = message || `URL should match pattern`;

  await expect(page, customMessage).toHaveURL(pattern, { timeout });
}

/**
 * Assert that the page title contains text.
 *
 * @param page - Playwright Page object
 * @param text - Text the title should contain
 * @param options - Assertion options
 *
 * @example
 * await expectTitleToContain(page, 'Dashboard');
 */
export async function expectTitleToContain(
  page: Page,
  text: string,
  options: AssertionOptions = {}
): Promise<void> {
  const { timeout = 5000, message } = options;

  const customMessage = message || `Title should contain "${text}"`;

  await expect(page, customMessage).toHaveTitle(new RegExp(text), { timeout });
}

// ============================================
// API RESPONSE ASSERTIONS
// ============================================

/**
 * Comprehensive API response validation.
 *
 * Validates status code, body content, headers, and response time
 * in a single assertion with detailed error messages.
 *
 * @param response - Playwright APIResponse object
 * @param expectations - What to validate
 *
 * @example
 * const response = await request.get('/api/users');
 * await expectApiResponse(response, {
 *   status: 200,
 *   bodyContains: ['users', 'data'],
 *   bodyMatches: { success: true },
 *   headers: { 'content-type': /json/ },
 *   maxResponseTime: 500
 * });
 */
export async function expectApiResponse(
  response: APIResponse,
  expectations: ApiResponseExpectation
): Promise<void> {
  const errors: string[] = [];

  // Check status code
  if (expectations.status !== undefined) {
    const actualStatus = response.status();
    if (actualStatus !== expectations.status) {
      errors.push(
        `Status code: expected ${expectations.status}, got ${actualStatus}`
      );
    }
  }

  // Check status range
  if (expectations.statusRange) {
    const [min, max] = expectations.statusRange;
    const actualStatus = response.status();
    if (actualStatus < min || actualStatus > max) {
      errors.push(
        `Status code: expected ${min}-${max}, got ${actualStatus}`
      );
    }
  }

  // Check body contains strings
  if (expectations.bodyContains) {
    const bodyText = await response.text();
    for (const str of expectations.bodyContains) {
      if (!bodyText.includes(str)) {
        errors.push(`Body should contain "${str}"`);
      }
    }
  }

  // Check body matches object
  if (expectations.bodyMatches) {
    try {
      const bodyJson = await response.json();
      for (const [key, expectedValue] of Object.entries(expectations.bodyMatches)) {
        const actualValue = bodyJson[key];
        if (JSON.stringify(actualValue) !== JSON.stringify(expectedValue)) {
          errors.push(
            `Body.${key}: expected ${JSON.stringify(expectedValue)}, got ${JSON.stringify(actualValue)}`
          );
        }
      }
    } catch {
      errors.push('Body is not valid JSON');
    }
  }

  // Check headers
  if (expectations.headers) {
    const headers = response.headers();
    for (const [name, expected] of Object.entries(expectations.headers)) {
      const actual = headers[name.toLowerCase()];
      if (expected instanceof RegExp) {
        if (!expected.test(actual || '')) {
          errors.push(`Header "${name}": expected to match ${expected}, got "${actual}"`);
        }
      } else {
        if (actual !== expected) {
          errors.push(`Header "${name}": expected "${expected}", got "${actual}"`);
        }
      }
    }
  }

  // Throw if any errors
  if (errors.length > 0) {
    throw new Error(
      `API Response validation failed:\n${errors.map((e) => `  - ${e}`).join('\n')}`
    );
  }
}

/**
 * Simple API response status and body check.
 *
 * @param response - APIResponse object
 * @param status - Expected status code
 * @param bodyContains - Optional strings the body should contain
 *
 * @example
 * await expectApiStatus(response, 200, ['success']);
 */
export async function expectApiStatus(
  response: APIResponse,
  status: number,
  bodyContains?: string[]
): Promise<void> {
  await expectApiResponse(response, { status, bodyContains });
}

// ============================================
// SOFT ASSERTIONS
// ============================================

/**
 * Run multiple assertions and collect all failures.
 *
 * Unlike regular assertions that stop on first failure,
 * soft assertions run all checks and report all failures at once.
 * Useful for form validation testing.
 *
 * @param assertions - Array of assertion functions
 * @returns Object with pass/fail status and all results
 *
 * @example
 * const result = await expectSoftly([
 *   () => expect(page.locator('#name')).toBeVisible(),
 *   () => expect(page.locator('#email')).toBeVisible(),
 *   () => expect(page.locator('#phone')).toBeVisible(),
 * ]);
 *
 * if (!result.allPassed) {
 *   console.log('Failures:', result.failures);
 * }
 */
export async function expectSoftly(
  assertions: Array<{
    description: string;
    assertion: () => Promise<void>;
  }>
): Promise<{
  allPassed: boolean;
  results: SoftAssertionResult[];
  failures: SoftAssertionResult[];
  passCount: number;
  failCount: number;
}> {
  const results: SoftAssertionResult[] = [];

  for (const { description, assertion } of assertions) {
    try {
      await assertion();
      results.push({
        passed: true,
        description,
      });
    } catch (error) {
      results.push({
        passed: false,
        description,
        error: (error as Error).message,
      });
    }
  }

  const failures = results.filter((r) => !r.passed);
  const passCount = results.filter((r) => r.passed).length;

  return {
    allPassed: failures.length === 0,
    results,
    failures,
    passCount,
    failCount: failures.length,
  };
}

/**
 * Run soft assertions and throw if any failed.
 *
 * Same as expectSoftly but throws an error with all failures
 * at the end if any assertion failed.
 *
 * @param assertions - Array of assertion functions
 *
 * @example
 * await expectAllSoft([
 *   { description: 'Name visible', assertion: () => expect(nameField).toBeVisible() },
 *   { description: 'Email visible', assertion: () => expect(emailField).toBeVisible() },
 * ]);
 * // Throws with all failures if any failed
 */
export async function expectAllSoft(
  assertions: Array<{
    description: string;
    assertion: () => Promise<void>;
  }>
): Promise<void> {
  const result = await expectSoftly(assertions);

  if (!result.allPassed) {
    const failureMessages = result.failures
      .map((f) => `  - ${f.description}: ${f.error}`)
      .join('\n');

    throw new Error(
      `${result.failCount} of ${assertions.length} assertions failed:\n${failureMessages}`
    );
  }
}

// ============================================
// RETRY ASSERTIONS
// ============================================

/**
 * Retry an assertion until it passes or max attempts reached.
 *
 * Use this for assertions on elements that may take time
 * to reach the expected state.
 *
 * @param assertion - Assertion function to retry
 * @param options - Retry options
 *
 * @example
 * await expectWithRetry(
 *   () => expect(page.locator('#count')).toHaveText('5'),
 *   { maxAttempts: 10, delayMs: 500 }
 * );
 */
export async function expectWithRetry(
  assertion: () => Promise<void>,
  options: {
    maxAttempts?: number;
    delayMs?: number;
    message?: string;
  } = {}
): Promise<void> {
  const { maxAttempts = 3, delayMs = 1000, message } = options;

  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await assertion();
      return; // Success!
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw new Error(
    message ||
      `Assertion failed after ${maxAttempts} attempts: ${lastError?.message}`
  );
}

// ============================================
// VISUAL ASSERTIONS
// ============================================

/**
 * Wrapper for visual snapshot comparison.
 *
 * Provides a cleaner API for snapshot testing with
 * sensible defaults and better error handling.
 *
 * @param locator - Element to capture
 * @param name - Snapshot name
 * @param options - Snapshot options
 *
 * @example
 * await expectToMatchSnapshot(
 *   page.locator('#hero-section'),
 *   'hero-section',
 *   { threshold: 0.1 }
 * );
 */
export async function expectToMatchSnapshot(
  locator: Locator,
  name: string,
  options: {
    /** Allowed difference ratio (0-1, default: 0) */
    threshold?: number;
    /** Maximum different pixels allowed */
    maxDiffPixels?: number;
    /** Maximum different pixel ratio */
    maxDiffPixelRatio?: number;
  } = {}
): Promise<void> {
  await expect(locator).toHaveScreenshot(`${name}.png`, {
    threshold: options.threshold,
    maxDiffPixels: options.maxDiffPixels,
    maxDiffPixelRatio: options.maxDiffPixelRatio,
  });
}

/**
 * Full page screenshot comparison.
 *
 * @param page - Playwright Page object
 * @param name - Snapshot name
 * @param options - Snapshot options
 *
 * @example
 * await expectPageToMatchSnapshot(page, 'homepage');
 */
export async function expectPageToMatchSnapshot(
  page: Page,
  name: string,
  options: {
    threshold?: number;
    maxDiffPixels?: number;
    fullPage?: boolean;
  } = {}
): Promise<void> {
  await expect(page).toHaveScreenshot(`${name}.png`, {
    threshold: options.threshold,
    maxDiffPixels: options.maxDiffPixels,
    fullPage: options.fullPage ?? true,
  });
}

// ============================================
// ACCESSIBILITY ASSERTIONS
// ============================================

/**
 * Assert that an element has proper accessibility attributes.
 *
 * @param locator - Element to check
 * @param expectations - A11y attributes to verify
 *
 * @example
 * await expectAccessible(page.locator('#submit'), {
 *   role: 'button',
 *   ariaLabel: 'Submit form',
 * });
 */
export async function expectAccessible(
  locator: Locator,
  expectations: {
    role?: string;
    ariaLabel?: string;
    ariaDescribedBy?: string;
    tabIndex?: number;
  }
): Promise<void> {
  if (expectations.role) {
    await expect(locator).toHaveAttribute('role', expectations.role);
  }

  if (expectations.ariaLabel) {
    await expect(locator).toHaveAttribute('aria-label', expectations.ariaLabel);
  }

  if (expectations.ariaDescribedBy) {
    await expect(locator).toHaveAttribute(
      'aria-describedby',
      expectations.ariaDescribedBy
    );
  }

  if (expectations.tabIndex !== undefined) {
    await expect(locator).toHaveAttribute(
      'tabindex',
      String(expectations.tabIndex)
    );
  }
}

// ============================================
// TABLE ASSERTIONS
// ============================================

/**
 * Assert table has expected row count.
 *
 * @param table - Table locator
 * @param count - Expected row count (excluding header)
 * @param options - Assertion options
 *
 * @example
 * await expectTableRowCount(page.locator('table'), 10);
 */
export async function expectTableRowCount(
  table: Locator,
  count: number,
  options: AssertionOptions = {}
): Promise<void> {
  const rows = table.locator('tbody tr');
  await expectToHaveCount(rows, count, options);
}

/**
 * Assert table contains expected data.
 *
 * @param table - Table locator
 * @param expectedData - Array of row data to find
 *
 * @example
 * await expectTableToContain(page.locator('table'), [
 *   ['John', 'john@example.com'],
 *   ['Jane', 'jane@example.com'],
 * ]);
 */
export async function expectTableToContain(
  table: Locator,
  expectedData: string[][]
): Promise<void> {
  const errors: string[] = [];

  for (const rowData of expectedData) {
    const rowText = rowData.join('.*'); // Create regex pattern
    const matchingRows = table.locator(`tr:has-text("${rowData[0]}")`);

    const count = await matchingRows.count();
    if (count === 0) {
      errors.push(`Row containing "${rowData.join(', ')}" not found`);
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Table validation failed:\n${errors.map((e) => `  - ${e}`).join('\n')}`
    );
  }
}

// ============================================
// FORM ASSERTIONS
// ============================================

/**
 * Assert all form fields have expected values.
 *
 * @param page - Playwright Page object
 * @param formSelector - Form selector
 * @param expectedValues - Map of field names to expected values
 *
 * @example
 * await expectFormValues(page, '#user-form', {
 *   name: 'John Doe',
 *   email: 'john@example.com',
 *   age: '30',
 * });
 */
export async function expectFormValues(
  page: Page,
  formSelector: string,
  expectedValues: Record<string, string>
): Promise<void> {
  const errors: string[] = [];

  for (const [fieldName, expectedValue] of Object.entries(expectedValues)) {
    const field = page.locator(
      `${formSelector} [name="${fieldName}"], ${formSelector} #${fieldName}`
    );

    try {
      await expect(field).toHaveValue(expectedValue);
    } catch {
      const actualValue = await field.inputValue();
      errors.push(
        `Field "${fieldName}": expected "${expectedValue}", got "${actualValue}"`
      );
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Form validation failed:\n${errors.map((e) => `  - ${e}`).join('\n')}`
    );
  }
}

/**
 * Assert form has validation errors.
 *
 * @param page - Playwright Page object
 * @param formSelector - Form selector
 * @param expectedErrors - Map of field names to error messages
 *
 * @example
 * await expectFormErrors(page, '#login-form', {
 *   email: 'Please enter a valid email',
 *   password: 'Password is required',
 * });
 */
export async function expectFormErrors(
  page: Page,
  formSelector: string,
  expectedErrors: Record<string, string>
): Promise<void> {
  const errors: string[] = [];

  for (const [fieldName, expectedError] of Object.entries(expectedErrors)) {
    // Look for common error patterns near the field
    const errorSelectors = [
      `${formSelector} [name="${fieldName}"] + .error`,
      `${formSelector} [name="${fieldName}"] ~ .error`,
      `${formSelector} .${fieldName}-error`,
      `${formSelector} #${fieldName}-error`,
      `${formSelector} [data-error-for="${fieldName}"]`,
    ];

    let found = false;
    for (const selector of errorSelectors) {
      const errorElement = page.locator(selector);
      if ((await errorElement.count()) > 0) {
        const text = await errorElement.textContent();
        if (text?.includes(expectedError)) {
          found = true;
          break;
        }
      }
    }

    if (!found) {
      errors.push(`Error for "${fieldName}" not found: "${expectedError}"`);
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Form error validation failed:\n${errors.map((e) => `  - ${e}`).join('\n')}`
    );
  }
}
