/**
 * ============================================
 * WAIT HELPERS UTILITY
 * ============================================
 * Day 10: Custom Utilities - Wait Helpers
 *
 * Smart waiting utilities that go beyond Playwright's
 * built-in waits. Use these for complex scenarios like:
 * - Waiting for loading spinners
 * - Waiting for network to settle
 * - Waiting for multiple conditions
 * - Handling downloads and API responses
 *
 * @example
 * import { WaitHelpers } from './utils/wait-helpers';
 * const waits = new WaitHelpers({ verbose: true });
 * await waits.waitForLoadingSpinner(page, '.spinner');
 */

import { Page, Locator, Download, Response } from '@playwright/test';

// ============================================
// TYPES & INTERFACES
// ============================================

/**
 * Configuration options for WaitHelpers
 */
export interface WaitHelpersOptions {
  /** Default timeout in milliseconds (default: 30000) */
  defaultTimeout?: number;
  /** Enable verbose logging (default: false) */
  verbose?: boolean;
}

/**
 * Condition for smart wait - can be various wait types
 */
export interface WaitCondition {
  /** Type of condition to wait for */
  type: 'selector' | 'text' | 'url' | 'network' | 'function';
  /** Value for the condition (selector, text, URL pattern, or function) */
  value: string | RegExp | (() => Promise<boolean>);
  /** Optional timeout override for this condition */
  timeout?: number;
}

/**
 * Result of a download wait
 */
export interface DownloadResult {
  /** The download object from Playwright */
  download: Download;
  /** Path where the file was saved */
  path: string;
  /** Original filename suggested by the server */
  suggestedFilename: string;
}

/**
 * Result of an API response wait
 */
export interface ApiWaitResult<T = unknown> {
  /** The response object */
  response: Response;
  /** Response status code */
  status: number;
  /** Parsed JSON body (if applicable) */
  body: T;
  /** Response headers */
  headers: { [key: string]: string };
}

// ============================================
// WAIT HELPERS CLASS
// ============================================

export class WaitHelpers {
  private defaultTimeout: number;
  private verbose: boolean;

  constructor(options: WaitHelpersOptions = {}) {
    this.defaultTimeout = options.defaultTimeout || 30000;
    this.verbose = options.verbose || false;
  }

  /**
   * Log message if verbose mode is enabled
   */
  private log(message: string): void {
    if (this.verbose) {
      console.log(`⏳ [WaitHelpers] ${message}`);
    }
  }

  // ============================================
  // NETWORK WAITS
  // ============================================

  /**
   * Wait until no network requests are pending for a specified duration.
   *
   * Use this when:
   * - Page makes multiple dynamic requests after load
   * - You need to wait for all AJAX calls to complete
   * - Testing SPAs that load data asynchronously
   *
   * @param page - Playwright Page object
   * @param timeout - Maximum wait time (default: 30000ms)
   * @param idleTime - Time with no requests to consider "idle" (default: 500ms)
   *
   * @example
   * await waitHelpers.waitForNetworkIdle(page);
   * // Now safe to interact with dynamically loaded content
   */
  async waitForNetworkIdle(
    page: Page,
    timeout: number = this.defaultTimeout,
    idleTime: number = 500
  ): Promise<void> {
    this.log(`Waiting for network idle (${idleTime}ms idle time)...`);

    await page.waitForLoadState('networkidle', { timeout });

    this.log('Network is idle');
  }

  /**
   * Wait for a specific API response during an action.
   *
   * Use this when:
   * - You need to capture data from an API call
   * - Verifying that a specific API was called
   * - Waiting for a submit action to complete
   *
   * @param page - Playwright Page object
   * @param urlPattern - URL pattern to match (string or RegExp)
   * @param action - Action that triggers the API call
   * @param timeout - Maximum wait time
   * @returns The API response with parsed body
   *
   * @example
   * const result = await waitHelpers.waitForApiResponse(
   *   page,
   *   '/api/users',
   *   async () => await page.click('#save-button')
   * );
   * expect(result.status).toBe(200);
   * expect(result.body.success).toBe(true);
   */
  async waitForApiResponse<T = unknown>(
    page: Page,
    urlPattern: string | RegExp,
    action: () => Promise<void>,
    timeout: number = this.defaultTimeout
  ): Promise<ApiWaitResult<T>> {
    this.log(`Waiting for API response matching: ${urlPattern}`);

    // Set up the response promise before triggering the action
    const responsePromise = page.waitForResponse(
      (response) => {
        const url = response.url();
        if (typeof urlPattern === 'string') {
          return url.includes(urlPattern);
        }
        return urlPattern.test(url);
      },
      { timeout }
    );

    // Perform the action
    await action();

    // Wait for the response
    const response = await responsePromise;

    // Parse the response
    let body: T;
    try {
      body = await response.json();
    } catch {
      body = (await response.text()) as unknown as T;
    }

    const headers: { [key: string]: string } = {};
    for (const [key, value] of Object.entries(await response.allHeaders())) {
      headers[key] = value;
    }

    this.log(`API response received: ${response.status()}`);

    return {
      response,
      status: response.status(),
      body,
      headers,
    };
  }

  // ============================================
  // ELEMENT WAITS
  // ============================================

  /**
   * Wait for a loading spinner to appear and then disappear.
   *
   * Use this when:
   * - Forms show loading indicators during submission
   * - Pages have loading overlays
   * - Actions trigger visible loading states
   *
   * @param page - Playwright Page object
   * @param spinnerSelector - CSS selector for the spinner element
   * @param options - Configuration options
   *
   * @example
   * await page.click('#submit');
   * await waitHelpers.waitForLoadingSpinner(page, '.loading-spinner');
   * // Spinner has appeared and disappeared, action is complete
   */
  async waitForLoadingSpinner(
    page: Page,
    spinnerSelector: string,
    options: {
      /** Wait for spinner to appear first (default: true) */
      waitForAppear?: boolean;
      /** Timeout for spinner to appear (default: 5000ms) */
      appearTimeout?: number;
      /** Timeout for spinner to disappear (default: 30000ms) */
      disappearTimeout?: number;
    } = {}
  ): Promise<void> {
    const {
      waitForAppear = true,
      appearTimeout = 5000,
      disappearTimeout = this.defaultTimeout,
    } = options;

    const spinner = page.locator(spinnerSelector);

    if (waitForAppear) {
      this.log(`Waiting for spinner to appear: ${spinnerSelector}`);
      try {
        await spinner.waitFor({ state: 'visible', timeout: appearTimeout });
        this.log('Spinner appeared');
      } catch {
        // Spinner might have already appeared and disappeared
        this.log('Spinner did not appear (may have been too fast)');
        return;
      }
    }

    this.log('Waiting for spinner to disappear...');
    await spinner.waitFor({ state: 'hidden', timeout: disappearTimeout });
    this.log('Spinner disappeared');
  }

  /**
   * Wait for specific text to appear anywhere on the page.
   *
   * Use this when:
   * - Waiting for success/error messages
   * - Waiting for dynamically loaded content
   * - Verifying content has been rendered
   *
   * @param page - Playwright Page object
   * @param text - Text to wait for (exact or partial match)
   * @param options - Configuration options
   *
   * @example
   * await page.click('#submit');
   * await waitHelpers.waitForText(page, 'Successfully saved!');
   */
  async waitForText(
    page: Page,
    text: string,
    options: {
      /** Use exact match (default: false - partial match) */
      exact?: boolean;
      /** Timeout in milliseconds */
      timeout?: number;
    } = {}
  ): Promise<Locator> {
    const { exact = false, timeout = this.defaultTimeout } = options;

    this.log(`Waiting for text: "${text}"`);

    const locator = exact
      ? page.getByText(text, { exact: true })
      : page.getByText(text);

    await locator.first().waitFor({ state: 'visible', timeout });

    this.log(`Text found: "${text}"`);
    return locator.first();
  }

  /**
   * Wait until URL changes from the current URL.
   *
   * Use this when:
   * - Waiting for navigation after form submission
   * - Testing redirects
   * - Single-page app route changes
   *
   * @param page - Playwright Page object
   * @param currentUrl - Current URL to wait to change from
   * @param timeout - Maximum wait time
   *
   * @example
   * const currentUrl = page.url();
   * await page.click('#login-button');
   * await waitHelpers.waitForUrlChange(page, currentUrl);
   * // URL has now changed
   */
  async waitForUrlChange(
    page: Page,
    currentUrl: string,
    timeout: number = this.defaultTimeout
  ): Promise<string> {
    this.log(`Waiting for URL to change from: ${currentUrl}`);

    await page.waitForFunction(
      (url) => window.location.href !== url,
      currentUrl,
      { timeout }
    );

    const newUrl = page.url();
    this.log(`URL changed to: ${newUrl}`);
    return newUrl;
  }

  /**
   * Wait until exact number of elements exist on the page.
   *
   * Use this when:
   * - Waiting for list items to load
   * - Verifying items were added/removed
   * - Testing pagination
   *
   * @param page - Playwright Page object
   * @param selector - CSS selector for elements
   * @param count - Expected number of elements
   * @param timeout - Maximum wait time
   *
   * @example
   * await page.click('#add-item');
   * await waitHelpers.waitForElementCount(page, '.todo-item', 5);
   */
  async waitForElementCount(
    page: Page,
    selector: string,
    count: number,
    timeout: number = this.defaultTimeout
  ): Promise<Locator> {
    this.log(`Waiting for ${count} elements matching: ${selector}`);

    const locator = page.locator(selector);

    await page.waitForFunction(
      ({ sel, expectedCount }) => {
        const elements = document.querySelectorAll(sel);
        return elements.length === expectedCount;
      },
      { sel: selector, expectedCount: count },
      { timeout }
    );

    this.log(`Found ${count} elements`);
    return locator;
  }

  // ============================================
  // DOWNLOAD HANDLING
  // ============================================

  /**
   * Wait for a file download to complete.
   *
   * Use this when:
   * - Testing file download functionality
   * - Need to verify downloaded file contents
   * - Capturing download path for cleanup
   *
   * @param page - Playwright Page object
   * @param action - Action that triggers the download
   * @param saveDir - Optional directory to save the file (default: temp)
   * @returns Download information including saved path
   *
   * @example
   * const result = await waitHelpers.waitForDownload(
   *   page,
   *   async () => await page.click('#download-report')
   * );
   * console.log('Downloaded to:', result.path);
   */
  async waitForDownload(
    page: Page,
    action: () => Promise<void>,
    saveDir?: string
  ): Promise<DownloadResult> {
    this.log('Waiting for download...');

    // Set up download promise before triggering action
    const downloadPromise = page.waitForEvent('download');

    // Trigger the download
    await action();

    // Wait for download to start
    const download = await downloadPromise;

    this.log(`Download started: ${download.suggestedFilename()}`);

    // Wait for download to complete and get path
    const path = saveDir
      ? `${saveDir}/${download.suggestedFilename()}`
      : await download.path();

    if (saveDir) {
      await download.saveAs(path!);
    }

    this.log(`Download complete: ${path}`);

    return {
      download,
      path: path!,
      suggestedFilename: download.suggestedFilename(),
    };
  }

  // ============================================
  // ADVANCED WAITS
  // ============================================

  /**
   * Wait for multiple conditions simultaneously.
   *
   * Use this when:
   * - Complex pages with multiple loading indicators
   * - Need to wait for several things before proceeding
   * - Testing pages with parallel data loading
   *
   * @param page - Playwright Page object
   * @param conditions - Array of conditions to wait for
   * @param options - Configuration options
   *
   * @example
   * await waitHelpers.smartWait(page, [
   *   { type: 'selector', value: '#data-table' },
   *   { type: 'text', value: 'Loading complete' },
   *   { type: 'network', value: '' },
   * ]);
   */
  async smartWait(
    page: Page,
    conditions: WaitCondition[],
    options: {
      /** Wait for all conditions (default) or any one */
      mode?: 'all' | 'any';
      /** Default timeout for conditions without individual timeout */
      timeout?: number;
    } = {}
  ): Promise<void> {
    const { mode = 'all', timeout = this.defaultTimeout } = options;

    this.log(`Smart wait: ${mode} of ${conditions.length} conditions`);

    const promises = conditions.map(async (condition) => {
      const conditionTimeout = condition.timeout || timeout;

      switch (condition.type) {
        case 'selector':
          this.log(`  - Waiting for selector: ${condition.value}`);
          await page
            .locator(condition.value as string)
            .waitFor({ state: 'visible', timeout: conditionTimeout });
          break;

        case 'text':
          this.log(`  - Waiting for text: ${condition.value}`);
          await page
            .getByText(condition.value as string)
            .first()
            .waitFor({ state: 'visible', timeout: conditionTimeout });
          break;

        case 'url':
          this.log(`  - Waiting for URL: ${condition.value}`);
          await page.waitForURL(condition.value as string | RegExp, {
            timeout: conditionTimeout,
          });
          break;

        case 'network':
          this.log('  - Waiting for network idle');
          await page.waitForLoadState('networkidle', {
            timeout: conditionTimeout,
          });
          break;

        case 'function':
          this.log('  - Waiting for custom function');
          const fn = condition.value as () => Promise<boolean>;
          await page.waitForFunction(
            async () => {
              try {
                return await fn();
              } catch {
                return false;
              }
            },
            { timeout: conditionTimeout }
          );
          break;
      }
    });

    if (mode === 'all') {
      await Promise.all(promises);
    } else {
      await Promise.race(promises);
    }

    this.log('Smart wait complete');
  }

  /**
   * Wait for an element to be stable (not animating/moving).
   *
   * Use this when:
   * - Elements have entrance animations
   * - Dealing with sliding/fading elements
   * - Need precise clicks on moving targets
   *
   * @param locator - Element to wait for
   * @param timeout - Maximum wait time
   *
   * @example
   * const button = page.locator('#animated-button');
   * await waitHelpers.waitForStable(button);
   * await button.click();
   */
  async waitForStable(
    locator: Locator,
    timeout: number = this.defaultTimeout
  ): Promise<void> {
    this.log('Waiting for element to be stable...');

    const startTime = Date.now();
    let lastBox = await locator.boundingBox();
    let stableCount = 0;
    const requiredStableChecks = 3;

    while (Date.now() - startTime < timeout) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const currentBox = await locator.boundingBox();

      if (
        lastBox &&
        currentBox &&
        lastBox.x === currentBox.x &&
        lastBox.y === currentBox.y &&
        lastBox.width === currentBox.width &&
        lastBox.height === currentBox.height
      ) {
        stableCount++;
        if (stableCount >= requiredStableChecks) {
          this.log('Element is stable');
          return;
        }
      } else {
        stableCount = 0;
      }

      lastBox = currentBox;
    }

    throw new Error(`Element did not become stable within ${timeout}ms`);
  }

  /**
   * Wait for element to have a specific attribute value.
   *
   * Use this when:
   * - Waiting for form validation states
   * - Checking for disabled/enabled states
   * - Waiting for dynamic attribute changes
   *
   * @param locator - Element to check
   * @param attribute - Attribute name
   * @param value - Expected value (or null for attribute presence only)
   * @param timeout - Maximum wait time
   *
   * @example
   * await waitHelpers.waitForAttribute(
   *   page.locator('#submit'),
   *   'disabled',
   *   null // Wait for disabled attribute to exist
   * );
   */
  async waitForAttribute(
    locator: Locator,
    attribute: string,
    value: string | null,
    timeout: number = this.defaultTimeout
  ): Promise<void> {
    this.log(`Waiting for attribute ${attribute}="${value || '(any)'}"`);

    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const attrValue = await locator.getAttribute(attribute);

      if (value === null) {
        // Just checking for attribute presence
        if (attrValue !== null) {
          this.log(`Attribute ${attribute} found`);
          return;
        }
      } else {
        // Checking for specific value
        if (attrValue === value) {
          this.log(`Attribute ${attribute}="${value}" found`);
          return;
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    throw new Error(
      `Attribute ${attribute}="${value}" not found within ${timeout}ms`
    );
  }

  /**
   * Wait for page to be fully interactive (no long tasks blocking).
   *
   * Use this when:
   * - Page has heavy JavaScript execution
   * - Testing perceived performance
   * - Need to ensure page is truly ready
   *
   * @param page - Playwright Page object
   * @param timeout - Maximum wait time
   */
  async waitForInteractive(
    page: Page,
    timeout: number = this.defaultTimeout
  ): Promise<void> {
    this.log('Waiting for page to be interactive...');

    // Wait for document ready state
    await page.waitForFunction(
      () => document.readyState === 'complete',
      { timeout }
    );

    // Wait for no pending network requests
    await page.waitForLoadState('networkidle', { timeout });

    // Brief pause to ensure JavaScript has finished executing
    await page.waitForTimeout(100);

    this.log('Page is interactive');
  }
}

// Export singleton instance for convenience
export const waitHelpers = new WaitHelpers();
