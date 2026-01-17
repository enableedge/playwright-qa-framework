/**
 * ============================================
 * RETRY HELPER UTILITY
 * ============================================
 * Day 10: Custom Utilities - Retry Logic
 *
 * Robust retry mechanisms for handling flaky elements
 * and transient failures in automation tests.
 *
 * Use these when:
 * - Elements are sometimes stale or not ready
 * - Network requests occasionally fail
 * - Tests are flaky due to timing issues
 * - You need resilient automation
 *
 * @example
 * import { RetryHelper } from './utils/retry-helper';
 * const retry = new RetryHelper({ verbose: true });
 * await retry.retryClick(page, '#flaky-button');
 */

import { Page, Locator, ElementHandle } from '@playwright/test';

// ============================================
// TYPES & INTERFACES
// ============================================

/**
 * Configuration options for retry operations
 */
export interface RetryOptions {
  /** Maximum number of retry attempts (default: 3) */
  maxAttempts?: number;
  /** Delay between retries in ms (default: 1000) */
  delayMs?: number;
  /** Multiply delay after each retry (default: 1 - no backoff) */
  backoffMultiplier?: number;
  /** Maximum delay after backoff (default: 30000) */
  maxDelayMs?: number;
  /** Only retry if this function returns true */
  retryIf?: (error: Error) => boolean;
  /** Callback called before each retry */
  onRetry?: (attempt: number, error: Error) => void;
  /** Timeout for each individual attempt in ms */
  attemptTimeout?: number;
}

/**
 * Result of a retry operation
 */
export interface RetryResult<T> {
  /** Whether the operation succeeded */
  success: boolean;
  /** The result value if successful */
  result?: T;
  /** The last error if failed */
  error?: Error;
  /** Number of attempts made */
  attempts: number;
  /** Total time taken in ms */
  totalTime: number;
}

/**
 * Configuration for RetryHelper class
 */
export interface RetryHelperOptions {
  /** Default retry options for all operations */
  defaultOptions?: RetryOptions;
  /** Enable verbose logging */
  verbose?: boolean;
}

// ============================================
// DEFAULT CONFIGURATION
// ============================================

const DEFAULT_RETRY_OPTIONS: Required<Omit<RetryOptions, 'retryIf' | 'onRetry' | 'attemptTimeout'>> = {
  maxAttempts: 3,
  delayMs: 1000,
  backoffMultiplier: 1,
  maxDelayMs: 30000,
};

// ============================================
// RETRY HELPER CLASS
// ============================================

export class RetryHelper {
  private defaultOptions: RetryOptions;
  private verbose: boolean;

  constructor(options: RetryHelperOptions = {}) {
    this.defaultOptions = { ...DEFAULT_RETRY_OPTIONS, ...options.defaultOptions };
    this.verbose = options.verbose || false;
  }

  /**
   * Log message if verbose mode is enabled
   */
  private log(message: string): void {
    if (this.verbose) {
      console.log(`🔄 [RetryHelper] ${message}`);
    }
  }

  /**
   * Sleep for specified milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Calculate delay for a specific attempt with backoff
   */
  private calculateDelay(attempt: number, options: RetryOptions): number {
    const baseDelay = options.delayMs || DEFAULT_RETRY_OPTIONS.delayMs;
    const multiplier = options.backoffMultiplier || DEFAULT_RETRY_OPTIONS.backoffMultiplier;
    const maxDelay = options.maxDelayMs || DEFAULT_RETRY_OPTIONS.maxDelayMs;

    const delay = baseDelay * Math.pow(multiplier, attempt - 1);
    return Math.min(delay, maxDelay);
  }

  // ============================================
  // CORE RETRY METHODS
  // ============================================

  /**
   * Retry any async function with configurable options.
   *
   * This is the core retry method that powers all other retry functions.
   * Use this for custom retry scenarios.
   *
   * @param fn - Async function to retry
   * @param options - Retry configuration
   * @returns RetryResult with success status and result/error
   *
   * @example
   * const result = await retry.retry(
   *   async () => {
   *     const response = await fetch('/api/data');
   *     if (!response.ok) throw new Error('API failed');
   *     return response.json();
   *   },
   *   { maxAttempts: 5, delayMs: 2000, backoffMultiplier: 2 }
   * );
   */
  async retry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<RetryResult<T>> {
    const opts = { ...this.defaultOptions, ...options };
    const maxAttempts = opts.maxAttempts || DEFAULT_RETRY_OPTIONS.maxAttempts;

    const startTime = Date.now();
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        this.log(`Attempt ${attempt}/${maxAttempts}`);

        // Execute with optional timeout
        let result: T;
        if (opts.attemptTimeout) {
          result = await Promise.race([
            fn(),
            new Promise<never>((_, reject) =>
              setTimeout(
                () => reject(new Error('Attempt timeout')),
                opts.attemptTimeout
              )
            ),
          ]);
        } else {
          result = await fn();
        }

        this.log(`Success on attempt ${attempt}`);
        return {
          success: true,
          result,
          attempts: attempt,
          totalTime: Date.now() - startTime,
        };
      } catch (error) {
        lastError = error as Error;
        this.log(`Attempt ${attempt} failed: ${lastError.message}`);

        // Check if we should retry based on the error
        if (opts.retryIf && !opts.retryIf(lastError)) {
          this.log('Retry condition not met, stopping');
          break;
        }

        // Call retry callback if provided
        if (opts.onRetry) {
          opts.onRetry(attempt, lastError);
        }

        // Wait before next attempt (unless this was the last attempt)
        if (attempt < maxAttempts) {
          const delay = this.calculateDelay(attempt, opts);
          this.log(`Waiting ${delay}ms before next attempt...`);
          await this.sleep(delay);
        }
      }
    }

    return {
      success: false,
      error: lastError,
      attempts: maxAttempts,
      totalTime: Date.now() - startTime,
    };
  }

  /**
   * Simple retry wrapper for common use cases.
   *
   * Use this for straightforward retry scenarios without
   * needing to handle the RetryResult object.
   *
   * @param fn - Async function to retry
   * @param maxAttempts - Maximum number of attempts
   * @param delayMs - Delay between attempts in ms
   * @returns The function result
   * @throws The last error if all attempts fail
   *
   * @example
   * const data = await retry.retryOnFail(
   *   async () => await fetchData(),
   *   5,
   *   2000
   * );
   */
  async retryOnFail<T>(
    fn: () => Promise<T>,
    maxAttempts: number = 3,
    delayMs: number = 1000
  ): Promise<T> {
    const result = await this.retry(fn, { maxAttempts, delayMs });

    if (result.success) {
      return result.result!;
    }

    throw result.error;
  }

  /**
   * Retry until a condition is true.
   *
   * Use this when you need to poll until something happens,
   * not just retry on failures.
   *
   * @param fn - Async function that returns a value
   * @param condition - Function to check if we should stop
   * @param options - Retry configuration
   * @returns The value that satisfied the condition
   *
   * @example
   * // Wait for status to be 'complete'
   * const result = await retry.retryWithCondition(
   *   async () => await getStatus(),
   *   (status) => status === 'complete',
   *   { maxAttempts: 10, delayMs: 500 }
   * );
   */
  async retryWithCondition<T>(
    fn: () => Promise<T>,
    condition: (result: T) => boolean,
    options: RetryOptions = {}
  ): Promise<T> {
    const opts = { ...this.defaultOptions, ...options };
    const maxAttempts = opts.maxAttempts || DEFAULT_RETRY_OPTIONS.maxAttempts;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      this.log(`Condition check attempt ${attempt}/${maxAttempts}`);

      try {
        const result = await fn();

        if (condition(result)) {
          this.log('Condition met!');
          return result;
        }

        this.log('Condition not met yet');
      } catch (error) {
        this.log(`Error during attempt: ${(error as Error).message}`);
      }

      if (attempt < maxAttempts) {
        const delay = this.calculateDelay(attempt, opts);
        await this.sleep(delay);
      }
    }

    throw new Error(`Condition not met after ${maxAttempts} attempts`);
  }

  // ============================================
  // PLAYWRIGHT-SPECIFIC RETRY METHODS
  // ============================================

  /**
   * Retry clicking an element that may be flaky.
   *
   * Handles common click issues:
   * - Element not yet visible
   * - Element detached from DOM
   * - Element obscured by another element
   * - Click intercepted
   *
   * @param page - Playwright Page object
   * @param selector - Element selector
   * @param options - Retry and click options
   *
   * @example
   * await retry.retryClick(page, '#submit-button', {
   *   maxAttempts: 5,
   *   clickOptions: { force: true }
   * });
   */
  async retryClick(
    page: Page,
    selector: string,
    options: RetryOptions & {
      clickOptions?: Parameters<Locator['click']>[0];
    } = {}
  ): Promise<void> {
    const { clickOptions, ...retryOpts } = options;

    const result = await this.retry(async () => {
      const element = page.locator(selector);
      await element.waitFor({ state: 'visible', timeout: 5000 });
      await element.click(clickOptions);
    }, retryOpts);

    if (!result.success) {
      throw new Error(
        `Failed to click "${selector}" after ${result.attempts} attempts: ${result.error?.message}`
      );
    }
  }

  /**
   * Retry filling an input that may be flaky.
   *
   * Handles common fill issues:
   * - Input not yet ready
   * - Input gets cleared after fill
   * - Dynamic form fields
   *
   * @param page - Playwright Page object
   * @param selector - Input selector
   * @param value - Value to fill
   * @param options - Retry options
   *
   * @example
   * await retry.retryFill(page, '#email', 'test@example.com', {
   *   maxAttempts: 3,
   *   clearFirst: true
   * });
   */
  async retryFill(
    page: Page,
    selector: string,
    value: string,
    options: RetryOptions & {
      /** Clear the input before filling (default: true) */
      clearFirst?: boolean;
      /** Verify the value was set correctly (default: true) */
      verify?: boolean;
    } = {}
  ): Promise<void> {
    const { clearFirst = true, verify = true, ...retryOpts } = options;

    const result = await this.retry(async () => {
      const element = page.locator(selector);
      await element.waitFor({ state: 'visible', timeout: 5000 });

      if (clearFirst) {
        await element.clear();
      }

      await element.fill(value);

      if (verify) {
        const actualValue = await element.inputValue();
        if (actualValue !== value) {
          throw new Error(
            `Value mismatch: expected "${value}", got "${actualValue}"`
          );
        }
      }
    }, retryOpts);

    if (!result.success) {
      throw new Error(
        `Failed to fill "${selector}" after ${result.attempts} attempts: ${result.error?.message}`
      );
    }
  }

  /**
   * Retry selecting an option from a dropdown.
   *
   * @param page - Playwright Page object
   * @param selector - Select element selector
   * @param value - Value to select (value, label, or index)
   * @param options - Retry options
   *
   * @example
   * await retry.retrySelect(page, '#country', 'US');
   */
  async retrySelect(
    page: Page,
    selector: string,
    value: string | { value?: string; label?: string; index?: number },
    options: RetryOptions = {}
  ): Promise<void> {
    const result = await this.retry(async () => {
      const element = page.locator(selector);
      await element.waitFor({ state: 'visible', timeout: 5000 });

      if (typeof value === 'string') {
        await element.selectOption(value);
      } else if (value.index !== undefined) {
        await element.selectOption({ index: value.index });
      } else if (value.label) {
        await element.selectOption({ label: value.label });
      } else if (value.value) {
        await element.selectOption({ value: value.value });
      }
    }, options);

    if (!result.success) {
      throw new Error(
        `Failed to select in "${selector}" after ${result.attempts} attempts: ${result.error?.message}`
      );
    }
  }

  /**
   * Retry checking a checkbox or radio button.
   *
   * @param page - Playwright Page object
   * @param selector - Checkbox/radio selector
   * @param checked - Whether to check or uncheck
   * @param options - Retry options
   *
   * @example
   * await retry.retryCheck(page, '#agree-terms', true);
   */
  async retryCheck(
    page: Page,
    selector: string,
    checked: boolean = true,
    options: RetryOptions = {}
  ): Promise<void> {
    const result = await this.retry(async () => {
      const element = page.locator(selector);
      await element.waitFor({ state: 'visible', timeout: 5000 });

      if (checked) {
        await element.check();
      } else {
        await element.uncheck();
      }
    }, options);

    if (!result.success) {
      throw new Error(
        `Failed to ${checked ? 'check' : 'uncheck'} "${selector}" after ${result.attempts} attempts: ${result.error?.message}`
      );
    }
  }

  /**
   * Retry hovering over an element.
   *
   * @param page - Playwright Page object
   * @param selector - Element selector
   * @param options - Retry options
   *
   * @example
   * await retry.retryHover(page, '#dropdown-trigger');
   */
  async retryHover(
    page: Page,
    selector: string,
    options: RetryOptions = {}
  ): Promise<void> {
    const result = await this.retry(async () => {
      const element = page.locator(selector);
      await element.waitFor({ state: 'visible', timeout: 5000 });
      await element.hover();
    }, options);

    if (!result.success) {
      throw new Error(
        `Failed to hover "${selector}" after ${result.attempts} attempts: ${result.error?.message}`
      );
    }
  }

  // ============================================
  // WRAPPER FOR AUTO-RETRY PAGE
  // ============================================

  /**
   * Create a page wrapper with automatic retry on all actions.
   *
   * Use this when you want all interactions to automatically retry
   * without calling individual retry methods.
   *
   * @param page - Playwright Page object
   * @param options - Default retry options
   * @returns Wrapper with retry-enabled methods
   *
   * @example
   * const retryPage = retry.withRetry(page, { maxAttempts: 3 });
   * await retryPage.click('#button'); // Auto-retries on failure
   * await retryPage.fill('#input', 'value'); // Auto-retries on failure
   */
  withRetry(
    page: Page,
    options: RetryOptions = {}
  ): {
    page: Page;
    click: (selector: string, clickOptions?: Parameters<Locator['click']>[0]) => Promise<void>;
    fill: (selector: string, value: string) => Promise<void>;
    select: (selector: string, value: string) => Promise<void>;
    check: (selector: string, checked?: boolean) => Promise<void>;
    hover: (selector: string) => Promise<void>;
    type: (selector: string, text: string) => Promise<void>;
  } {
    return {
      page,
      click: (selector: string, clickOptions?: Parameters<Locator['click']>[0]) =>
        this.retryClick(page, selector, { ...options, clickOptions }),
      fill: (selector: string, value: string) =>
        this.retryFill(page, selector, value, options),
      select: (selector: string, value: string) =>
        this.retrySelect(page, selector, value, options),
      check: (selector: string, checked: boolean = true) =>
        this.retryCheck(page, selector, checked, options),
      hover: (selector: string) =>
        this.retryHover(page, selector, options),
      type: async (selector: string, text: string) => {
        const result = await this.retry(async () => {
          const element = page.locator(selector);
          await element.waitFor({ state: 'visible', timeout: 5000 });
          await element.pressSequentially(text);
        }, options);
        if (!result.success) throw result.error;
      },
    };
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  /**
   * Create a retry-wrapped version of any async function.
   *
   * @param fn - Async function to wrap
   * @param options - Retry options
   * @returns Wrapped function with retry logic
   *
   * @example
   * const fetchWithRetry = retry.wrapWithRetry(
   *   async (url: string) => fetch(url),
   *   { maxAttempts: 3 }
   * );
   * const response = await fetchWithRetry('https://api.example.com');
   */
  wrapWithRetry<TArgs extends unknown[], TReturn>(
    fn: (...args: TArgs) => Promise<TReturn>,
    options: RetryOptions = {}
  ): (...args: TArgs) => Promise<TReturn> {
    return async (...args: TArgs): Promise<TReturn> => {
      const result = await this.retry(() => fn(...args), options);
      if (result.success) {
        return result.result!;
      }
      throw result.error;
    };
  }

  /**
   * Execute multiple operations with retry, collecting results.
   *
   * @param operations - Array of async operations
   * @param options - Retry options for each operation
   * @returns Array of results (success or error for each)
   *
   * @example
   * const results = await retry.retryAll([
   *   () => fetchUser(1),
   *   () => fetchUser(2),
   *   () => fetchUser(3),
   * ]);
   */
  async retryAll<T>(
    operations: Array<() => Promise<T>>,
    options: RetryOptions = {}
  ): Promise<Array<RetryResult<T>>> {
    this.log(`Executing ${operations.length} operations with retry`);

    const results = await Promise.all(
      operations.map((op) => this.retry(op, options))
    );

    const successful = results.filter((r) => r.success).length;
    this.log(`Completed: ${successful}/${operations.length} successful`);

    return results;
  }

  /**
   * Execute operations sequentially with retry.
   *
   * @param operations - Array of async operations
   * @param options - Retry options and sequential options
   * @returns Array of results
   *
   * @example
   * const results = await retry.retrySequential([
   *   () => login(),
   *   () => navigateToSettings(),
   *   () => updateProfile(),
   * ], { stopOnFailure: true });
   */
  async retrySequential<T>(
    operations: Array<() => Promise<T>>,
    options: RetryOptions & {
      /** Stop executing if any operation fails (default: false) */
      stopOnFailure?: boolean;
    } = {}
  ): Promise<Array<RetryResult<T>>> {
    const { stopOnFailure = false, ...retryOpts } = options;
    const results: Array<RetryResult<T>> = [];

    this.log(`Executing ${operations.length} operations sequentially`);

    for (let i = 0; i < operations.length; i++) {
      this.log(`Operation ${i + 1}/${operations.length}`);
      const result = await this.retry(operations[i], retryOpts);
      results.push(result);

      if (!result.success && stopOnFailure) {
        this.log('Stopping due to failure');
        break;
      }
    }

    return results;
  }
}

// Export singleton instance for convenience
export const retryHelper = new RetryHelper();
