/**
 * ============================================
 * PERFORMANCE TESTING TYPES
 * ============================================
 * Day 9: Performance Testing Basics
 *
 * These TypeScript interfaces define the structure
 * for all performance metrics we'll be measuring.
 */

/**
 * Navigation Timing Metrics
 * -------------------------
 * Based on the Navigation Timing API (Level 2)
 * https://www.w3.org/TR/navigation-timing-2/
 *
 * Timeline of a page load:
 * [DNS] → [TCP] → [Request] → [Response] → [DOM Processing] → [Load Complete]
 */
export interface NavigationMetrics {
  /** Time to resolve DNS (domain → IP address) - typically 0-100ms */
  dnsLookup: number;

  /** Time to establish TCP connection - typically 0-100ms */
  tcpConnect: number;

  /** Time To First Byte - server response time - should be < 600ms */
  ttfb: number;

  /** Time until DOM is interactive (DOMContentLoaded event) */
  domContentLoaded: number;

  /** Total time until page is fully loaded (load event) */
  fullLoad: number;

  /** Time spent on SSL/TLS handshake (HTTPS only) */
  sslHandshake?: number;

  /** Time the request took to complete */
  requestTime?: number;

  /** Time to receive the response */
  responseTime?: number;
}

/**
 * Core Web Vitals
 * ---------------
 * Google's essential metrics for user experience
 * https://web.dev/vitals/
 *
 * These metrics directly impact SEO rankings!
 */
export interface CoreWebVitals {
  /**
   * Largest Contentful Paint (LCP)
   * Measures loading performance
   * Good: ≤ 2.5s | Needs Improvement: ≤ 4.0s | Poor: > 4.0s
   */
  lcp: number;

  /**
   * First Input Delay (FID)
   * Measures interactivity (time from first interaction to browser response)
   * Good: ≤ 100ms | Needs Improvement: ≤ 300ms | Poor: > 300ms
   * Note: FID requires real user interaction, we approximate with TBT
   */
  fid: number;

  /**
   * Cumulative Layout Shift (CLS)
   * Measures visual stability (unexpected layout shifts)
   * Good: ≤ 0.1 | Needs Improvement: ≤ 0.25 | Poor: > 0.25
   */
  cls: number;

  /**
   * First Contentful Paint (FCP) - Bonus metric
   * Time until first content is painted
   * Good: ≤ 1.8s | Needs Improvement: ≤ 3.0s | Poor: > 3.0s
   */
  fcp?: number;

  /**
   * Time to Interactive (TTI) - Bonus metric
   * Time until page is fully interactive
   */
  tti?: number;
}

/**
 * API Performance Metrics
 * -----------------------
 * Metrics for measuring API endpoint performance
 */
export interface ApiMetrics {
  /** The API endpoint URL */
  endpoint: string;

  /** HTTP method used */
  method: string;

  /** Response time in milliseconds */
  responseTime: number;

  /** HTTP status code */
  statusCode: number;

  /** Response size in bytes */
  responseSize?: number;

  /** Timestamp when request was made */
  timestamp: string;
}

/**
 * Batch API Metrics
 * -----------------
 * Aggregated metrics for multiple API calls
 */
export interface BatchApiMetrics {
  /** The API endpoint tested */
  endpoint: string;

  /** Number of requests made */
  requestCount: number;

  /** Average response time */
  averageTime: number;

  /** Minimum response time */
  minTime: number;

  /** Maximum response time */
  maxTime: number;

  /** Median response time (50th percentile) */
  medianTime: number;

  /** 95th percentile response time */
  p95Time: number;

  /** Number of successful requests */
  successCount: number;

  /** Number of failed requests */
  failureCount: number;

  /** Success rate as percentage */
  successRate: number;
}

/**
 * Complete Performance Report
 * ---------------------------
 * Full report combining all metrics for a page
 */
export interface PerformanceReport {
  /** URL that was tested */
  url: string;

  /** When the test was performed */
  timestamp: string;

  /** Navigation timing metrics */
  navigation: NavigationMetrics;

  /** Core Web Vitals (optional - not all pages support measurement) */
  vitals?: CoreWebVitals;

  /** Overall page load time */
  pageLoadTime: number;

  /** Test environment info */
  environment?: {
    browser: string;
    viewport: { width: number; height: number };
    networkCondition?: string;
  };
}

/**
 * Performance Thresholds
 * ----------------------
 * Configurable threshold values for assertions
 * Based on industry standards and Google recommendations
 */
export interface PerformanceThresholds {
  /** Maximum acceptable page load time (default: 3000ms) */
  pageLoad: number;

  /** Maximum acceptable TTFB (default: 600ms) */
  ttfb: number;

  /** Maximum acceptable FCP (default: 1800ms) */
  fcp: number;

  /** Maximum acceptable LCP (default: 2500ms) */
  lcp: number;

  /** Maximum acceptable FID (default: 100ms) */
  fid: number;

  /** Maximum acceptable CLS (default: 0.1) */
  cls: number;

  /** Maximum acceptable API response time (default: 200ms) */
  apiResponse: number;

  /** Maximum acceptable DNS lookup time (default: 100ms) */
  dnsLookup: number;

  /** Maximum acceptable TCP connection time (default: 100ms) */
  tcpConnect: number;
}

/**
 * Default Performance Thresholds
 * ------------------------------
 * Industry-standard values based on:
 * - Google's Core Web Vitals recommendations
 * - General best practices for web performance
 */
export const DEFAULT_THRESHOLDS: PerformanceThresholds = {
  pageLoad: 3000,    // 3 seconds - good user experience
  ttfb: 600,         // 600ms - server should respond quickly
  fcp: 1800,         // 1.8 seconds - content should appear fast
  lcp: 2500,         // 2.5 seconds - main content should load
  fid: 100,          // 100ms - page should be interactive
  cls: 0.1,          // 0.1 - minimal layout shift
  apiResponse: 200,  // 200ms - APIs should be snappy
  dnsLookup: 100,    // 100ms - DNS should be fast (often cached)
  tcpConnect: 100,   // 100ms - TCP connect should be quick
};

/**
 * Metric Status
 * -------------
 * Used for reporting pass/fail status
 */
export type MetricStatus = 'good' | 'needs-improvement' | 'poor';

/**
 * Performance Result
 * ------------------
 * Result of a single metric measurement with status
 */
export interface PerformanceResult {
  /** Name of the metric */
  metricName: string;

  /** Measured value */
  value: number;

  /** Threshold value */
  threshold: number;

  /** Unit of measurement */
  unit: string;

  /** Pass/fail status */
  status: MetricStatus;

  /** Human-readable message */
  message: string;
}

/**
 * Network Condition Presets
 * -------------------------
 * Predefined network throttling conditions
 * for testing under different network speeds
 */
export interface NetworkCondition {
  /** Name of the condition */
  name: string;

  /** Download speed in bytes per second */
  downloadThroughput: number;

  /** Upload speed in bytes per second */
  uploadThroughput: number;

  /** Latency in milliseconds */
  latency: number;
}

/**
 * Common Network Presets
 * ----------------------
 * Based on Chrome DevTools network presets
 */
export const NETWORK_PRESETS: Record<string, NetworkCondition> = {
  /** Fast 3G - ~1.6 Mbps down, ~750 Kbps up, 150ms latency */
  'fast-3g': {
    name: 'Fast 3G',
    downloadThroughput: (1.6 * 1024 * 1024) / 8, // 1.6 Mbps
    uploadThroughput: (750 * 1024) / 8,          // 750 Kbps
    latency: 150,
  },

  /** Slow 3G - ~400 Kbps down, ~400 Kbps up, 400ms latency */
  'slow-3g': {
    name: 'Slow 3G',
    downloadThroughput: (400 * 1024) / 8,  // 400 Kbps
    uploadThroughput: (400 * 1024) / 8,    // 400 Kbps
    latency: 400,
  },

  /** 4G LTE - ~4 Mbps down, ~3 Mbps up, 20ms latency */
  '4g': {
    name: '4G LTE',
    downloadThroughput: (4 * 1024 * 1024) / 8,  // 4 Mbps
    uploadThroughput: (3 * 1024 * 1024) / 8,    // 3 Mbps
    latency: 20,
  },

  /** WiFi - ~30 Mbps down, ~15 Mbps up, 2ms latency */
  'wifi': {
    name: 'WiFi',
    downloadThroughput: (30 * 1024 * 1024) / 8, // 30 Mbps
    uploadThroughput: (15 * 1024 * 1024) / 8,   // 15 Mbps
    latency: 2,
  },

  /** Offline - No connection */
  'offline': {
    name: 'Offline',
    downloadThroughput: 0,
    uploadThroughput: 0,
    latency: 0,
  },
};
