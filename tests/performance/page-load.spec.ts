/**
 * ============================================
 * PAGE LOAD PERFORMANCE TESTS
 * ============================================
 * Day 9: Performance Testing Basics
 *
 * These tests demonstrate various techniques for
 * measuring page load performance using Playwright.
 *
 * Topics Covered:
 * 1. Basic page load measurement with Date.now()
 * 2. Navigation Timing API for detailed metrics
 * 3. Comparing load times across pages
 * 4. Custom threshold assertions
 * 5. Network throttling (3G simulation)
 *
 * Run these tests with:
 * npx playwright test tests/performance/page-load.spec.ts
 */

import { test, expect, chromium, BrowserContext } from '@playwright/test';
import { PerformanceHelper } from '../../utils/performance-helper';
import { NavigationMetrics, NETWORK_PRESETS } from '../../types/performance.types';

// ============================================
// TEST CONFIGURATION
// ============================================

// URLs to test - using your demo app and public sites
const TEST_URLS = {
  // Your local demo app (make sure it's running: npm run demo:start)
  demoApp: 'http://localhost:3000',
  demoLogin: 'http://localhost:3000/login',
  demoPayment: 'http://localhost:3000/payment',

  // Public sites for comparison (using reliable, fast-loading sites)
  playwrightTodo: 'https://demo.playwright.dev/todomvc',
  // Using a more reliable alternative to playwright.dev
  exampleSite: 'https://example.com',
};

// Performance thresholds (in milliseconds)
const THRESHOLDS = {
  localApp: 1000,      // Local apps should load fast
  externalSite: 3000,  // External sites can be slower
  ttfb: 600,           // Time to First Byte
  domContentLoaded: 2000,
};

// Create helper instance with custom thresholds
const perfHelper = new PerformanceHelper({
  pageLoad: 3000,
  ttfb: 600,
});

// ============================================
// TEST SUITE: Basic Page Load Measurement
// ============================================

test.describe('📊 Basic Page Load Measurement', () => {
  /**
   * Test 1: Simple page load time using Date.now()
   *
   * This is the most basic way to measure page load time.
   * We record the time before and after navigation.
   */
  test('measure page load time using Date.now()', async ({ page }) => {
    console.log('\n🔍 Testing: Basic page load measurement\n');

    // Record start time
    const startTime = Date.now();

    // Navigate to the page and wait for load event
    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    // Record end time
    const endTime = Date.now();

    // Calculate load time
    const loadTime = endTime - startTime;

    // Log the result
    console.log(`⏱️  Page Load Time: ${loadTime}ms`);
    console.log(`🎯 Threshold: ${THRESHOLDS.externalSite}ms`);
    console.log(`📊 Status: ${loadTime <= THRESHOLDS.externalSite ? '✅ PASS' : '❌ FAIL'}`);

    // Assert the page loaded within threshold
    expect(loadTime).toBeLessThan(THRESHOLDS.externalSite);
  });

  /**
   * Test 2: Using the PerformanceHelper for cleaner code
   *
   * The helper encapsulates the measurement logic.
   */
  test('measure page load using PerformanceHelper', async ({ page }) => {
    console.log('\n🔍 Testing: PerformanceHelper measurement\n');

    // Use the helper to measure page load
    const loadTime = await perfHelper.measurePageLoad(page, TEST_URLS.playwrightTodo);

    console.log(`⏱️  Page Load Time: ${loadTime}ms`);

    // Assert using helper's assertion method (includes nice formatting)
    perfHelper.assertPerformanceThreshold(loadTime, THRESHOLDS.externalSite, 'Page Load');
  });

  /**
   * Test 3: Measure with different wait conditions
   *
   * Playwright offers different wait conditions:
   * - 'load': Wait for the load event (all resources loaded)
   * - 'domcontentloaded': Wait for DOMContentLoaded (HTML parsed)
   * - 'networkidle': Wait until no network requests for 500ms
   */
  test('compare different wait conditions', async ({ page }) => {
    console.log('\n🔍 Testing: Different wait conditions\n');

    const url = TEST_URLS.playwrightTodo;

    // Measure with 'domcontentloaded'
    let start = Date.now();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const domContentLoadedTime = Date.now() - start;

    // Navigate away first
    await page.goto('about:blank');

    // Measure with 'load'
    start = Date.now();
    await page.goto(url, { waitUntil: 'load' });
    const loadTime = Date.now() - start;

    // Navigate away first
    await page.goto('about:blank');

    // Measure with 'networkidle'
    start = Date.now();
    await page.goto(url, { waitUntil: 'networkidle' });
    const networkIdleTime = Date.now() - start;

    // Print comparison table
    console.log('┌─────────────────────┬──────────────┐');
    console.log('│ Wait Condition      │ Time (ms)    │');
    console.log('├─────────────────────┼──────────────┤');
    console.log(`│ domcontentloaded    │ ${String(domContentLoadedTime).padStart(10)}ms │`);
    console.log(`│ load                │ ${String(loadTime).padStart(10)}ms │`);
    console.log(`│ networkidle         │ ${String(networkIdleTime).padStart(10)}ms │`);
    console.log('└─────────────────────┴──────────────┘');

    // Note: Due to network variability between separate navigations,
    // we just verify all measurements are reasonable (under 10s)
    // In theory, domcontentloaded <= load <= networkidle, but network
    // conditions can vary between requests making this unreliable to assert
    console.log('\n💡 Note: Times may vary due to network conditions between requests');
    expect(domContentLoadedTime).toBeLessThan(10000);
    expect(loadTime).toBeLessThan(10000);
    expect(networkIdleTime).toBeLessThan(10000);
  });
});

// ============================================
// TEST SUITE: Navigation Timing API
// ============================================

test.describe('📊 Navigation Timing API', () => {
  /**
   * Test 4: Extract detailed navigation timing metrics
   *
   * The Navigation Timing API provides granular timing data
   * for each phase of the page load process.
   */
  test('extract detailed navigation timing', async ({ page }) => {
    console.log('\n🔍 Testing: Navigation Timing API extraction\n');

    // Navigate to the page
    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    // Wait for load event to complete
    await page.waitForLoadState('load');

    // Extract timing using the helper
    const timing: NavigationMetrics = await perfHelper.getNavigationTiming(page);

    // Generate a beautiful report
    perfHelper.generatePerformanceReport(timing, TEST_URLS.playwrightTodo);

    // Assertions on key metrics
    expect(timing.ttfb, 'TTFB should be under threshold').toBeLessThan(THRESHOLDS.ttfb);
    expect(timing.fullLoad, 'Full load should be under threshold').toBeLessThan(THRESHOLDS.externalSite);
  });

  /**
   * Test 5: Analyze each timing phase
   *
   * Understanding what each metric means helps identify bottlenecks.
   */
  test('analyze timing phases', async ({ page }) => {
    console.log('\n🔍 Testing: Timing phase analysis\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    const timing = await perfHelper.getNavigationTiming(page);

    // Detailed analysis
    console.log('📈 Timing Phase Analysis:');
    console.log('─'.repeat(50));

    console.log(`\n1️⃣  DNS Lookup: ${timing.dnsLookup}ms`);
    console.log('   └─ Time to resolve domain name to IP address');
    console.log('   └─ Tip: Use CDN or DNS prefetching to reduce this');

    console.log(`\n2️⃣  TCP Connect: ${timing.tcpConnect}ms`);
    console.log('   └─ Time to establish TCP connection');
    console.log('   └─ Tip: Keep-alive connections can help');

    if (timing.sslHandshake && timing.sslHandshake > 0) {
      console.log(`\n3️⃣  SSL Handshake: ${timing.sslHandshake}ms`);
      console.log('   └─ Time for HTTPS/TLS negotiation');
      console.log('   └─ Tip: TLS 1.3 is faster than 1.2');
    }

    console.log(`\n4️⃣  Time to First Byte (TTFB): ${timing.ttfb}ms`);
    console.log('   └─ Time from request to first response byte');
    console.log('   └─ Tip: Server optimization, caching, CDN');

    console.log(`\n5️⃣  DOM Content Loaded: ${timing.domContentLoaded}ms`);
    console.log('   └─ Time until HTML is parsed and DOM is ready');
    console.log('   └─ Tip: Minimize render-blocking resources');

    console.log(`\n6️⃣  Full Page Load: ${timing.fullLoad}ms`);
    console.log('   └─ Time until all resources are loaded');
    console.log('   └─ Tip: Lazy load images, defer non-critical JS');

    console.log('\n' + '─'.repeat(50));

    // Identify potential bottlenecks
    console.log('\n🔍 Bottleneck Analysis:');
    if (timing.ttfb > 200) {
      console.log('   ⚠️  High TTFB - consider server optimization');
    }
    if (timing.dnsLookup > 50) {
      console.log('   ⚠️  Slow DNS - consider DNS prefetching');
    }
    if (timing.fullLoad - timing.domContentLoaded > 1000) {
      console.log('   ⚠️  Many resources loading after DOM - consider lazy loading');
    }
    if (timing.fullLoad < 2000) {
      console.log('   ✅ Overall performance is good!');
    }
  });
});

// ============================================
// TEST SUITE: Comparing Page Load Times
// ============================================

test.describe('📊 Comparing Page Load Times', () => {
  /**
   * Test 6: Compare load times across multiple pages
   *
   * Useful for benchmarking different pages or routes.
   */
  test('compare multiple pages', async ({ page }) => {
    console.log('\n🔍 Testing: Multi-page comparison\n');

    const pagesToTest = [
      { name: 'Todo MVC Demo', url: TEST_URLS.playwrightTodo },
      { name: 'Example Site', url: TEST_URLS.exampleSite },
    ];

    const results: Array<{ name: string; loadTime: number }> = [];

    for (const pageInfo of pagesToTest) {
      const loadTime = await perfHelper.measurePageLoad(page, pageInfo.url);
      results.push({ name: pageInfo.name, loadTime });

      // Clear cache between measurements for fair comparison
      await page.goto('about:blank');
    }

    // Sort by load time
    results.sort((a, b) => a.loadTime - b.loadTime);

    // Print comparison table
    console.log('\n📊 Page Load Comparison (Fastest to Slowest):');
    console.log('┌─────────────────────────┬──────────────┬──────────┐');
    console.log('│ Page                    │ Load Time    │ Status   │');
    console.log('├─────────────────────────┼──────────────┼──────────┤');

    for (const result of results) {
      const status = result.loadTime <= THRESHOLDS.externalSite ? '✅ PASS' : '❌ FAIL';
      console.log(
        `│ ${result.name.padEnd(23)} │ ${String(result.loadTime + 'ms').padStart(10)}   │ ${status.padEnd(8)} │`
      );
    }

    console.log('└─────────────────────────┴──────────────┴──────────┘');

    // Calculate and display statistics
    const times = results.map(r => r.loadTime);
    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    const fastest = Math.min(...times);
    const slowest = Math.max(...times);

    console.log(`\n📈 Statistics:`);
    console.log(`   Average: ${avg}ms`);
    console.log(`   Fastest: ${fastest}ms`);
    console.log(`   Slowest: ${slowest}ms`);
    console.log(`   Range: ${slowest - fastest}ms`);
  });

  /**
   * Test 7: Benchmark local demo app pages
   *
   * Tests your local demo app (requires npm run demo:start)
   */
  test('benchmark local demo app pages', async ({ page }) => {
    // Skip if demo app is not running
    test.skip(process.env.SKIP_LOCAL_TESTS === 'true', 'Skipping local tests');

    console.log('\n🔍 Testing: Local Demo App Benchmark\n');
    console.log('📝 Note: Make sure demo app is running (npm run demo:start)\n');

    const localPages = [
      { name: 'Todo App', url: TEST_URLS.demoApp },
      { name: 'Login Page', url: TEST_URLS.demoLogin },
      { name: 'Payment Page', url: TEST_URLS.demoPayment },
    ];

    const results: Array<{ name: string; loadTime: number; timing: NavigationMetrics }> = [];

    for (const pageInfo of localPages) {
      try {
        const loadTime = await perfHelper.measurePageLoad(page, pageInfo.url);
        const timing = await perfHelper.getNavigationTiming(page);
        results.push({ name: pageInfo.name, loadTime, timing });
      } catch (error) {
        console.log(`   ⚠️  Could not load ${pageInfo.name} - is the demo app running?`);
      }
    }

    if (results.length === 0) {
      console.log('\n⚠️  No pages could be tested. Start the demo app with: npm run demo:start');
      return;
    }

    // Print detailed results
    console.log('\n📊 Local App Performance Results:');
    console.log('┌─────────────────┬────────────┬────────────┬────────────┐');
    console.log('│ Page            │ Load Time  │ TTFB       │ DOM Ready  │');
    console.log('├─────────────────┼────────────┼────────────┼────────────┤');

    for (const result of results) {
      console.log(
        `│ ${result.name.padEnd(15)} │ ${String(result.loadTime + 'ms').padStart(8)}   │ ${String(Math.round(result.timing.ttfb) + 'ms').padStart(8)}   │ ${String(Math.round(result.timing.domContentLoaded) + 'ms').padStart(8)}   │`
      );
    }

    console.log('└─────────────────┴────────────┴────────────┴────────────┘');

    // Local pages should be very fast
    for (const result of results) {
      expect(result.loadTime, `${result.name} should load quickly`).toBeLessThan(THRESHOLDS.localApp);
    }
  });
});

// ============================================
// TEST SUITE: Custom Thresholds
// ============================================

test.describe('📊 Custom Threshold Assertions', () => {
  /**
   * Test 8: Set and assert custom performance thresholds
   *
   * Different pages may have different acceptable load times.
   */
  test('custom thresholds per page type', async ({ page }) => {
    console.log('\n🔍 Testing: Custom thresholds\n');

    // Define custom thresholds for different page types
    const pageThresholds = {
      landing: { load: 2000, ttfb: 400 },
      app: { load: 3000, ttfb: 600 },
      dashboard: { load: 4000, ttfb: 800 },
    };

    // Test a page with custom thresholds
    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });
    const timing = await perfHelper.getNavigationTiming(page);

    console.log('🎯 Testing against "app" thresholds:');
    console.log(`   Page Load: ${timing.fullLoad}ms (max: ${pageThresholds.app.load}ms)`);
    console.log(`   TTFB: ${timing.ttfb}ms (max: ${pageThresholds.app.ttfb}ms)`);

    // Create helper with custom thresholds
    const customHelper = new PerformanceHelper({
      pageLoad: pageThresholds.app.load,
      ttfb: pageThresholds.app.ttfb,
    });

    // Generate report with custom thresholds
    customHelper.generatePerformanceReport(timing, TEST_URLS.playwrightTodo);

    // Assert with custom thresholds
    expect(timing.fullLoad).toBeLessThan(pageThresholds.app.load);
    expect(timing.ttfb).toBeLessThan(pageThresholds.app.ttfb);
  });

  /**
   * Test 9: Dynamic threshold based on network conditions
   *
   * Thresholds can be adjusted based on expected network conditions.
   */
  test('dynamic thresholds based on context', async ({ page }) => {
    console.log('\n🔍 Testing: Dynamic threshold adjustment\n');

    // Simulate different network conditions with different thresholds
    const contexts = [
      { name: 'Fast Network', multiplier: 1.0 },
      { name: 'Medium Network', multiplier: 1.5 },
      { name: 'Slow Network', multiplier: 2.5 },
    ];

    const baseThreshold = 2000; // 2 seconds base

    const loadTime = await perfHelper.measurePageLoad(page, TEST_URLS.playwrightTodo);

    console.log(`📊 Measured Load Time: ${loadTime}ms\n`);
    console.log('Testing against different network thresholds:');
    console.log('─'.repeat(50));

    for (const context of contexts) {
      const adjustedThreshold = baseThreshold * context.multiplier;
      const status = loadTime <= adjustedThreshold ? '✅ PASS' : '❌ FAIL';
      console.log(`${status} ${context.name}: ${loadTime}ms <= ${adjustedThreshold}ms`);
    }
  });
});

// ============================================
// TEST SUITE: Network Throttling
// ============================================

test.describe('📊 Network Throttling (3G Simulation)', () => {
  /**
   * Test 10: Measure performance under simulated slow network
   *
   * Testing under throttled conditions helps understand
   * real-world performance for users on slower connections.
   */
  test('test under slow 3G conditions', async ({ browser }) => {
    console.log('\n🔍 Testing: Slow 3G Network Simulation\n');

    // Create a new context with network throttling via CDP
    const context = await browser.newContext();
    const page = await context.newPage();

    // Connect to Chrome DevTools Protocol for network throttling
    const client = await context.newCDPSession(page);

    // Apply Slow 3G throttling
    const slow3G = NETWORK_PRESETS['slow-3g'];
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: slow3G.downloadThroughput,
      uploadThroughput: slow3G.uploadThroughput,
      latency: slow3G.latency,
    });

    console.log(`📶 Network Condition: ${slow3G.name}`);
    console.log(`   Download: ${(slow3G.downloadThroughput * 8 / 1024).toFixed(0)} Kbps`);
    console.log(`   Upload: ${(slow3G.uploadThroughput * 8 / 1024).toFixed(0)} Kbps`);
    console.log(`   Latency: ${slow3G.latency}ms\n`);

    // Measure load time under throttled conditions
    const loadTime = await perfHelper.measurePageLoad(page, TEST_URLS.playwrightTodo);

    console.log(`⏱️  Load Time (Slow 3G): ${loadTime}ms`);

    // Under 3G, we expect slower load times - adjust threshold
    const throttledThreshold = 15000; // 15 seconds for slow 3G
    console.log(`🎯 Threshold (Slow 3G): ${throttledThreshold}ms`);
    console.log(`📊 Status: ${loadTime <= throttledThreshold ? '✅ PASS' : '❌ FAIL'}`);

    expect(loadTime).toBeLessThan(throttledThreshold);

    await context.close();
  });

  /**
   * Test 11: Compare performance across network conditions
   *
   * Compare how the same page performs under different network speeds.
   */
  test('compare across network conditions', async ({ browser }) => {
    console.log('\n🔍 Testing: Network Condition Comparison\n');

    const conditions = [
      { name: 'No Throttling', preset: null },
      { name: 'WiFi', preset: NETWORK_PRESETS['wifi'] },
      { name: 'Fast 3G', preset: NETWORK_PRESETS['fast-3g'] },
    ];

    const results: Array<{ name: string; loadTime: number }> = [];

    for (const condition of conditions) {
      const context = await browser.newContext();
      const page = await context.newPage();

      if (condition.preset) {
        const client = await context.newCDPSession(page);
        await client.send('Network.emulateNetworkConditions', {
          offline: false,
          downloadThroughput: condition.preset.downloadThroughput,
          uploadThroughput: condition.preset.uploadThroughput,
          latency: condition.preset.latency,
        });
      }

      const loadTime = await perfHelper.measurePageLoad(page, TEST_URLS.playwrightTodo);
      results.push({ name: condition.name, loadTime });

      await context.close();
    }

    // Print comparison table
    console.log('📊 Load Time by Network Condition:');
    console.log('┌─────────────────────┬──────────────┬─────────────────┐');
    console.log('│ Network Condition   │ Load Time    │ Difference      │');
    console.log('├─────────────────────┼──────────────┼─────────────────┤');

    const baseline = results[0].loadTime;
    for (const result of results) {
      const diff = result.loadTime - baseline;
      const diffStr = diff === 0 ? 'baseline' : `+${diff}ms (${((diff / baseline) * 100).toFixed(0)}%)`;
      console.log(
        `│ ${result.name.padEnd(19)} │ ${String(result.loadTime + 'ms').padStart(10)}   │ ${diffStr.padStart(15)} │`
      );
    }

    console.log('└─────────────────────┴──────────────┴─────────────────┘');

    // Slower networks should result in slower load times
    expect(results[2].loadTime).toBeGreaterThan(results[0].loadTime);
  });

  /**
   * Test 12: Test offline behavior
   *
   * Verify how the application handles offline conditions.
   */
  test('test offline behavior', async ({ browser }) => {
    console.log('\n🔍 Testing: Offline Behavior\n');

    const context = await browser.newContext();
    const page = await context.newPage();

    // First, load the page normally to cache it
    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });
    console.log('✅ Page loaded initially');

    // Now go offline
    const client = await context.newCDPSession(page);
    await client.send('Network.emulateNetworkConditions', {
      offline: true,
      downloadThroughput: 0,
      uploadThroughput: 0,
      latency: 0,
    });

    console.log('📴 Network set to offline');

    // Try to reload - this tests service worker/cache behavior
    try {
      await page.reload({ timeout: 5000 });
      console.log('✅ Page reloaded from cache');
    } catch (error) {
      console.log('⚠️  Page could not reload (no service worker/cache)');
    }

    await context.close();
  });
});

// ============================================
// TEST SUITE: Resource Analysis
// ============================================

test.describe('📊 Resource Analysis', () => {
  /**
   * Test 13: Identify slow-loading resources
   *
   * Find resources that take too long to load.
   */
  test('identify slow resources', async ({ page }) => {
    console.log('\n🔍 Testing: Slow Resource Detection\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    // Get resources that took longer than 200ms
    const slowResources = await perfHelper.getSlowResources(page, 200);

    if (slowResources.length > 0) {
      console.log('🐢 Slow Resources (>200ms):');
      console.log('┌─────────────────────────────────────────────┬──────────┬──────────┐');
      console.log('│ Resource                                    │ Duration │ Type     │');
      console.log('├─────────────────────────────────────────────┼──────────┼──────────┤');

      for (const resource of slowResources.slice(0, 10)) {
        // Show first 10
        const name = resource.name.length > 43
          ? '...' + resource.name.slice(-40)
          : resource.name;
        console.log(
          `│ ${name.padEnd(43)} │ ${String(resource.duration + 'ms').padStart(6)}   │ ${resource.type.padEnd(8)} │`
        );
      }

      console.log('└─────────────────────────────────────────────┴──────────┴──────────┘');

      if (slowResources.length > 10) {
        console.log(`   ... and ${slowResources.length - 10} more slow resources`);
      }
    } else {
      console.log('✅ No slow resources detected!');
    }
  });

  /**
   * Test 14: Resource count analysis
   *
   * Analyze the number and types of resources loaded.
   */
  test('analyze resource counts', async ({ page }) => {
    console.log('\n🔍 Testing: Resource Count Analysis\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    const resources = await perfHelper.getResourceTiming(page);

    // Group by type
    const byType: Record<string, { count: number; totalTime: number }> = {};

    for (const resource of resources) {
      const type = resource.initiatorType || 'other';
      if (!byType[type]) {
        byType[type] = { count: 0, totalTime: 0 };
      }
      byType[type].count++;
      byType[type].totalTime += resource.duration;
    }

    console.log('📦 Resources by Type:');
    console.log('┌────────────────┬───────────┬───────────────┬───────────────┐');
    console.log('│ Type           │ Count     │ Total Time    │ Avg Time      │');
    console.log('├────────────────┼───────────┼───────────────┼───────────────┤');

    for (const [type, data] of Object.entries(byType)) {
      const avgTime = Math.round(data.totalTime / data.count);
      console.log(
        `│ ${type.padEnd(14)} │ ${String(data.count).padStart(7)}   │ ${String(Math.round(data.totalTime) + 'ms').padStart(11)}   │ ${String(avgTime + 'ms').padStart(11)}   │`
      );
    }

    console.log('└────────────────┴───────────┴───────────────┴───────────────┘');
    console.log(`\n📊 Total Resources: ${resources.length}`);
  });
});
