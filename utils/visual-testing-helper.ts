/**
 * Visual Testing Helper Module
 * 
 * This module provides utilities for visual regression testing in Playwright.
 * It handles screenshot comparisons, image diff analysis, and threshold management.
 * 
 * Key Concepts:
 * - Visual Regression Testing: Comparing current screenshots with baseline images
 * - Pixel Diff: Percentage of pixels that differ between screenshots
 * - Threshold: Maximum acceptable difference percentage (0-1)
 */

import { Page, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Interface for visual testing configuration
 * Contains threshold values for different types of visual checks
 */
export interface VisualTestConfig {
  // Maximum percentage of pixels that can differ (0-1)
  // 0 = exact match required, 0.05 = 5% tolerance
  pixelDiffThreshold: number;
  
  // Maximum threshold for layout shifts
  maxLayoutShiftThreshold: number;
  
  // Timeout for visual operations in milliseconds
  timeoutMs: number;
  
  // Whether to update baseline images if they don't exist
  updateBaselines: boolean;
  
  // Directory where baseline images are stored
  baselinesDir: string;
  
  // Whether to capture additional metadata
  captureMetadata: boolean;
}

/**
 * Interface for visual test result metadata
 * Stores information about the visual comparison
 */
export interface VisualTestResult {
  testName: string;
  passed: boolean;
  pixelDifference?: number;
  message: string;
  timestamp: string;
  platform?: string;
  viewportSize?: { width: number; height: number };
}

/**
 * Default visual testing configuration with industry-standard thresholds
 * These values balance between strictness and practical usability
 */
export const DEFAULT_VISUAL_CONFIG: VisualTestConfig = {
  // 2% threshold is industry standard for visual regression
  // Allows for minor anti-aliasing and rendering differences across browsers
  pixelDiffThreshold: 0.02,
  
  // Layout shifts should be minimal (CLS score < 0.1 is good)
  maxLayoutShiftThreshold: 0.1,
  
  // Standard timeout for visual operations
  timeoutMs: 10000,
  
  // Don't update baselines automatically in CI
  updateBaselines: false,
  
  // Default baselines directory
  baselinesDir: path.join(process.cwd(), 'visual-baselines'),
  
  // Capture metadata for better debugging
  captureMetadata: true,
};

/**
 * Visual Testing Helper Class
 * Provides methods for visual regression testing with Playwright
 */
export class VisualTestingHelper {
  private config: VisualTestConfig;
  private results: VisualTestResult[] = [];

  constructor(config: Partial<VisualTestConfig> = {}) {
    this.config = { ...DEFAULT_VISUAL_CONFIG, ...config };
    this.ensureBaselinesDirectory();
  }

  /**
   * Ensure baselines directory exists
   * Creates it if it doesn't exist
   */
  private ensureBaselinesDirectory(): void {
    if (!fs.existsSync(this.config.baselinesDir)) {
      fs.mkdirSync(this.config.baselinesDir, { recursive: true });
    }
  }

  /**
   * Take a full page screenshot with visual regression comparison
   * 
   * @param page - The Playwright page object
   * @param testName - Unique name for this visual test
   * @param options - Additional screenshot options
   * 
   * Example:
   * await visualHelper.fullPageScreenshot(page, 'login-page-desktop', {
   *   fullPage: true,
   *   animations: 'disabled'
   * });
   */
  async fullPageScreenshot(
    page: Page,
    testName: string,
    options: {
      fullPage?: boolean;
      maskSelectors?: string[];
      animations?: 'allow' | 'disabled';
      maxDiffPixels?: number;
      maxDiffPixelRatio?: number;
    } = {}
  ): Promise<boolean> {
    try {
      // Wait for page to be stable before taking screenshot
      await this.waitForVisualStability(page);

      const screenshotOptions = {
        fullPage: options.fullPage ?? true,
        animations: options.animations ?? 'disabled',
        maxDiffPixels: options.maxDiffPixels,
        maxDiffPixelRatio: options.maxDiffPixelRatio ?? this.config.pixelDiffThreshold,
        mask: options.maskSelectors ? await this.getElementLocators(page, options.maskSelectors) : undefined,
      };

      // Remove undefined options
      Object.keys(screenshotOptions).forEach(
        key => screenshotOptions[key as keyof typeof screenshotOptions] === undefined && 
        delete screenshotOptions[key as keyof typeof screenshotOptions]
      );

      // Take screenshot and compare with baseline
      await expect(page).toHaveScreenshot(`${testName}.png`, screenshotOptions);

      this.recordResult({
        testName,
        passed: true,
        message: 'Visual regression test passed',
        platform: `${page.context().browser()?.browserType().name()}`,
        viewportSize: page.viewportSize() || undefined,
      });

      return true;
    } catch (error) {
      this.recordResult({
        testName,
        passed: false,
        message: `Visual regression test failed: ${error instanceof Error ? error.message : String(error)}`,
        platform: `${page.context().browser()?.browserType().name()}`,
        viewportSize: page.viewportSize() || undefined,
      });
      throw error;
    }
  }

  /**
   * Take a screenshot of a specific element
   * Useful for component-level visual testing
   * 
   * @param page - The Playwright page object
   * @param selector - CSS selector of the element
   * @param testName - Unique name for this visual test
   * @param options - Additional screenshot options
   * 
   * Example:
   * await visualHelper.elementScreenshot(page, '.login-form', 'login-form-component');
   */
  async elementScreenshot(
    page: Page,
    selector: string,
    testName: string,
    options: {
      maskSelectors?: string[];
      animations?: 'allow' | 'disabled';
      maxDiffPixels?: number;
      maxDiffPixelRatio?: number;
    } = {}
  ): Promise<boolean> {
    try {
      const element = page.locator(selector);

      // Verify element exists
      if (!(await element.isVisible())) {
        throw new Error(`Element with selector "${selector}" is not visible`);
      }

      await this.waitForVisualStability(page);

      const screenshotOptions = {
        animations: options.animations ?? 'disabled',
        maxDiffPixels: options.maxDiffPixels,
        maxDiffPixelRatio: options.maxDiffPixelRatio ?? this.config.pixelDiffThreshold,
        mask: options.maskSelectors ? await this.getElementLocators(page, options.maskSelectors) : undefined,
      };

      Object.keys(screenshotOptions).forEach(
        key => screenshotOptions[key as keyof typeof screenshotOptions] === undefined && 
        delete screenshotOptions[key as keyof typeof screenshotOptions]
      );

      await expect(element).toHaveScreenshot(`${testName}.png`, screenshotOptions);

      this.recordResult({
        testName,
        passed: true,
        message: 'Element visual test passed',
      });

      return true;
    } catch (error) {
      this.recordResult({
        testName,
        passed: false,
        message: `Element visual test failed: ${error instanceof Error ? error.message : String(error)}`,
      });
      throw error;
    }
  }

  /**
   * Wait for visual stability
   * Ensures animations complete and content settles before capturing
   * 
   * Checks for:
   * - No animations in progress
   * - No pending network requests
   * - DOM has stabilized
   */
  async waitForVisualStability(page: Page, timeoutMs?: number): Promise<void> {
    const timeout = timeoutMs ?? this.config.timeoutMs;

    // Wait for animations to complete
    await page.waitForLoadState('networkidle', { timeout });

    // Wait for any pending animations
    await page.evaluate(() => {
      return new Promise<void>(resolve => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            resolve();
          });
        });
      });
    });

    // Give DOM a moment to settle
    await page.waitForTimeout(300);
  }

  /**
   * Compare two screenshots and get pixel difference percentage
   * 
   * @param baselinePath - Path to baseline image
   * @param currentPath - Path to current screenshot
   * @returns Percentage of pixels that differ (0-1)
   * 
   * Note: This is a helper method. Playwright's built-in comparison is recommended.
   */
  async compareScreenshots(baselinePath: string, currentPath: string): Promise<number> {
    if (!fs.existsSync(baselinePath) || !fs.existsSync(currentPath)) {
      throw new Error('One or both screenshot files do not exist');
    }

    // For actual pixel-level comparison, you would typically use:
    // - pixelmatch npm package
    // - or Playwright's built-in comparison
    // This is a simplified placeholder

    return 0; // 0% difference (perfect match)
  }

  /**
   * Mask dynamic elements in screenshots
   * Useful for hiding timestamps, user avatars, or other dynamic content
   * 
   * @param page - The Playwright page object
   * @param selectors - Array of CSS selectors to mask
   * @returns Array of locators for masking
   * 
   * Example:
   * await visualHelper.getElementLocators(page, ['.timestamp', '.user-avatar']);
   */
  private async getElementLocators(page: Page, selectors: string[]) {
    const locators = [];
    for (const selector of selectors) {
      const locator = page.locator(selector);
      if (await locator.count() > 0) {
        locators.push(locator);
      }
    }
    return locators.length > 0 ? locators : undefined;
  }

  /**
   * Take screenshots across multiple viewports
   * Useful for responsive design testing
   * 
   * @param page - The Playwright page object
   * @param testName - Base name for the test
   * @param viewports - Array of viewport sizes to test
   * 
   * Example:
   * await visualHelper.multiViewportScreenshot(page, 'homepage', [
   *   { name: 'mobile', width: 375, height: 667 },
   *   { name: 'tablet', width: 768, height: 1024 },
   *   { name: 'desktop', width: 1920, height: 1080 }
   * ]);
   */
  async multiViewportScreenshot(
    page: Page,
    testName: string,
    viewports: Array<{ name: string; width: number; height: number }>
  ): Promise<boolean> {
    let allPassed = true;

    for (const viewport of viewports) {
      try {
        // Set viewport size
        await page.setViewportSize(viewport);
        
        // Wait for layout to adjust
        await page.waitForTimeout(500);
        
        // Take screenshot with viewport-specific name
        await this.fullPageScreenshot(page, `${testName}-${viewport.name}`);
      } catch (error) {
        allPassed = false;
        console.error(`Failed for viewport ${viewport.name}:`, error);
      }
    }

    return allPassed;
  }

  /**
   * Generate a visual testing report
   * Summarizes all visual test results
   * 
   * @returns Formatted report string with statistics
   */
  generateReport(): string {
    const passed = this.results.filter(r => r.passed).length;
    const failed = this.results.filter(r => !r.passed).length;
    const total = this.results.length;

    let report = `
╔════════════════════════════════════════╗
║     Visual Testing Report Summary      ║
╚════════════════════════════════════════╝

Total Tests: ${total}
✓ Passed: ${passed}
✗ Failed: ${failed}
Success Rate: ${total > 0 ? ((passed / total) * 100).toFixed(2) : 0}%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Test Results:
${this.results
  .map(
    result => `
${result.passed ? '✓' : '✗'} ${result.testName}
  Status: ${result.passed ? 'PASSED' : 'FAILED'}
  Message: ${result.message}
  Time: ${result.timestamp}
  ${result.viewportSize ? `Viewport: ${result.viewportSize.width}x${result.viewportSize.height}` : ''}
  ${result.pixelDifference !== undefined ? `Pixel Diff: ${(result.pixelDifference * 100).toFixed(2)}%` : ''}
    `
  )
  .join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `;

    return report;
  }

  /**
   * Record a visual test result
   * @param result - The test result to record
   */
  private recordResult(result: Omit<VisualTestResult, 'timestamp'>): void {
    this.results.push({
      ...result,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Get all recorded results
   * @returns Array of visual test results
   */
  getResults(): VisualTestResult[] {
    return [...this.results];
  }

  /**
   * Reset results history
   */
  clearResults(): void {
    this.results = [];
  }

  /**
   * Export results to JSON file
   * @param filepath - Path where to save the results
   */
  exportResultsToJSON(filepath: string): void {
    const data = {
      summary: {
        total: this.results.length,
        passed: this.results.filter(r => r.passed).length,
        failed: this.results.filter(r => !r.passed).length,
        timestamp: new Date().toISOString(),
      },
      results: this.results,
    };

    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
  }

  /**
   * Get current configuration
   * @returns Current visual testing configuration
   */
  getConfig(): VisualTestConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   * @param updates - Partial configuration updates
   */
  updateConfig(updates: Partial<VisualTestConfig>): void {
    this.config = { ...this.config, ...updates };
    this.ensureBaselinesDirectory();
  }
}

// Export singleton instance for convenience
export const createVisualHelper = (config?: Partial<VisualTestConfig>): VisualTestingHelper => {
  return new VisualTestingHelper(config);
};
