/**
 * Visual Testing Page Objects
 * 
 * Page Objects for visual testing demonstrations
 * Extends basic page object with visual testing specific interactions
 */

import { Page, Locator } from '@playwright/test';
import { VisualTestingHelper } from '../utils/visual-testing-helper';

/**
 * Base Visual Testing Page
 * Provides common visual testing functionality
 */
export class VisualTestingPage {
  readonly page: Page;
  readonly visualHelper: VisualTestingHelper;
  readonly dynamicElementSelectors: string[] = [];

  constructor(page: Page, visualHelper: VisualTestingHelper) {
    this.page = page;
    this.visualHelper = visualHelper;
  }

  /**
   * Take full page screenshot for this page
   * @param testName - Name of the visual test
   */
  async takeFullPageScreenshot(testName: string): Promise<boolean> {
    return this.visualHelper.fullPageScreenshot(
      this.page,
      testName,
      {
        fullPage: true,
        maskSelectors: this.dynamicElementSelectors,
        animations: 'disabled',
      }
    );
  }

  /**
   * Wait for page to be visually ready
   */
  async waitForVisualStability(): Promise<void> {
    await this.visualHelper.waitForVisualStability(this.page);
  }

  /**
   * Take element screenshot
   * @param selector - Element selector
   * @param testName - Name of the visual test
   */
  async takeElementScreenshot(selector: string, testName: string): Promise<boolean> {
    return this.visualHelper.elementScreenshot(this.page, selector, testName, {
      maskSelectors: this.dynamicElementSelectors,
      animations: 'disabled',
    });
  }
}

/**
 * Demo App Home Page
 * Visual testing page object for the home page
 */
export class DemoAppHomePage extends VisualTestingPage {
  // Header elements
  readonly header: Locator = this.page.locator('header');
  readonly logo: Locator = this.page.locator('[data-testid="logo"]');
  readonly navbar: Locator = this.page.locator('nav');
  
  // Hero section
  readonly heroSection: Locator = this.page.locator('[data-testid="hero-section"]');
  readonly heroTitle: Locator = this.page.locator('[data-testid="hero-title"]');
  readonly heroSubtitle: Locator = this.page.locator('[data-testid="hero-subtitle"]');
  readonly ctaButton: Locator = this.page.locator('[data-testid="cta-button"]');

  // Features section
  readonly featuresSection: Locator = this.page.locator('[data-testid="features-section"]');
  readonly featureCards: Locator = this.page.locator('[data-testid="feature-card"]');

  // Footer
  readonly footer: Locator = this.page.locator('footer');

  constructor(page: Page, visualHelper: VisualTestingHelper) {
    super(page, visualHelper);
    // Selectors for dynamic content that should be masked
    this.dynamicElementSelectors = ['.timestamp', '.user-avatar', '[data-dynamic="true"]'];
  }

  /**
   * Navigate to home page
   */
  async goto(baseURL?: string): Promise<void> {
    const url = baseURL ? `${baseURL}/` : '/';
    await this.page.goto(url);
    await this.waitForVisualStability();
  }

  /**
   * Take visual test of the entire homepage
   */
  async takeHomepageVisualTest(testName: string = 'homepage-full'): Promise<boolean> {
    await this.waitForVisualStability();
    return this.takeFullPageScreenshot(testName);
  }

  /**
   * Take visual test of hero section
   */
  async takeHeroSectionScreenshot(testName: string = 'hero-section'): Promise<boolean> {
    // Scroll to ensure hero is visible
    await this.heroSection.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(300);
    return this.takeElementScreenshot('[data-testid="hero-section"]', testName);
  }

  /**
   * Take visual test of features section
   */
  async takeFeaturesScreenshot(testName: string = 'features-section'): Promise<boolean> {
    await this.featuresSection.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(300);
    return this.takeElementScreenshot('[data-testid="features-section"]', testName);
  }

  /**
   * Take visual test of navbar
   */
  async takeNavbarScreenshot(testName: string = 'navbar'): Promise<boolean> {
    return this.takeElementScreenshot('nav', testName);
  }

  /**
   * Take visual test of footer
   */
  async takeFooterScreenshot(testName: string = 'footer'): Promise<boolean> {
    await this.footer.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(300);
    return this.takeElementScreenshot('footer', testName);
  }

  /**
   * Hover over CTA button and take screenshot
   * Useful for testing interactive states
   */
  async takeCtaHoverState(testName: string = 'cta-button-hover'): Promise<boolean> {
    await this.ctaButton.hover();
    await this.page.waitForTimeout(300);
    return this.takeElementScreenshot('[data-testid="cta-button"]', testName);
  }

  /**
   * Check if header is visible
   */
  async isHeaderVisible(): Promise<boolean> {
    return this.header.isVisible();
  }

  /**
   * Get feature cards count
   */
  async getFeatureCardsCount(): Promise<number> {
    return this.featureCards.count();
  }
}

/**
 * Demo App Login Page
 * Visual testing page object for the login page
 */
export class DemoAppLoginPage extends VisualTestingPage {
  readonly loginForm: Locator = this.page.locator('[data-testid="login-form"]');
  readonly emailInput: Locator = this.page.locator('[data-testid="email-input"]');
  readonly passwordInput: Locator = this.page.locator('[data-testid="password-input"]');
  readonly loginButton: Locator = this.page.locator('[data-testid="login-button"]');
  readonly errorMessage: Locator = this.page.locator('[data-testid="error-message"]');
  readonly rememberMeCheckbox: Locator = this.page.locator('[data-testid="remember-me"]');
  readonly forgotPasswordLink: Locator = this.page.locator('[data-testid="forgot-password"]');

  constructor(page: Page, visualHelper: VisualTestingHelper) {
    super(page, visualHelper);
    this.dynamicElementSelectors = ['.timestamp', '.session-id'];
  }

  /**
   * Navigate to login page
   */
  async goto(baseURL?: string): Promise<void> {
    const url = baseURL ? `${baseURL}/login.html` : '/login.html';
    await this.page.goto(url);
    await this.waitForVisualStability();
  }

  /**
   * Take visual test of login form
   */
  async takeLoginFormScreenshot(testName: string = 'login-form'): Promise<boolean> {
    return this.takeElementScreenshot('[data-testid="login-form"]', testName);
  }

  /**
   * Fill in login form
   */
  async fillLoginForm(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.page.waitForTimeout(300);
  }

  /**
   * Take screenshot with filled form
   */
  async takeFilledFormScreenshot(email: string, password: string, testName: string = 'login-form-filled'): Promise<boolean> {
    await this.fillLoginForm(email, password);
    return this.takeLoginFormScreenshot(testName);
  }

  /**
   * Take screenshot with form error state
   */
  async takeErrorStateScreenshot(email: string, password: string, testName: string = 'login-form-error'): Promise<boolean> {
    await this.fillLoginForm(email, password);
    await this.loginButton.click();
    await this.page.waitForSelector('[data-testid="error-message"]', { timeout: 5000 }).catch(() => {});
    return this.takeLoginFormScreenshot(testName);
  }

  /**
   * Take screenshot of login button hover state
   */
  async takeLoginButtonHoverState(testName: string = 'login-button-hover'): Promise<boolean> {
    await this.loginButton.hover();
    await this.page.waitForTimeout(300);
    return this.takeElementScreenshot('[data-testid="login-button"]', testName);
  }

  /**
   * Check if login form is visible
   */
  async isLoginFormVisible(): Promise<boolean> {
    return this.loginForm.isVisible();
  }
}

/**
 * Demo App Dashboard Page
 * Visual testing page object for the dashboard
 */
export class DemoAppDashboardPage extends VisualTestingPage {
  readonly navbar: Locator = this.page.locator('.navbar');
  readonly userInfo: Locator = this.page.locator('.user-info');
  readonly container: Locator = this.page.locator('.container');
  readonly welcomeCard: Locator = this.page.locator('.welcome-card');
  readonly cards: Locator = this.page.locator('.stat-card');
  readonly statsGrid: Locator = this.page.locator('.stats-grid');
  readonly logoutButton: Locator = this.page.locator('.logout-btn');
  readonly authenticatedContent: Locator = this.page.locator('#authenticated-content');

  constructor(page: Page, visualHelper: VisualTestingHelper) {
    super(page, visualHelper);
    // Mask dynamic elements like user names, timestamps, real-time data
    this.dynamicElementSelectors = [
      '.user-name',
      '.timestamp',
      '[data-dynamic="true"]',
      '.chart-data',
    ];
  }

  /**
   * Navigate to dashboard page
   */
  async goto(baseURL?: string): Promise<void> {
    const url = baseURL ? `${baseURL}/dashboard.html` : '/dashboard.html';
    await this.page.goto(url);
    await this.waitForVisualStability();
  }

  /**
   * Take full dashboard screenshot
   */
  async takeDashboardScreenshot(testName: string = 'dashboard-full'): Promise<boolean> {
    return this.takeFullPageScreenshot(testName);
  }

  /**
   * Take screenshot of dashboard header
   */
  async takeDashboardHeaderScreenshot(testName: string = 'dashboard-header'): Promise<boolean> {
    return this.takeElementScreenshot('.navbar', testName);
  }

  /**
   * Take screenshot of sidebar
   */
  async takeSidebarScreenshot(testName: string = 'dashboard-sidebar'): Promise<boolean> {
    return this.takeElementScreenshot('.stats-grid', testName);
  }

  /**
   * Take screenshot of main content area
   */
  async takeMainContentScreenshot(testName: string = 'dashboard-main-content'): Promise<boolean> {
    return this.takeElementScreenshot('.container', testName);
  }

  /**
   * Get count of dashboard cards
   */
  async getDashboardCardsCount(): Promise<number> {
    return this.cards.count();
  }

  /**
   * Get count of charts
   */
  async getChartsCount(): Promise<number> {
    return this.charts.count();
  }

  /**
   * Check if dashboard is fully loaded
   */
  async isDashboardLoaded(): Promise<boolean> {
    try {
      await this.page.waitForSelector('#authenticated-content:not(.hidden)', { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Demo App Payment Page
 * Visual testing page object for the payment page
 */
export class DemoAppPaymentPage extends VisualTestingPage {
  readonly paymentForm: Locator = this.page.locator('[data-testid="payment-form"]');
  readonly amountInput: Locator = this.page.locator('[data-testid="amount-input"]');
  readonly cardNumber: Locator = this.page.locator('[data-testid="card-number"]');
  readonly expiryDate: Locator = this.page.locator('[data-testid="expiry-date"]');
  readonly cvv: Locator = this.page.locator('[data-testid="cvv"]');
  readonly payButton: Locator = this.page.locator('[data-testid="pay-button"]');
  readonly priceBreakdown: Locator = this.page.locator('[data-testid="price-breakdown"]');

  constructor(page: Page, visualHelper: VisualTestingHelper) {
    super(page, visualHelper);
    // Mask sensitive data and dynamic elements
    this.dynamicElementSelectors = [
      '[data-testid="transaction-id"]',
      '.timestamp',
    ];
  }

  /**
   * Navigate to payment page
   */
  async goto(baseURL?: string): Promise<void> {
    const url = baseURL ? `${baseURL}/payment.html` : '/payment.html';
    await this.page.goto(url);
    await this.waitForVisualStability();
  }

  /**
   * Take payment form screenshot
   */
  async takePaymentFormScreenshot(testName: string = 'payment-form'): Promise<boolean> {
    return this.takeElementScreenshot('[data-testid="payment-form"]', testName);
  }

  /**
   * Take price breakdown screenshot
   */
  async takePriceBreakdownScreenshot(testName: string = 'price-breakdown'): Promise<boolean> {
    return this.takeElementScreenshot('[data-testid="price-breakdown"]', testName);
  }

  /**
   * Fill payment form
   */
  async fillPaymentForm(amount: string, cardNumber: string, expiry: string, cvvCode: string): Promise<void> {
    await this.amountInput.fill(amount);
    await this.cardNumber.fill(cardNumber);
    await this.expiryDate.fill(expiry);
    await this.cvv.fill(cvvCode);
    await this.page.waitForTimeout(300);
  }

  /**
   * Take screenshot of filled payment form
   */
  async takeFilledPaymentFormScreenshot(
    amount: string,
    cardNumber: string,
    expiry: string,
    cvv: string,
    testName: string = 'payment-form-filled'
  ): Promise<boolean> {
    await this.fillPaymentForm(amount, cardNumber, expiry, cvv);
    return this.takePaymentFormScreenshot(testName);
  }

  /**
   * Check if payment form is visible
   */
  async isPaymentFormVisible(): Promise<boolean> {
    return this.paymentForm.isVisible();
  }
}
