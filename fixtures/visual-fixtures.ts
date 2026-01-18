/**
 * Visual Testing Fixtures
 * 
 * Playwright fixtures for visual testing
 * Provides reusable fixtures for visual test setup
 */

import { test as base, expect } from '@playwright/test';
import { VisualTestingHelper, VisualTestConfig } from '../utils/visual-testing-helper';
import {
  DemoAppHomePage,
  DemoAppLoginPage,
  DemoAppDashboardPage,
  DemoAppPaymentPage,
} from '../pages/VisualTestingPages';
import { VISUAL_TEST_THRESHOLDS } from '../config/visual-testing.config';

/**
 * Visual Testing Fixture Type
 */
type VisualTestFixtures = {
  /**
   * Visual testing helper instance
   * Pre-configured with standard threshold
   * 
   * Usage:
   * test('visual test', async ({ visualHelper, page }) => {
   *   await visualHelper.fullPageScreenshot(page, 'test-name');
   * });
   */
  visualHelper: VisualTestingHelper;

  /**
   * Visual helper with strict threshold for design system
   * 
   * Usage:
   * test('design system visual test', async ({ visualHelperStrict, page }) => {
   *   await visualHelperStrict.fullPageScreenshot(page, 'button');
   * });
   */
  visualHelperStrict: VisualTestingHelper;

  /**
   * Visual helper for responsive design testing
   * Uses moderate threshold for layout variations
   * 
   * Usage:
   * test('responsive test', async ({ visualHelperResponsive, page }) => {
   *   await visualHelperResponsive.fullPageScreenshot(page, 'responsive-layout');
   * });
   */
  visualHelperResponsive: VisualTestingHelper;

  /**
   * Visual helper for dynamic content pages
   * Uses lenient threshold to accommodate real-time data
   * 
   * Usage:
   * test('dashboard test', async ({ visualHelperDynamic, page }) => {
   *   await visualHelperDynamic.fullPageScreenshot(page, 'dashboard');
   * });
   */
  visualHelperDynamic: VisualTestingHelper;

  /**
   * Home page page object with visual testing capabilities
   * 
   * Usage:
   * test('homepage visual test', async ({ homePage }) => {
   *   await homePage.takeHomepageVisualTest('homepage-full');
   * });
   */
  homePage: DemoAppHomePage;

  /**
   * Login page page object with visual testing capabilities
   * 
   * Usage:
   * test('login form visual test', async ({ loginPage }) => {
   *   await loginPage.takeLoginFormScreenshot('login-form');
   * });
   */
  loginPage: DemoAppLoginPage;

  /**
   * Dashboard page page object with visual testing capabilities
   * 
   * Usage:
   * test('dashboard visual test', async ({ dashboardPage }) => {
   *   await dashboardPage.takeDashboardScreenshot('dashboard-full');
   * });
   */
  dashboardPage: DemoAppDashboardPage;

  /**
   * Payment page page object with visual testing capabilities
   * 
   * Usage:
   * test('payment page visual test', async ({ paymentPage }) => {
   *   await paymentPage.takePaymentFormScreenshot('payment-form');
   * });
   */
  paymentPage: DemoAppPaymentPage;
};

/**
 * Extended test with visual testing fixtures
 */
export const test = base.extend<VisualTestFixtures>({
  /**
   * Standard visual helper (2% threshold)
   * Default helper with industry-standard threshold
   */
  visualHelper: async ({}, use) => {
    const helper = new VisualTestingHelper({
      pixelDiffThreshold: VISUAL_TEST_THRESHOLDS.standardUI.pixelDiffThreshold,
    });

    await use(helper);

    // Cleanup: Print report after test
    const report = helper.generateReport();
    if (report) {
      console.log(report);
    }
  },

  /**
   * Strict visual helper (0.8% threshold)
   * For design system components and critical UI elements
   */
  visualHelperStrict: async ({}, use) => {
    const helper = new VisualTestingHelper({
      pixelDiffThreshold: VISUAL_TEST_THRESHOLDS.designSystem.pixelDiffThreshold,
    });

    await use(helper);
  },

  /**
   * Responsive visual helper (5% threshold)
   * For responsive design testing across viewports
   */
  visualHelperResponsive: async ({}, use) => {
    const helper = new VisualTestingHelper({
      pixelDiffThreshold: VISUAL_TEST_THRESHOLDS.responsive.pixelDiffThreshold,
    });

    await use(helper);
  },

  /**
   * Dynamic content visual helper (10% threshold)
   * For pages with real-time data and dynamic content
   */
  visualHelperDynamic: async ({}, use) => {
    const helper = new VisualTestingHelper({
      pixelDiffThreshold: VISUAL_TEST_THRESHOLDS.dynamicContent.pixelDiffThreshold,
    });

    await use(helper);
  },

  /**
   * Home page page object
   */
  homePage: async ({ page, visualHelper }, use) => {
    const homePage = new DemoAppHomePage(page, visualHelper);
    await use(homePage);
  },

  /**
   * Login page page object
   */
  loginPage: async ({ page, visualHelper }, use) => {
    const loginPage = new DemoAppLoginPage(page, visualHelper);
    await use(loginPage);
  },

  /**
   * Dashboard page page object
   */
  dashboardPage: async ({ page, visualHelper }, use) => {
    const dashboardPage = new DemoAppDashboardPage(page, visualHelper);
    await use(dashboardPage);
  },

  /**
   * Payment page page object
   */
  paymentPage: async ({ page, visualHelper }, use) => {
    const paymentPage = new DemoAppPaymentPage(page, visualHelper);
    await use(paymentPage);
  },
});

export { expect };
