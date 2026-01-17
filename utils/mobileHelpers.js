// @ts-check

/**
 * ============================================
 * MOBILE TESTING HELPERS (Day 8)
 * ============================================
 *
 * Utility functions for mobile testing with Playwright.
 * These helpers simulate real mobile interactions:
 * - Touch gestures (swipe, tap, long press)
 * - Orientation changes
 * - Mobile-specific waits
 * - Network throttling
 * - Viewport helpers
 *
 * USAGE:
 * ------
 * const { swipe, longPress, setOrientation } = require('../utils/mobileHelpers');
 *
 * // In test
 * await swipe(page, 'left');
 * await longPress(page, '[data-testid="item"]');
 * await setOrientation(page, 'landscape');
 */

/**
 * ============================================
 * TOUCH GESTURES
 * ============================================
 */

/**
 * Perform a swipe gesture
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {'left' | 'right' | 'up' | 'down'} direction - Swipe direction
 * @param {Object} options - Swipe options
 * @param {number} [options.distance=200] - Distance to swipe in pixels
 * @param {number} [options.duration=300] - Duration of swipe in ms
 * @param {number} [options.startX] - Starting X position (default: center)
 * @param {number} [options.startY] - Starting Y position (default: center)
 */
async function swipe(page, direction, options = {}) {
  const { distance = 200, duration = 300, startX, startY } = options;

  // Get viewport size
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error('Viewport not set. Cannot perform swipe.');
  }

  // Default start position is center of screen
  const centerX = startX ?? viewport.width / 2;
  const centerY = startY ?? viewport.height / 2;

  // Calculate end position based on direction
  let endX = centerX;
  let endY = centerY;

  switch (direction) {
    case 'left':
      endX = centerX - distance;
      break;
    case 'right':
      endX = centerX + distance;
      break;
    case 'up':
      endY = centerY - distance;
      break;
    case 'down':
      endY = centerY + distance;
      break;
  }

  // Perform the swipe using mouse events (works for touch emulation)
  await page.mouse.move(centerX, centerY);
  await page.mouse.down();

  // Move in steps for smoother swipe
  const steps = Math.ceil(duration / 16); // ~60fps
  for (let i = 1; i <= steps; i++) {
    const progress = i / steps;
    const x = centerX + (endX - centerX) * progress;
    const y = centerY + (endY - centerY) * progress;
    await page.mouse.move(x, y);
    await page.waitForTimeout(16);
  }

  await page.mouse.up();
}

/**
 * Perform a swipe on a specific element
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - Element selector
 * @param {'left' | 'right' | 'up' | 'down'} direction - Swipe direction
 * @param {Object} options - Swipe options
 */
async function swipeElement(page, selector, direction, options = {}) {
  const element = page.locator(selector);
  const box = await element.boundingBox();

  if (!box) {
    throw new Error(`Element not found: ${selector}`);
  }

  // Start from center of element
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;

  await swipe(page, direction, { ...options, startX, startY });
}

/**
 * Perform a long press (tap and hold)
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - Element selector
 * @param {number} duration - Hold duration in ms (default: 500)
 */
async function longPress(page, selector, duration = 500) {
  const element = page.locator(selector);
  const box = await element.boundingBox();

  if (!box) {
    throw new Error(`Element not found: ${selector}`);
  }

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(duration);
  await page.mouse.up();
}

/**
 * Perform a double tap
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - Element selector
 */
async function doubleTap(page, selector) {
  const element = page.locator(selector);
  await element.dblclick();
}

/**
 * Perform a pinch zoom gesture (in/out)
 * Note: This is a simplified simulation
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {'in' | 'out'} direction - Zoom direction
 * @param {Object} options - Options
 */
async function pinchZoom(page, direction, options = {}) {
  const { centerX, centerY, scale = 0.5 } = options;

  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error('Viewport not set.');
  }

  const x = centerX ?? viewport.width / 2;
  const y = centerY ?? viewport.height / 2;

  // Simulate pinch with keyboard shortcut (Ctrl + scroll)
  await page.mouse.move(x, y);

  if (direction === 'in') {
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -100 * scale);
    await page.keyboard.up('Control');
  } else {
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, 100 * scale);
    await page.keyboard.up('Control');
  }
}

/**
 * ============================================
 * ORIENTATION HELPERS
 * ============================================
 */

/**
 * Change device orientation
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {'portrait' | 'landscape'} orientation - Target orientation
 */
async function setOrientation(page, orientation) {
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error('Viewport not set.');
  }

  const isCurrentlyPortrait = viewport.height > viewport.width;
  const wantPortrait = orientation === 'portrait';

  if (isCurrentlyPortrait !== wantPortrait) {
    // Swap width and height
    await page.setViewportSize({
      width: viewport.height,
      height: viewport.width,
    });
  }
}

/**
 * Get current orientation
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {'portrait' | 'landscape'}
 */
function getOrientation(page) {
  const viewport = page.viewportSize();
  if (!viewport) {
    return 'portrait';
  }
  return viewport.height > viewport.width ? 'portrait' : 'landscape';
}

/**
 * ============================================
 * VIEWPORT HELPERS
 * ============================================
 */

/**
 * Check if current viewport is mobile-sized
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {boolean}
 */
function isMobileViewport(page) {
  const viewport = page.viewportSize();
  if (!viewport) return false;
  return viewport.width < 768;
}

/**
 * Check if current viewport is tablet-sized
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {boolean}
 */
function isTabletViewport(page) {
  const viewport = page.viewportSize();
  if (!viewport) return false;
  return viewport.width >= 768 && viewport.width < 1024;
}

/**
 * Check if current viewport is desktop-sized
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {boolean}
 */
function isDesktopViewport(page) {
  const viewport = page.viewportSize();
  if (!viewport) return false;
  return viewport.width >= 1024;
}

/**
 * Set viewport to specific breakpoint
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {'mobileS' | 'mobileM' | 'mobileL' | 'tablet' | 'laptop' | 'desktop'} breakpoint
 */
async function setBreakpoint(page, breakpoint) {
  const breakpoints = {
    mobileS: { width: 320, height: 568 },
    mobileM: { width: 375, height: 667 },
    mobileL: { width: 425, height: 812 },
    tablet: { width: 768, height: 1024 },
    laptop: { width: 1024, height: 768 },
    desktop: { width: 1920, height: 1080 },
  };

  const size = breakpoints[breakpoint];
  if (!size) {
    throw new Error(`Unknown breakpoint: ${breakpoint}`);
  }

  await page.setViewportSize(size);
}

/**
 * ============================================
 * NETWORK HELPERS
 * ============================================
 */

/**
 * Throttle network to simulate slow connections
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {'slow3G' | 'fast3G' | '4G' | 'offline'} preset - Network preset
 */
async function setNetworkCondition(page, preset) {
  const conditions = {
    offline: { offline: true },
    slow3G: {
      downloadThroughput: (500 * 1024) / 8, // 500 Kbps
      uploadThroughput: (250 * 1024) / 8,
      latency: 300,
    },
    fast3G: {
      downloadThroughput: (1.5 * 1024 * 1024) / 8, // 1.5 Mbps
      uploadThroughput: (750 * 1024) / 8,
      latency: 100,
    },
    '4G': {
      downloadThroughput: (4 * 1024 * 1024) / 8, // 4 Mbps
      uploadThroughput: (3 * 1024 * 1024) / 8,
      latency: 20,
    },
  };

  const condition = conditions[preset];
  if (!condition) {
    throw new Error(`Unknown network preset: ${preset}`);
  }

  // Get CDP session for network emulation
  const context = page.context();
  const cdp = await context.newCDPSession(page);

  if (condition.offline) {
    await cdp.send('Network.emulateNetworkConditions', {
      offline: true,
      downloadThroughput: 0,
      uploadThroughput: 0,
      latency: 0,
    });
  } else {
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: condition.downloadThroughput,
      uploadThroughput: condition.uploadThroughput,
      latency: condition.latency,
    });
  }
}

/**
 * ============================================
 * MOBILE-SPECIFIC WAITS
 * ============================================
 */

/**
 * Wait for mobile keyboard to appear
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {number} timeout - Timeout in ms
 */
async function waitForKeyboard(page, timeout = 1000) {
  // On mobile, focusing an input triggers the keyboard
  // We wait for viewport resize as indicator
  await page.waitForTimeout(timeout);
}

/**
 * Hide mobile keyboard by clicking outside
 * @param {import('@playwright/test').Page} page - Playwright page
 */
async function hideKeyboard(page) {
  // Click on body to blur any focused input
  await page.click('body', { position: { x: 10, y: 10 } });
  await page.waitForTimeout(300);
}

/**
 * Wait for element to be in viewport (scrolled into view)
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - Element selector
 */
async function waitForElementInViewport(page, selector) {
  const element = page.locator(selector);
  await element.scrollIntoViewIfNeeded();
  await element.waitFor({ state: 'visible' });
}

/**
 * ============================================
 * SCROLL HELPERS
 * ============================================
 */

/**
 * Scroll to bottom of page
 * @param {import('@playwright/test').Page} page - Playwright page
 */
async function scrollToBottom(page) {
  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForTimeout(300);
}

/**
 * Scroll to top of page
 * @param {import('@playwright/test').Page} page - Playwright page
 */
async function scrollToTop(page) {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(300);
}

/**
 * Pull to refresh simulation
 * @param {import('@playwright/test').Page} page - Playwright page
 */
async function pullToRefresh(page) {
  const viewport = page.viewportSize();
  if (!viewport) return;

  // Swipe down from top
  await swipe(page, 'down', {
    startY: 100,
    distance: 300,
    duration: 500,
  });

  // Wait for refresh to complete
  await page.waitForTimeout(1000);
}

/**
 * ============================================
 * FORM HELPERS (Mobile-specific)
 * ============================================
 */

/**
 * Fill input with mobile keyboard simulation
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - Input selector
 * @param {string} text - Text to type
 * @param {Object} options - Options
 */
async function mobileType(page, selector, text, options = {}) {
  const { delay = 50, clear = false } = options;

  const element = page.locator(selector);
  await element.tap(); // Use tap instead of click
  await waitForKeyboard(page, 300);

  if (clear) {
    await element.fill('');
  }

  await element.type(text, { delay });
}

/**
 * Tap on numeric keypad button
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} digit - Digit to tap (0-9)
 */
async function tapKeypadDigit(page, digit) {
  const button = page.locator(`[data-testid="key-${digit}"]`);
  await button.tap();
}

/**
 * Enter PIN using keypad
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} pin - PIN to enter
 */
async function enterPin(page, pin) {
  for (const digit of pin) {
    await tapKeypadDigit(page, digit);
    await page.waitForTimeout(100); // Small delay between taps
  }
}

/**
 * ============================================
 * SCREENSHOT HELPERS
 * ============================================
 */

/**
 * Take a full page screenshot on mobile
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} name - Screenshot name
 */
async function mobileScreenshot(page, name) {
  await page.screenshot({
    path: `test-results/mobile-${name}-${Date.now()}.png`,
    fullPage: true,
  });
}

/**
 * ============================================
 * EXPORTS
 * ============================================
 */

module.exports = {
  // Touch gestures
  swipe,
  swipeElement,
  longPress,
  doubleTap,
  pinchZoom,

  // Orientation
  setOrientation,
  getOrientation,

  // Viewport
  isMobileViewport,
  isTabletViewport,
  isDesktopViewport,
  setBreakpoint,

  // Network
  setNetworkCondition,

  // Mobile waits
  waitForKeyboard,
  hideKeyboard,
  waitForElementInViewport,

  // Scroll
  scrollToBottom,
  scrollToTop,
  pullToRefresh,

  // Form helpers
  mobileType,
  tapKeypadDigit,
  enterPin,

  // Screenshots
  mobileScreenshot,
};
