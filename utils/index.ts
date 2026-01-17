/**
 * ============================================
 * UTILITIES BARREL EXPORT
 * ============================================
 * Day 10: Custom Utilities
 *
 * Central export file for all utility modules.
 * Import everything you need from a single location.
 *
 * @example
 * // Import specific utilities
 * import { WaitHelpers, RetryHelper, expectToBeVisibleWithText } from './utils';
 *
 * // Import singleton instances
 * import { waitHelpers, retryHelper } from './utils';
 *
 * // Import all from a module
 * import * as CustomAssertions from './utils/custom-assertions';
 */

// ============================================
// WAIT HELPERS
// ============================================

export {
  // Class
  WaitHelpers,
  // Singleton instance
  waitHelpers,
  // Types
  type WaitHelpersOptions,
  type WaitCondition,
  type DownloadResult,
  type ApiWaitResult,
} from './wait-helpers';

// ============================================
// RETRY HELPER
// ============================================

export {
  // Class
  RetryHelper,
  // Singleton instance
  retryHelper,
  // Types
  type RetryOptions,
  type RetryResult,
  type RetryHelperOptions,
} from './retry-helper';

// ============================================
// CUSTOM ASSERTIONS
// ============================================

export {
  // Element assertions
  expectToBeVisibleWithText,
  expectToHaveCount,
  expectToBeEnabled,
  expectToBeDisabled,
  expectInputValue,
  expectToHaveClasses,

  // URL assertions
  expectUrlToContain,
  expectUrlToMatch,
  expectTitleToContain,

  // API assertions
  expectApiResponse,
  expectApiStatus,

  // Soft assertions
  expectSoftly,
  expectAllSoft,

  // Retry assertions
  expectWithRetry,

  // Visual assertions
  expectToMatchSnapshot,
  expectPageToMatchSnapshot,

  // Accessibility assertions
  expectAccessible,

  // Table assertions
  expectTableRowCount,
  expectTableToContain,

  // Form assertions
  expectFormValues,
  expectFormErrors,

  // Types
  type AssertionOptions,
  type SoftAssertionResult,
  type ApiResponseExpectation,
} from './custom-assertions';

// ============================================
// PERFORMANCE HELPERS (Day 9)
// ============================================

export {
  PerformanceHelper,
  performanceHelper,
} from './performance-helper';

// ============================================
// CONVENIENCE FACTORY FUNCTIONS
// ============================================

import { WaitHelpers, WaitHelpersOptions } from './wait-helpers';
import { RetryHelper, RetryHelperOptions } from './retry-helper';

/**
 * Create a new WaitHelpers instance with custom options.
 *
 * @param options - Configuration options
 * @returns New WaitHelpers instance
 *
 * @example
 * const waits = createWaitHelpers({ verbose: true, defaultTimeout: 10000 });
 */
export function createWaitHelpers(options?: WaitHelpersOptions): WaitHelpers {
  return new WaitHelpers(options);
}

/**
 * Create a new RetryHelper instance with custom options.
 *
 * @param options - Configuration options
 * @returns New RetryHelper instance
 *
 * @example
 * const retry = createRetryHelper({
 *   verbose: true,
 *   defaultOptions: { maxAttempts: 5, delayMs: 2000 }
 * });
 */
export function createRetryHelper(options?: RetryHelperOptions): RetryHelper {
  return new RetryHelper(options);
}

// ============================================
// COMBINED UTILITIES OBJECT
// ============================================

import { waitHelpers as _waitHelpers } from './wait-helpers';
import { retryHelper as _retryHelper } from './retry-helper';
import * as assertions from './custom-assertions';

/**
 * Combined utilities object for convenient access.
 *
 * @example
 * import { utils } from './utils';
 *
 * await utils.wait.waitForNetworkIdle(page);
 * await utils.retry.retryClick(page, '#button');
 * await utils.assert.expectToBeVisibleWithText(locator, 'Hello');
 */
export const utils = {
  wait: _waitHelpers,
  retry: _retryHelper,
  assert: assertions,
};

// ============================================
// TYPE EXPORTS FOR EXTERNAL USE
// ============================================

export type {
  Page,
  Locator,
  APIResponse,
  APIRequestContext,
} from '@playwright/test';
