// @ts-check

/**
 * ============================================
 * MOBILE DEVICE CONFIGURATIONS (Day 8)
 * ============================================
 *
 * WHY MOBILE TESTING MATTERS:
 * ---------------------------
 * - 60%+ Indian users are mobile-first
 * - If your app breaks on mobile, you lose majority of users
 * - Testing only on desktop = missing most of your audience
 *
 * PLAYWRIGHT DEVICE EMULATION:
 * ----------------------------
 * - 95% accurate vs real devices
 * - Real devices cost ₹5L+ for device farm
 * - Emulation costs ₹0 and runs anywhere
 *
 * WHAT WE EMULATE:
 * ----------------
 * - Viewport size (width x height)
 * - User agent string (browser identification)
 * - Device pixel ratio (for retina displays)
 * - Touch events (hasTouch: true)
 * - Mobile mode (isMobile: true)
 *
 * INDIAN CONTEXT:
 * ---------------
 * - Budget Android phones dominate (70%+ market)
 * - Common screen sizes: 360x640, 360x800, 375x667
 * - 3G/4G networks still common in tier 2/3 cities
 * - Hindi and regional language support needed
 */

// ============================================
// PREMIUM DEVICES (iPhone, Samsung flagship)
// ============================================

const iPhone12 = {
  name: 'iPhone 12',
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 14_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0.3 Mobile/15E148 Safari/604.1',
  defaultBrowserType: 'webkit',
};

const iPhone14Pro = {
  name: 'iPhone 14 Pro',
  viewport: { width: 393, height: 852 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
  defaultBrowserType: 'webkit',
};

const iPhoneSE = {
  name: 'iPhone SE',
  viewport: { width: 375, height: 667 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
  defaultBrowserType: 'webkit',
};

const samsungGalaxyS21 = {
  name: 'Samsung Galaxy S21',
  viewport: { width: 360, height: 800 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 11; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36',
  defaultBrowserType: 'chromium',
};

const samsungGalaxyS23 = {
  name: 'Samsung Galaxy S23',
  viewport: { width: 360, height: 780 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36',
  defaultBrowserType: 'chromium',
};

// ============================================
// INDIAN BUDGET DEVICES (Most Common in India)
// ============================================

/**
 * Redmi Note Series - MOST POPULAR in India
 * ~25% market share in budget segment
 * Price: ₹10,000 - ₹20,000
 */
const redmiNote12 = {
  name: 'Redmi Note 12',
  viewport: { width: 393, height: 873 },
  deviceScaleFactor: 2.75,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 13; 23021RAA2Y) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36',
  defaultBrowserType: 'chromium',
};

/**
 * Realme Narzo Series - Popular budget phone
 * Price: ₹8,000 - ₹15,000
 */
const realmeNarzo50 = {
  name: 'Realme Narzo 50',
  viewport: { width: 360, height: 800 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 12; RMX3286) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.0.0 Mobile Safari/537.36',
  defaultBrowserType: 'chromium',
};

/**
 * OnePlus Nord CE - Mid-range popular in India
 * Price: ₹20,000 - ₹25,000
 */
const onePlusNordCE = {
  name: 'OnePlus Nord CE',
  viewport: { width: 412, height: 915 },
  deviceScaleFactor: 2.625,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 12; CPH2409) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Mobile Safari/537.36',
  defaultBrowserType: 'chromium',
};

/**
 * Samsung Galaxy M Series - Budget Samsung
 * Popular in tier 2/3 cities
 * Price: ₹12,000 - ₹18,000
 */
const samsungGalaxyM32 = {
  name: 'Samsung Galaxy M32',
  viewport: { width: 412, height: 915 },
  deviceScaleFactor: 2.625,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 12; SM-M325F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.127 Mobile Safari/537.36',
  defaultBrowserType: 'chromium',
};

/**
 * Vivo Y Series - Very popular in India
 * Strong offline sales network
 * Price: ₹10,000 - ₹15,000
 */
const vivoY21 = {
  name: 'Vivo Y21',
  viewport: { width: 360, height: 800 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 11; V2111) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/99.0.4844.88 Mobile Safari/537.36',
  defaultBrowserType: 'chromium',
};

/**
 * Generic Budget Android - Represents older/entry-level phones
 * Common screen size: 360x640 (HD)
 * Still used by millions in rural India
 */
const budgetAndroid = {
  name: 'Budget Android (360x640)',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 10; Generic) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.210 Mobile Safari/537.36',
  defaultBrowserType: 'chromium',
};

// ============================================
// TABLETS
// ============================================

const iPadPro11 = {
  name: 'iPad Pro 11',
  viewport: { width: 834, height: 1194 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (iPad; CPU OS 14_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0.3 Mobile/15E148 Safari/604.1',
  defaultBrowserType: 'webkit',
};

const iPadMini = {
  name: 'iPad Mini',
  viewport: { width: 768, height: 1024 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
  defaultBrowserType: 'webkit',
};

const samsungTabS7 = {
  name: 'Samsung Tab S7',
  viewport: { width: 800, height: 1280 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 11; SM-T870) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Safari/537.36',
  defaultBrowserType: 'chromium',
};

// ============================================
// LANDSCAPE ORIENTATIONS
// ============================================

/**
 * Helper to create landscape version of a device
 */
function toLandscape(device) {
  return {
    ...device,
    name: `${device.name} Landscape`,
    viewport: {
      width: device.viewport.height,
      height: device.viewport.width,
    },
  };
}

const iPhone12Landscape = toLandscape(iPhone12);
const samsungGalaxyS21Landscape = toLandscape(samsungGalaxyS21);
const redmiNote12Landscape = toLandscape(redmiNote12);
const iPadPro11Landscape = toLandscape(iPadPro11);

// ============================================
// NETWORK CONDITIONS (for slow network testing)
// ============================================

/**
 * Network throttling configurations
 * Simulate real-world network conditions in India
 */
const networkConditions = {
  // Fast 4G (Metro cities)
  fast4G: {
    name: 'Fast 4G',
    downloadThroughput: (4 * 1024 * 1024) / 8, // 4 Mbps
    uploadThroughput: (3 * 1024 * 1024) / 8, // 3 Mbps
    latency: 20, // 20ms
  },

  // Regular 4G (Most areas)
  regular4G: {
    name: 'Regular 4G',
    downloadThroughput: (1.5 * 1024 * 1024) / 8, // 1.5 Mbps
    uploadThroughput: (750 * 1024) / 8, // 750 Kbps
    latency: 100, // 100ms
  },

  // Slow 3G (Tier 2/3 cities, rural)
  slow3G: {
    name: 'Slow 3G',
    downloadThroughput: (500 * 1024) / 8, // 500 Kbps
    uploadThroughput: (250 * 1024) / 8, // 250 Kbps
    latency: 300, // 300ms - high latency
  },

  // 2G (Rural areas, still exists!)
  edge2G: {
    name: '2G EDGE',
    downloadThroughput: (50 * 1024) / 8, // 50 Kbps
    uploadThroughput: (20 * 1024) / 8, // 20 Kbps
    latency: 500, // 500ms - very high latency
  },

  // Offline
  offline: {
    name: 'Offline',
    offline: true,
    downloadThroughput: 0,
    uploadThroughput: 0,
    latency: 0,
  },
};

// ============================================
// GEOLOCATION PRESETS (Indian cities)
// ============================================

const geoLocations = {
  mumbai: {
    latitude: 19.076,
    longitude: 72.8777,
    accuracy: 100,
  },
  delhi: {
    latitude: 28.6139,
    longitude: 77.209,
    accuracy: 100,
  },
  bangalore: {
    latitude: 12.9716,
    longitude: 77.5946,
    accuracy: 100,
  },
  chennai: {
    latitude: 13.0827,
    longitude: 80.2707,
    accuracy: 100,
  },
  kolkata: {
    latitude: 22.5726,
    longitude: 88.3639,
    accuracy: 100,
  },
  hyderabad: {
    latitude: 17.385,
    longitude: 78.4867,
    accuracy: 100,
  },
  pune: {
    latitude: 18.5204,
    longitude: 73.8567,
    accuracy: 100,
  },
  jaipur: {
    latitude: 26.9124,
    longitude: 75.7873,
    accuracy: 100,
  },
};

// ============================================
// DEVICE COLLECTIONS (for easy test setup)
// ============================================

/**
 * Essential devices for testing
 * Cover 80% of Indian users with these 4 devices
 */
const essentialDevices = {
  redmiNote12, // Budget Android (most common)
  iPhone12, // iOS (premium segment)
  samsungGalaxyM32, // Mid-range Android
  budgetAndroid, // Entry-level
};

/**
 * Full device matrix for comprehensive testing
 */
const allDevices = {
  // Premium
  iPhone12,
  iPhone14Pro,
  iPhoneSE,
  samsungGalaxyS21,
  samsungGalaxyS23,

  // Indian Budget (IMPORTANT!)
  redmiNote12,
  realmeNarzo50,
  onePlusNordCE,
  samsungGalaxyM32,
  vivoY21,
  budgetAndroid,

  // Tablets
  iPadPro11,
  iPadMini,
  samsungTabS7,

  // Landscape
  iPhone12Landscape,
  samsungGalaxyS21Landscape,
  redmiNote12Landscape,
  iPadPro11Landscape,
};

/**
 * Quick test set - for fast feedback during development
 */
const quickTestDevices = {
  mobile: redmiNote12,
  tablet: iPadMini,
};

// ============================================
// VIEWPORT BREAKPOINTS
// ============================================

/**
 * Common responsive breakpoints
 * Use these to test responsive design
 */
const breakpoints = {
  mobileS: { width: 320, height: 568 }, // iPhone 5/SE
  mobileM: { width: 375, height: 667 }, // iPhone 6/7/8
  mobileL: { width: 425, height: 812 }, // Large phones
  tablet: { width: 768, height: 1024 }, // iPad
  laptop: { width: 1024, height: 768 }, // Small laptop
  laptopL: { width: 1440, height: 900 }, // Large laptop
  desktop: { width: 1920, height: 1080 }, // Full HD
};

// ============================================
// EXPORTS
// ============================================

module.exports = {
  // Individual devices
  iPhone12,
  iPhone14Pro,
  iPhoneSE,
  samsungGalaxyS21,
  samsungGalaxyS23,
  redmiNote12,
  realmeNarzo50,
  onePlusNordCE,
  samsungGalaxyM32,
  vivoY21,
  budgetAndroid,
  iPadPro11,
  iPadMini,
  samsungTabS7,

  // Landscape versions
  iPhone12Landscape,
  samsungGalaxyS21Landscape,
  redmiNote12Landscape,
  iPadPro11Landscape,

  // Collections
  essentialDevices,
  allDevices,
  quickTestDevices,

  // Network conditions
  networkConditions,

  // Geolocation
  geoLocations,

  // Breakpoints
  breakpoints,

  // Helper function
  toLandscape,
};
