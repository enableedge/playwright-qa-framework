/**
 * ============================================
 * PERFORMANCE HELPER UTILITY
 * ============================================
 * Day 9: Performance Testing Basics
 *
 * A comprehensive utility class for measuring
 * web performance metrics using Playwright.
 *
 * Key Features:
 * - Page load time measurement
 * - Navigation Timing API extraction
 * - Core Web Vitals measurement
 * - API response time tracking
 * - Beautiful console reports
 */

import { Page, APIRequestContext, expect } from '@playwright/test';
import {
  NavigationMetrics,
  CoreWebVitals,
  ApiMetrics,
  BatchApiMetrics,
  PerformanceReport,
  PerformanceThresholds,
  PerformanceResult,
  MetricStatus,
  DEFAULT_THRESHOLDS,
} from '../types/performance.types';

export class PerformanceHelper {
  private thresholds: PerformanceThresholds;

  constructor(customThresholds?: Partial<PerformanceThresholds>) {
    // Merge custom thresholds with defaults
    this.thresholds = { ...DEFAULT_THRESHOLDS, ...customThresholds };
  }

  // ============================================
  // PAGE LOAD MEASUREMENT
  // ============================================

  /**
   * Measure basic page load time using Date.now()
   * This is the simplest way to measure how long a page takes to load.
   *
   * @param page - Playwright Page object
   * @param url - URL to navigate to
   * @returns Load time in milliseconds
   *
   * @example
   * const loadTime = await perfHelper.measurePageLoad(page, 'https://example.com');
   * console.log(`Page loaded in ${loadTime}ms`);
   */
  async measurePageLoad(page: Page, url: string): Promise<number> {
    const startTime = Date.now();

    // Navigate and wait for load event
    await page.goto(url, { waitUntil: 'load' });

    const endTime = Date.now();
    const loadTime = endTime - startTime;

    return loadTime;
  }

  /**
   * Measure page load with detailed timing breakdown
   *
   * @param page - Playwright Page object
   * @param url - URL to navigate to
   * @returns Object with start time, end time, and duration
   */
  async measurePageLoadDetailed(
    page: Page,
    url: string
  ): Promise<{ startTime: number; endTime: number; duration: number; url: string }> {
    const startTime = Date.now();

    await page.goto(url, { waitUntil: 'load' });

    const endTime = Date.now();

    return {
      startTime,
      endTime,
      duration: endTime - startTime,
      url,
    };
  }

  // ============================================
  // NAVIGATION TIMING API
  // ============================================

  /**
   * Extract detailed navigation timing metrics using the Performance API
   *
   * The Navigation Timing API provides detailed timing information about
   * each phase of the page load process.
   *
   * Timeline:
   * navigationStart → domainLookupStart → domainLookupEnd → connectStart →
   * connectEnd → requestStart → responseStart → responseEnd →
   * domContentLoadedEventEnd → loadEventEnd
   *
   * @param page - Playwright Page object (must have already navigated to a page)
   * @returns NavigationMetrics object with all timing breakdowns
   *
   * @example
   * await page.goto('https://example.com');
   * const metrics = await perfHelper.getNavigationTiming(page);
   * console.log(`TTFB: ${metrics.ttfb}ms`);
   */
  async getNavigationTiming(page: Page): Promise<NavigationMetrics> {
    // Execute JavaScript in the browser to get timing data
    const timing = await page.evaluate(() => {
      const perf = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

      if (!perf) {
        // Fallback to legacy timing API
        const legacyTiming = performance.timing;
        return {
          dnsLookup: legacyTiming.domainLookupEnd - legacyTiming.domainLookupStart,
          tcpConnect: legacyTiming.connectEnd - legacyTiming.connectStart,
          ttfb: legacyTiming.responseStart - legacyTiming.requestStart,
          domContentLoaded: legacyTiming.domContentLoadedEventEnd - legacyTiming.navigationStart,
          fullLoad: legacyTiming.loadEventEnd - legacyTiming.navigationStart,
          sslHandshake: legacyTiming.connectEnd - legacyTiming.secureConnectionStart,
          requestTime: legacyTiming.responseStart - legacyTiming.requestStart,
          responseTime: legacyTiming.responseEnd - legacyTiming.responseStart,
        };
      }

      return {
        // DNS lookup time (resolving domain to IP)
        dnsLookup: perf.domainLookupEnd - perf.domainLookupStart,

        // TCP connection time
        tcpConnect: perf.connectEnd - perf.connectStart,

        // Time To First Byte (server processing + network latency)
        ttfb: perf.responseStart - perf.requestStart,

        // DOM Content Loaded (HTML parsed, DOM ready)
        domContentLoaded: perf.domContentLoadedEventEnd - perf.startTime,

        // Full page load (all resources loaded)
        fullLoad: perf.loadEventEnd - perf.startTime,

        // SSL/TLS handshake time (HTTPS only)
        sslHandshake: perf.secureConnectionStart > 0
          ? perf.connectEnd - perf.secureConnectionStart
          : 0,

        // Request time (from request start to response start)
        requestTime: perf.responseStart - perf.requestStart,

        // Response download time
        responseTime: perf.responseEnd - perf.responseStart,
      };
    });

    return timing;
  }

  // ============================================
  // CORE WEB VITALS
  // ============================================

  /**
   * Measure Core Web Vitals (LCP, CLS, FID approximation)
   *
   * Core Web Vitals are Google's essential metrics for user experience:
   * - LCP (Largest Contentful Paint): Loading performance
   * - CLS (Cumulative Layout Shift): Visual stability
   * - FID (First Input Delay): Interactivity (approximated)
   *
   * Note: True FID requires real user interaction. We measure Total Blocking Time
   * as a proxy, which correlates well with FID.
   *
   * @param page - Playwright Page object (must have already navigated)
   * @returns CoreWebVitals object with all vital metrics
   *
   * @example
   * await page.goto('https://example.com');
   * const vitals = await perfHelper.getCoreWebVitals(page);
   * console.log(`LCP: ${vitals.lcp}ms, CLS: ${vitals.cls}`);
   */
  async getCoreWebVitals(page: Page): Promise<CoreWebVitals> {
    // Wait a bit for metrics to be collected
    await page.waitForTimeout(1000);

    const vitals = await page.evaluate(() => {
      return new Promise<CoreWebVitals>((resolve) => {
        let lcp = 0;
        let cls = 0;
        let fid = 0;
        let fcp = 0;

        // Get FCP from paint timing
        const paintEntries = performance.getEntriesByType('paint');
        const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
        if (fcpEntry) {
          fcp = fcpEntry.startTime;
        }

        // Create observers for LCP and CLS
        // LCP Observer
        try {
          const lcpObserver = new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1];
            lcp = lastEntry.startTime;
          });
          lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
        } catch (e) {
          // LCP not supported
        }

        // CLS Observer
        try {
          const clsObserver = new PerformanceObserver((entryList) => {
            for (const entry of entryList.getEntries()) {
              // @ts-ignore - Layout shift entries have hadRecentInput
              if (!entry.hadRecentInput) {
                // @ts-ignore
                cls += entry.value;
              }
            }
          });
          clsObserver.observe({ type: 'layout-shift', buffered: true });
        } catch (e) {
          // CLS not supported
        }

        // FID Observer (approximate with first-input if available)
        try {
          const fidObserver = new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            if (entries.length > 0) {
              // @ts-ignore
              fid = entries[0].processingStart - entries[0].startTime;
            }
          });
          fidObserver.observe({ type: 'first-input', buffered: true });
        } catch (e) {
          // FID not supported, will estimate from long tasks
        }

        // Wait for observers to collect data
        setTimeout(() => {
          // If no FID from observer, estimate from long tasks
          if (fid === 0) {
            try {
              const longTasks = performance.getEntriesByType('longtask');
              if (longTasks.length > 0) {
                // Sum of blocking time (task duration - 50ms for each task)
                fid = longTasks.reduce((total, task) => {
                  const blockingTime = Math.max(0, task.duration - 50);
                  return total + blockingTime;
                }, 0);
              }
            } catch (e) {
              // Long tasks not available
            }
          }

          resolve({ lcp, cls, fid, fcp });
        }, 500);
      });
    });

    return vitals;
  }

  /**
   * Get LCP element details
   * Identifies what element is causing the LCP measurement
   *
   * @param page - Playwright Page object
   * @returns Information about the LCP element
   */
  async getLCPElement(page: Page): Promise<{ tagName: string; className: string; id: string; size: number } | null> {
    return await page.evaluate(() => {
      return new Promise((resolve) => {
        try {
          const observer = new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1] as any;
            if (lastEntry && lastEntry.element) {
              resolve({
                tagName: lastEntry.element.tagName,
                className: lastEntry.element.className,
                id: lastEntry.element.id,
                size: lastEntry.size,
              });
            } else {
              resolve(null);
            }
          });
          observer.observe({ type: 'largest-contentful-paint', buffered: true });

          // Timeout fallback
          setTimeout(() => resolve(null), 2000);
        } catch (e) {
          resolve(null);
        }
      });
    });
  }

  // ============================================
  // API PERFORMANCE MEASUREMENT
  // ============================================

  /**
   * Measure single API endpoint response time
   *
   * @param request - Playwright APIRequestContext
   * @param endpoint - API endpoint URL
   * @param method - HTTP method (default: GET)
   * @param body - Request body for POST/PUT/PATCH
   * @returns ApiMetrics object with timing and response info
   *
   * @example
   * const metrics = await perfHelper.measureApiResponse(
   *   request,
   *   'https://api.example.com/users'
   * );
   * console.log(`API responded in ${metrics.responseTime}ms`);
   */
  async measureApiResponse(
    request: APIRequestContext,
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
    body?: object
  ): Promise<ApiMetrics> {
    const startTime = Date.now();

    let response;
    switch (method) {
      case 'POST':
        response = await request.post(endpoint, { data: body });
        break;
      case 'PUT':
        response = await request.put(endpoint, { data: body });
        break;
      case 'PATCH':
        response = await request.patch(endpoint, { data: body });
        break;
      case 'DELETE':
        response = await request.delete(endpoint);
        break;
      default:
        response = await request.get(endpoint);
    }

    const endTime = Date.now();
    const responseTime = endTime - startTime;

    // Get response body to calculate size
    const responseBody = await response.text();
    const responseSize = new TextEncoder().encode(responseBody).length;

    return {
      endpoint,
      method,
      responseTime,
      statusCode: response.status(),
      responseSize,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Measure API with multiple iterations for statistical analysis
   *
   * @param request - Playwright APIRequestContext
   * @param endpoint - API endpoint URL
   * @param iterations - Number of requests to make (default: 10)
   * @param method - HTTP method (default: GET)
   * @returns BatchApiMetrics with statistical analysis
   *
   * @example
   * const batchMetrics = await perfHelper.measureApiBatch(
   *   request,
   *   'https://api.example.com/users',
   *   20
   * );
   * console.log(`Average: ${batchMetrics.averageTime}ms, P95: ${batchMetrics.p95Time}ms`);
   */
  async measureApiBatch(
    request: APIRequestContext,
    endpoint: string,
    iterations: number = 10,
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
    body?: object
  ): Promise<BatchApiMetrics> {
    const results: ApiMetrics[] = [];

    for (let i = 0; i < iterations; i++) {
      const metrics = await this.measureApiResponse(request, endpoint, method, body);
      results.push(metrics);

      // Small delay between requests to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    // Calculate statistics
    const times = results.map(r => r.responseTime).sort((a, b) => a - b);
    const successCount = results.filter(r => r.statusCode >= 200 && r.statusCode < 300).length;

    return {
      endpoint,
      requestCount: iterations,
      averageTime: Math.round(times.reduce((a, b) => a + b, 0) / times.length),
      minTime: times[0],
      maxTime: times[times.length - 1],
      medianTime: times[Math.floor(times.length / 2)],
      p95Time: times[Math.floor(times.length * 0.95)],
      successCount,
      failureCount: iterations - successCount,
      successRate: Math.round((successCount / iterations) * 100),
    };
  }

  // ============================================
  // PERFORMANCE REPORT GENERATION
  // ============================================

  /**
   * Generate a complete performance report for a page
   *
   * @param page - Playwright Page object
   * @param url - URL that was tested
   * @returns Complete PerformanceReport object
   */
  async generateFullReport(page: Page, url: string): Promise<PerformanceReport> {
    const navigation = await this.getNavigationTiming(page);
    const vitals = await this.getCoreWebVitals(page);

    // Get viewport info
    const viewport = page.viewportSize() || { width: 1280, height: 720 };

    return {
      url,
      timestamp: new Date().toISOString(),
      navigation,
      vitals,
      pageLoadTime: navigation.fullLoad,
      environment: {
        browser: 'chromium', // Playwright default
        viewport,
      },
    };
  }

  /**
   * Generate a beautiful console table report
   *
   * @param metrics - Performance metrics to display
   * @param url - URL that was tested
   *
   * @example
   * const metrics = await perfHelper.getNavigationTiming(page);
   * perfHelper.generatePerformanceReport(metrics, 'https://example.com');
   */
  generatePerformanceReport(
    metrics: NavigationMetrics | PerformanceReport,
    url?: string
  ): void {
    const reportUrl = url || ('url' in metrics ? metrics.url : 'Unknown');
    const nav = 'navigation' in metrics ? metrics.navigation : metrics;

    console.log('\n');
    console.log('📊 Performance Report - ' + reportUrl);
    console.log('═'.repeat(70));
    console.log('');

    // Navigation Timing Table
    const navResults: PerformanceResult[] = [
      this.createResult('Page Load', nav.fullLoad, this.thresholds.pageLoad, 'ms'),
      this.createResult('TTFB', nav.ttfb, this.thresholds.ttfb, 'ms'),
      this.createResult('DOM Content Loaded', nav.domContentLoaded, this.thresholds.pageLoad, 'ms'),
      this.createResult('DNS Lookup', nav.dnsLookup, this.thresholds.dnsLookup, 'ms'),
      this.createResult('TCP Connect', nav.tcpConnect, this.thresholds.tcpConnect, 'ms'),
    ];

    this.printTable('Navigation Timing', navResults);

    // Core Web Vitals Table (if available)
    if ('vitals' in metrics && metrics.vitals) {
      const vitals = metrics.vitals;
      const vitalsResults: PerformanceResult[] = [
        this.createResult('LCP', vitals.lcp, this.thresholds.lcp, 'ms'),
        this.createResult('CLS', vitals.cls, this.thresholds.cls, ''),
        this.createResult('FID', vitals.fid, this.thresholds.fid, 'ms'),
      ];

      if (vitals.fcp) {
        vitalsResults.push(this.createResult('FCP', vitals.fcp, this.thresholds.fcp, 'ms'));
      }

      console.log('');
      this.printTable('Core Web Vitals', vitalsResults);
    }

    console.log('');
    console.log('═'.repeat(70));
    console.log(`📅 Timestamp: ${new Date().toISOString()}`);
    console.log('');
  }

  /**
   * Print API batch metrics report
   *
   * @param metrics - Batch API metrics to display
   */
  generateApiReport(metrics: BatchApiMetrics): void {
    console.log('\n');
    console.log('🚀 API Performance Report - ' + metrics.endpoint);
    console.log('═'.repeat(70));
    console.log('');

    const results: PerformanceResult[] = [
      this.createResult('Average', metrics.averageTime, this.thresholds.apiResponse, 'ms'),
      this.createResult('Minimum', metrics.minTime, this.thresholds.apiResponse, 'ms'),
      this.createResult('Maximum', metrics.maxTime, this.thresholds.apiResponse * 2, 'ms'),
      this.createResult('Median (P50)', metrics.medianTime, this.thresholds.apiResponse, 'ms'),
      this.createResult('P95', metrics.p95Time, this.thresholds.apiResponse * 1.5, 'ms'),
    ];

    this.printTable('Response Times', results);

    console.log('');
    console.log(`📈 Statistics:`);
    console.log(`   Requests: ${metrics.requestCount}`);
    console.log(`   Success:  ${metrics.successCount} (${metrics.successRate}%)`);
    console.log(`   Failures: ${metrics.failureCount}`);
    console.log('');
    console.log('═'.repeat(70));
    console.log('');
  }

  /**
   * Print a formatted table to console
   */
  private printTable(title: string, results: PerformanceResult[]): void {
    console.log(`📋 ${title}`);
    console.log('┌' + '─'.repeat(25) + '┬' + '─'.repeat(12) + '┬' + '─'.repeat(15) + '┬' + '─'.repeat(10) + '┐');
    console.log('│ ' + 'Metric'.padEnd(23) + ' │ ' + 'Value'.padEnd(10) + ' │ ' + 'Threshold'.padEnd(13) + ' │ ' + 'Status'.padEnd(8) + ' │');
    console.log('├' + '─'.repeat(25) + '┼' + '─'.repeat(12) + '┼' + '─'.repeat(15) + '┼' + '─'.repeat(10) + '┤');

    for (const result of results) {
      const statusIcon = result.status === 'good' ? '✅' : result.status === 'needs-improvement' ? '⚠️' : '❌';
      const valueStr = this.formatValue(result.value, result.unit);
      const thresholdStr = `< ${this.formatValue(result.threshold, result.unit)}`;

      console.log(
        '│ ' + result.metricName.padEnd(23) + ' │ ' +
        valueStr.padEnd(10) + ' │ ' +
        thresholdStr.padEnd(13) + ' │ ' +
        statusIcon.padEnd(8) + ' │'
      );
    }

    console.log('└' + '─'.repeat(25) + '┴' + '─'.repeat(12) + '┴' + '─'.repeat(15) + '┴' + '─'.repeat(10) + '┘');
  }

  /**
   * Format a value with its unit
   */
  private formatValue(value: number, unit: string): string {
    if (unit === 'ms' && value >= 1000) {
      return `${(value / 1000).toFixed(2)}s`;
    }
    if (unit === '') {
      return value.toFixed(3);
    }
    return `${Math.round(value)}${unit}`;
  }

  /**
   * Create a performance result object
   */
  private createResult(
    metricName: string,
    value: number,
    threshold: number,
    unit: string
  ): PerformanceResult {
    const status = this.getStatus(value, threshold);
    const statusText = status === 'good' ? 'PASS' : status === 'needs-improvement' ? 'WARN' : 'FAIL';

    return {
      metricName,
      value,
      threshold,
      unit,
      status,
      message: `${metricName}: ${this.formatValue(value, unit)} (${statusText})`,
    };
  }

  /**
   * Determine status based on value vs threshold
   */
  private getStatus(value: number, threshold: number): MetricStatus {
    if (value <= threshold) {
      return 'good';
    } else if (value <= threshold * 1.5) {
      return 'needs-improvement';
    }
    return 'poor';
  }

  // ============================================
  // PERFORMANCE ASSERTIONS
  // ============================================

  /**
   * Assert that a metric meets the threshold
   *
   * @param actual - Actual measured value
   * @param threshold - Maximum acceptable value
   * @param metricName - Name of the metric (for error messages)
   * @throws Error if threshold is exceeded
   *
   * @example
   * const loadTime = await perfHelper.measurePageLoad(page, url);
   * perfHelper.assertPerformanceThreshold(loadTime, 3000, 'Page Load Time');
   */
  assertPerformanceThreshold(
    actual: number,
    threshold: number,
    metricName: string
  ): void {
    const status = this.getStatus(actual, threshold);
    const statusIcon = status === 'good' ? '✅' : status === 'needs-improvement' ? '⚠️' : '❌';

    console.log(`${statusIcon} ${metricName}: ${actual}ms (threshold: ${threshold}ms)`);

    if (actual > threshold) {
      throw new Error(
        `❌ Performance threshold exceeded!\n` +
        `   Metric: ${metricName}\n` +
        `   Actual: ${actual}ms\n` +
        `   Threshold: ${threshold}ms\n` +
        `   Exceeded by: ${actual - threshold}ms (${((actual / threshold - 1) * 100).toFixed(1)}%)`
      );
    }
  }

  /**
   * Assert Core Web Vitals meet Google's recommended thresholds
   *
   * @param vitals - Measured Core Web Vitals
   * @param customThresholds - Optional custom thresholds
   */
  assertCoreWebVitals(
    vitals: CoreWebVitals,
    customThresholds?: Partial<Pick<PerformanceThresholds, 'lcp' | 'cls' | 'fid'>>
  ): void {
    const thresholds = {
      lcp: customThresholds?.lcp || this.thresholds.lcp,
      cls: customThresholds?.cls || this.thresholds.cls,
      fid: customThresholds?.fid || this.thresholds.fid,
    };

    console.log('\n🎯 Core Web Vitals Assessment:');

    // LCP
    const lcpStatus = vitals.lcp <= thresholds.lcp ? '✅' : '❌';
    console.log(`${lcpStatus} LCP: ${vitals.lcp.toFixed(0)}ms (threshold: ${thresholds.lcp}ms)`);

    // CLS
    const clsStatus = vitals.cls <= thresholds.cls ? '✅' : '❌';
    console.log(`${clsStatus} CLS: ${vitals.cls.toFixed(3)} (threshold: ${thresholds.cls})`);

    // FID
    const fidStatus = vitals.fid <= thresholds.fid ? '✅' : '❌';
    console.log(`${fidStatus} FID: ${vitals.fid.toFixed(0)}ms (threshold: ${thresholds.fid}ms)`);

    // Assert all pass
    expect(vitals.lcp, `LCP ${vitals.lcp}ms exceeds threshold ${thresholds.lcp}ms`).toBeLessThanOrEqual(thresholds.lcp);
    expect(vitals.cls, `CLS ${vitals.cls} exceeds threshold ${thresholds.cls}`).toBeLessThanOrEqual(thresholds.cls);
    expect(vitals.fid, `FID ${vitals.fid}ms exceeds threshold ${thresholds.fid}ms`).toBeLessThanOrEqual(thresholds.fid);
  }

  /**
   * Assert API response time meets SLA
   *
   * @param metrics - API metrics
   * @param slaThreshold - SLA threshold in ms (default: 200ms)
   */
  assertApiSLA(metrics: ApiMetrics, slaThreshold: number = 200): void {
    const statusIcon = metrics.responseTime <= slaThreshold ? '✅' : '❌';

    console.log(
      `${statusIcon} API SLA: ${metrics.responseTime}ms ` +
      `(threshold: ${slaThreshold}ms) - ${metrics.endpoint}`
    );

    expect(
      metrics.responseTime,
      `API response time ${metrics.responseTime}ms exceeds SLA ${slaThreshold}ms`
    ).toBeLessThanOrEqual(slaThreshold);
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  /**
   * Wait for network to be idle (no pending requests)
   *
   * @param page - Playwright Page object
   * @param timeout - Maximum wait time in ms
   */
  async waitForNetworkIdle(page: Page, timeout: number = 5000): Promise<void> {
    await page.waitForLoadState('networkidle', { timeout });
  }

  /**
   * Get current memory usage (if available)
   *
   * @param page - Playwright Page object
   * @returns Memory usage in MB or null if not available
   */
  async getMemoryUsage(page: Page): Promise<number | null> {
    try {
      const memory = await page.evaluate(() => {
        // @ts-ignore - memory is not in standard types
        if (performance.memory) {
          // @ts-ignore
          return performance.memory.usedJSHeapSize / (1024 * 1024);
        }
        return null;
      });
      return memory;
    } catch {
      return null;
    }
  }

  /**
   * Get resource timing for all loaded resources
   *
   * @param page - Playwright Page object
   * @returns Array of resource timing entries
   */
  async getResourceTiming(page: Page): Promise<PerformanceResourceTiming[]> {
    return await page.evaluate(() => {
      return performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    });
  }

  /**
   * Get slow resources (taking longer than threshold)
   *
   * @param page - Playwright Page object
   * @param threshold - Threshold in ms (default: 500ms)
   * @returns Array of slow resources with their timing
   */
  async getSlowResources(
    page: Page,
    threshold: number = 500
  ): Promise<Array<{ name: string; duration: number; type: string }>> {
    const resources = await this.getResourceTiming(page);

    return resources
      .filter(r => r.duration > threshold)
      .map(r => ({
        name: r.name,
        duration: Math.round(r.duration),
        type: r.initiatorType,
      }))
      .sort((a, b) => b.duration - a.duration);
  }

  /**
   * Update thresholds at runtime
   *
   * @param newThresholds - Partial threshold updates
   */
  setThresholds(newThresholds: Partial<PerformanceThresholds>): void {
    this.thresholds = { ...this.thresholds, ...newThresholds };
  }

  /**
   * Get current thresholds
   *
   * @returns Current threshold configuration
   */
  getThresholds(): PerformanceThresholds {
    return { ...this.thresholds };
  }
}

// Export a default instance for convenience
export const performanceHelper = new PerformanceHelper();
