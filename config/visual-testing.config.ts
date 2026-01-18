/**
 * Visual Testing Configuration
 * 
 * Configuration settings for visual regression testing across different scenarios
 * Includes threshold values, device configurations, and best practices
 */

/**
 * Visual Testing Thresholds
 * 
 * These thresholds define acceptable pixel differences for visual tests
 * Industry standards:
 * - Strict (0.005-0.01): Critical UI elements, design systems
 * - Moderate (0.02-0.05): General UI components, responsive designs
 * - Lenient (0.1+): Dynamic content, animations, performance-heavy pages
 */
export const VISUAL_TEST_THRESHOLDS = {
  // Strict threshold for design system components
  // Use for: Buttons, badges, icons, logos
  designSystem: {
    pixelDiffThreshold: 0.008,
    description: 'Design system components - minimal tolerance',
  },

  // Moderate threshold for standard UI components
  // Use for: Forms, cards, sections, containers
  standardUI: {
    pixelDiffThreshold: 0.02,
    description: 'Standard UI components - industry standard tolerance',
  },

  // Higher threshold for responsive layouts
  // Use for: Page layouts that may shift on different screens
  responsive: {
    pixelDiffThreshold: 0.05,
    description: 'Responsive layouts - moderate tolerance for layout shifts',
  },

  // High threshold for pages with dynamic content
  // Use for: Dashboards with real-time data, user-specific content
  dynamicContent: {
    pixelDiffThreshold: 0.1,
    description: 'Dynamic content pages - high tolerance',
  },

  // Very lenient threshold for animation-heavy pages
  // Use for: Pages with animations, interactive elements
  animations: {
    pixelDiffThreshold: 0.15,
    description: 'Animation-heavy pages - very lenient tolerance',
  },
};

/**
 * Device Configurations for Testing
 * 
 * Standard device sizes for responsive visual testing
 * Based on actual device statistics and common breakpoints
 */
export const DEVICE_VIEWPORTS = {
  // Mobile devices
  mobile: {
    // iPhone 12 Pro
    iPhone12Pro: {
      name: 'iPhone 12 Pro',
      width: 390,
      height: 844,
      deviceScaleFactor: 3,
    },
    // iPhone SE
    iPhoneSE: {
      name: 'iPhone SE',
      width: 375,
      height: 667,
      deviceScaleFactor: 2,
    },
    // Generic mobile
    genericMobile: {
      name: 'Generic Mobile',
      width: 375,
      height: 667,
      deviceScaleFactor: 2,
    },
  },

  // Tablets
  tablet: {
    // iPad Pro 11"
    iPadPro11: {
      name: 'iPad Pro 11"',
      width: 834,
      height: 1194,
      deviceScaleFactor: 2,
    },
    // iPad Air
    iPadAir: {
      name: 'iPad Air',
      width: 768,
      height: 1024,
      deviceScaleFactor: 2,
    },
    // Generic tablet
    genericTablet: {
      name: 'Generic Tablet',
      width: 768,
      height: 1024,
      deviceScaleFactor: 2,
    },
  },

  // Desktop
  desktop: {
    // 1920x1080 (FHD - most common)
    fHD: {
      name: '1920x1080 (FHD)',
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
    },
    // 1366x768 (Common laptop)
    commonLaptop: {
      name: '1366x768 (Common Laptop)',
      width: 1366,
      height: 768,
      deviceScaleFactor: 1,
    },
    // 1440x900 (MacBook Air)
    macbookAir: {
      name: '1440x900 (MacBook Air)',
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
    },
    // 2560x1440 (2K Ultra-wide)
    ultraWide: {
      name: '2560x1440 (2K Ultra-wide)',
      width: 2560,
      height: 1440,
      deviceScaleFactor: 1,
    },
  },
};

/**
 * Common Responsive Testing Breakpoints
 * 
 * Based on CSS media queries and industry standards
 */
export const RESPONSIVE_BREAKPOINTS = [
  { name: 'mobile-small', width: 320, height: 568 },   // iPhone SE
  { name: 'mobile', width: 375, height: 667 },         // Standard mobile
  { name: 'mobile-large', width: 425, height: 768 },   // Large mobile
  { name: 'tablet', width: 768, height: 1024 },        // iPad
  { name: 'desktop-small', width: 1024, height: 768 }, // iPad landscape
  { name: 'desktop', width: 1366, height: 768 },       // Common desktop
  { name: 'desktop-large', width: 1920, height: 1080 },// Full HD
  { name: 'ultra-wide', width: 2560, height: 1440 },   // 2K
];

/**
 * Visual Testing Best Practices Configuration
 */
export const VISUAL_TESTING_BEST_PRACTICES = {
  // Wait for animations to complete
  waitForAnimations: true,

  // Wait for network requests to complete
  waitForNetwork: true,

  // Disable animations during screenshot (recommended for consistency)
  disableAnimations: true,

  // Timeout for visual operations
  operationTimeoutMs: 10000,

  // Wait time before taking screenshot (allows DOM to settle)
  preScreenshotWaitMs: 300,

  // Whether to hide scrollbars (prevents differences due to scrollbar rendering)
  hideScrollbars: true,

  // Force color scheme (light/dark mode)
  // null = use system preference, 'light' or 'dark' = force
  colorScheme: 'light' as 'light' | 'dark' | null,

  // Force reduced-motion preference (accessibility)
  reducedMotion: false,

  // Device pixel ratio for high-DPI displays
  devicePixelRatio: 1,

  // Whether to mask dynamic elements automatically
  autoMaskDynamicElements: true,
};

/**
 * Elements to Automatically Mask
 * 
 * Selectors for dynamic content that should be masked in screenshots
 * These are commonly masked to ensure consistent screenshots
 */
export const AUTO_MASK_SELECTORS = {
  // Timestamps
  timestamps: ['.timestamp', '[data-timestamp]', '.date-time', '.update-time'],

  // User-specific data
  userSpecific: ['.user-name', '.user-avatar', '.user-id', '[data-user]'],

  // Loading states
  loadingStates: ['.loading', '.spinner', '.skeleton', '[aria-busy="true"]'],

  // Notifications
  notifications: ['.toast', '.notification', '.alert', '.snackbar'],

  // Counters/metrics (often change)
  dynamicMetrics: ['.view-count', '.like-count', '.comment-count', '[data-metric]'],

  // Session-specific
  sessionSpecific: ['.session-id', '.request-id', '[data-session]'],

  // All combined
  all: [
    '.timestamp',
    '[data-timestamp]',
    '.date-time',
    '.update-time',
    '.user-name',
    '.user-avatar',
    '.user-id',
    '[data-user]',
    '.loading',
    '.spinner',
    '.skeleton',
    '[aria-busy="true"]',
    '.toast',
    '.notification',
    '.alert',
    '.snackbar',
    '.view-count',
    '.like-count',
    '.comment-count',
    '[data-metric]',
    '.session-id',
    '.request-id',
    '[data-session]',
  ],
};

/**
 * Visual Testing Assertions Configuration
 */
export const VISUAL_ASSERTIONS = {
  // Layout shift threshold (CLS - Cumulative Layout Shift)
  // Good: < 0.1, Poor: > 0.25
  maxLayoutShift: 0.1,

  // First Contentful Paint threshold (milliseconds)
  // Good: < 1.8s, Poor: > 3s
  maxFCP: 1800,

  // Largest Contentful Paint threshold (milliseconds)
  // Good: < 2.5s, Poor: > 4s
  maxLCP: 2500,

  // Color consistency (for important elements)
  colorTolerance: 5, // RGB difference tolerance

  // Font rendering consistency
  fontRenderingTolerance: 0.02, // 2% pixel difference
};

/**
 * Screenshot Metadata Configuration
 */
export const SCREENSHOT_METADATA = {
  // Capture browser info
  captureBrowserInfo: true,

  // Capture OS info
  captureOSInfo: true,

  // Capture viewport info
  captureViewportInfo: true,

  // Capture timestamp
  captureTimestamp: true,

  // Capture network conditions
  captureNetworkConditions: true,

  // Capture element dimensions
  captureElementDimensions: true,
};

/**
 * Color Scheme Configurations
 * For testing both light and dark modes
 */
export const COLOR_SCHEMES = {
  light: {
    name: 'Light Mode',
    colorScheme: 'light' as const,
    backgroundColor: '#ffffff',
  },
  dark: {
    name: 'Dark Mode',
    colorScheme: 'dark' as const,
    backgroundColor: '#1a1a1a',
  },
};

/**
 * Get appropriate threshold for test type
 * 
 * @param testType - Type of visual test
 * @returns Pixel difference threshold
 */
export function getThresholdForTestType(
  testType: keyof typeof VISUAL_TEST_THRESHOLDS
): number {
  return VISUAL_TEST_THRESHOLDS[testType]?.pixelDiffThreshold ?? 0.02;
}

/**
 * Get device configuration by key
 * 
 * @param category - Device category (mobile, tablet, desktop)
 * @param device - Device name within category
 * @returns Device configuration
 */
export function getDeviceConfig(
  category: keyof typeof DEVICE_VIEWPORTS,
  device: string
): any {
  const categoryDevices = DEVICE_VIEWPORTS[category];
  if (!categoryDevices) {
    throw new Error(`Unknown device category: ${category}`);
  }

  const config = categoryDevices[device as keyof typeof categoryDevices];
  if (!config) {
    throw new Error(`Unknown device: ${device} in category: ${category}`);
  }

  return config;
}

/**
 * Get all viewports as flat array
 * Useful for responsive testing across all devices
 * 
 * @returns Array of all device viewports
 */
export function getAllDeviceViewports(): Array<any> {
  const viewports = [];

  for (const category in DEVICE_VIEWPORTS) {
    const devices = DEVICE_VIEWPORTS[category as keyof typeof DEVICE_VIEWPORTS];
    for (const device in devices) {
      viewports.push(devices[device as keyof typeof devices]);
    }
  }

  return viewports;
}

/**
 * Validate visual test threshold
 * 
 * @param actualDifference - Actual pixel difference percentage
 * @param threshold - Allowed threshold
 * @returns Whether test passed
 */
export function validateVisualThreshold(actualDifference: number, threshold: number): boolean {
  return actualDifference <= threshold;
}

/**
 * Format threshold as percentage string
 * 
 * @param threshold - Threshold value (0-1)
 * @returns Formatted percentage string
 */
export function formatThresholdAsPercentage(threshold: number): string {
  return `${(threshold * 100).toFixed(2)}%`;
}

/**
 * Get recommended threshold based on page type
 * 
 * @param pageType - Type of page being tested
 * @returns Recommended threshold configuration
 */
export function getRecommendedThreshold(pageType: string): { threshold: number; reason: string } {
  const typeMap: { [key: string]: keyof typeof VISUAL_TEST_THRESHOLDS } = {
    'design-system': 'designSystem',
    'ui-component': 'standardUI',
    'responsive': 'responsive',
    'dashboard': 'dynamicContent',
    'animated': 'animations',
  };

  const thresholdType = typeMap[pageType] ?? 'standardUI';
  const config = VISUAL_TEST_THRESHOLDS[thresholdType];

  return {
    threshold: config.pixelDiffThreshold,
    reason: config.description,
  };
}
