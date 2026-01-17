/**
 * ============================================
 * CORE WEB VITALS TESTS
 * ============================================
 * Day 9: Performance Testing Basics
 *
 * Core Web Vitals are Google's essential metrics for
 * measuring user experience on the web. They directly
 * impact SEO rankings and user satisfaction.
 *
 * The Three Core Web Vitals:
 * 1. LCP (Largest Contentful Paint) - Loading performance
 * 2. FID (First Input Delay) - Interactivity
 * 3. CLS (Cumulative Layout Shift) - Visual stability
 *
 * Run these tests with:
 * npx playwright test tests/performance/core-web-vitals.spec.ts
 */

import { test, expect } from '@playwright/test';
import { PerformanceHelper } from '../../utils/performance-helper';
import { CoreWebVitals, DEFAULT_THRESHOLDS } from '../../types/performance.types';

// ============================================
// TEST CONFIGURATION
// ============================================

// URLs for Core Web Vitals testing
const TEST_URLS = {
  // Your local demo app
  demoApp: 'http://localhost:3000',

  // External sites for real-world testing (using reliable, fast-loading sites)
  playwrightTodo: 'https://demo.playwright.dev/todomvc',
  exampleSite: 'https://example.com',
};

// Google's recommended thresholds for Core Web Vitals
const GOOGLE_THRESHOLDS = {
  lcp: {
    good: 2500,          // ≤ 2.5s is good
    needsImprovement: 4000, // ≤ 4.0s needs improvement
    // > 4.0s is poor
  },
  fid: {
    good: 100,           // ≤ 100ms is good
    needsImprovement: 300,  // ≤ 300ms needs improvement
    // > 300ms is poor
  },
  cls: {
    good: 0.1,           // ≤ 0.1 is good
    needsImprovement: 0.25, // ≤ 0.25 needs improvement
    // > 0.25 is poor
  },
};

// Create helper instance
const perfHelper = new PerformanceHelper();

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get the rating for a Core Web Vital metric
 */
function getVitalRating(
  metric: 'lcp' | 'fid' | 'cls',
  value: number
): { rating: string; emoji: string; color: string } {
  const thresholds = GOOGLE_THRESHOLDS[metric];

  if (value <= thresholds.good) {
    return { rating: 'Good', emoji: '🟢', color: 'green' };
  } else if (value <= thresholds.needsImprovement) {
    return { rating: 'Needs Improvement', emoji: '🟡', color: 'yellow' };
  } else {
    return { rating: 'Poor', emoji: '🔴', color: 'red' };
  }
}

/**
 * Print a detailed Core Web Vitals report
 */
function printVitalsReport(vitals: CoreWebVitals, url: string): void {
  console.log('\n');
  console.log('═'.repeat(70));
  console.log('📊 CORE WEB VITALS REPORT');
  console.log('═'.repeat(70));
  console.log(`🌐 URL: ${url}`);
  console.log(`📅 Timestamp: ${new Date().toISOString()}`);
  console.log('');

  // LCP
  const lcpRating = getVitalRating('lcp', vitals.lcp);
  console.log('┌─────────────────────────────────────────────────────────────────┐');
  console.log('│ 🖼️  LARGEST CONTENTFUL PAINT (LCP)                               │');
  console.log('├─────────────────────────────────────────────────────────────────┤');
  console.log(`│ Measures: When the largest content element becomes visible      │`);
  console.log(`│ Value: ${String(vitals.lcp.toFixed(0) + 'ms').padEnd(10)} | Threshold: ≤2500ms | ${lcpRating.emoji} ${lcpRating.rating.padEnd(17)} │`);
  console.log('└─────────────────────────────────────────────────────────────────┘');
  console.log('');

  // FID
  const fidRating = getVitalRating('fid', vitals.fid);
  console.log('┌─────────────────────────────────────────────────────────────────┐');
  console.log('│ 👆 FIRST INPUT DELAY (FID)                                       │');
  console.log('├─────────────────────────────────────────────────────────────────┤');
  console.log(`│ Measures: Time from first interaction to browser response       │`);
  console.log(`│ Value: ${String(vitals.fid.toFixed(0) + 'ms').padEnd(10)} | Threshold: ≤100ms  | ${fidRating.emoji} ${fidRating.rating.padEnd(17)} │`);
  console.log('└─────────────────────────────────────────────────────────────────┘');
  console.log('');

  // CLS
  const clsRating = getVitalRating('cls', vitals.cls);
  console.log('┌─────────────────────────────────────────────────────────────────┐');
  console.log('│ 📐 CUMULATIVE LAYOUT SHIFT (CLS)                                 │');
  console.log('├─────────────────────────────────────────────────────────────────┤');
  console.log(`│ Measures: Unexpected layout shifts during page lifetime         │`);
  console.log(`│ Value: ${String(vitals.cls.toFixed(4)).padEnd(10)} | Threshold: ≤0.1    | ${clsRating.emoji} ${clsRating.rating.padEnd(17)} │`);
  console.log('└─────────────────────────────────────────────────────────────────┘');

  // FCP (bonus metric)
  if (vitals.fcp) {
    console.log('');
    console.log('┌─────────────────────────────────────────────────────────────────┐');
    console.log('│ 🎨 FIRST CONTENTFUL PAINT (FCP) - Bonus Metric                  │');
    console.log('├─────────────────────────────────────────────────────────────────┤');
    console.log(`│ Measures: When first content is painted to screen              │`);
    const fcpGood = vitals.fcp <= 1800;
    console.log(`│ Value: ${String(vitals.fcp.toFixed(0) + 'ms').padEnd(10)} | Threshold: ≤1800ms | ${fcpGood ? '🟢 Good' : '🟡 Needs Work'}            │`);
    console.log('└─────────────────────────────────────────────────────────────────┘');
  }

  console.log('');
  console.log('═'.repeat(70));

  // Overall assessment
  const allGood =
    vitals.lcp <= GOOGLE_THRESHOLDS.lcp.good &&
    vitals.fid <= GOOGLE_THRESHOLDS.fid.good &&
    vitals.cls <= GOOGLE_THRESHOLDS.cls.good;

  const anyPoor =
    vitals.lcp > GOOGLE_THRESHOLDS.lcp.needsImprovement ||
    vitals.fid > GOOGLE_THRESHOLDS.fid.needsImprovement ||
    vitals.cls > GOOGLE_THRESHOLDS.cls.needsImprovement;

  if (allGood) {
    console.log('✅ OVERALL: All Core Web Vitals pass Google\'s recommended thresholds!');
  } else if (anyPoor) {
    console.log('❌ OVERALL: One or more Core Web Vitals are in the "Poor" range.');
  } else {
    console.log('⚠️  OVERALL: Some Core Web Vitals need improvement.');
  }
  console.log('');
}

// ============================================
// TEST SUITE: Largest Contentful Paint (LCP)
// ============================================

test.describe('🖼️ Largest Contentful Paint (LCP)', () => {
  /**
   * Test 1: Measure LCP and assert it meets threshold
   *
   * LCP measures loading performance - specifically, when the
   * largest content element (image, video, or text block)
   * becomes visible in the viewport.
   *
   * Good: ≤ 2.5s | Needs Improvement: ≤ 4.0s | Poor: > 4.0s
   */
  test('LCP should be under 2.5 seconds', async ({ page }) => {
    console.log('\n🔍 Testing: Largest Contentful Paint (LCP)\n');
    console.log('📝 What is LCP?');
    console.log('   LCP measures when the largest content element becomes visible.');
    console.log('   This could be an image, video poster, or large text block.\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    // Wait for LCP to be measured
    await page.waitForTimeout(2000);

    const vitals = await perfHelper.getCoreWebVitals(page);

    const lcpRating = getVitalRating('lcp', vitals.lcp);
    console.log(`📊 LCP Result: ${vitals.lcp.toFixed(0)}ms`);
    console.log(`🎯 Threshold: ≤ ${GOOGLE_THRESHOLDS.lcp.good}ms`);
    console.log(`📈 Rating: ${lcpRating.emoji} ${lcpRating.rating}`);

    // Assert LCP is good
    expect(
      vitals.lcp,
      `LCP of ${vitals.lcp}ms exceeds good threshold of ${GOOGLE_THRESHOLDS.lcp.good}ms`
    ).toBeLessThanOrEqual(GOOGLE_THRESHOLDS.lcp.good);
  });

  /**
   * Test 2: Identify the LCP element
   *
   * Knowing which element is the LCP helps optimize it.
   */
  test('identify LCP element', async ({ page }) => {
    console.log('\n🔍 Testing: LCP Element Identification\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });
    await page.waitForTimeout(2000);

    const lcpElement = await perfHelper.getLCPElement(page);

    if (lcpElement) {
      console.log('📦 LCP Element Found:');
      console.log(`   Tag: <${lcpElement.tagName.toLowerCase()}>`);
      console.log(`   ID: ${lcpElement.id || '(none)'}`);
      console.log(`   Class: ${lcpElement.className || '(none)'}`);
      console.log(`   Size: ${lcpElement.size} pixels²`);
      console.log('\n💡 Optimization Tips:');
      console.log('   - Preload this element if it\'s an image');
      console.log('   - Use responsive images with srcset');
      console.log('   - Consider lazy loading for below-fold images');
    } else {
      console.log('⚠️  Could not identify LCP element');
    }
  });
});

// ============================================
// TEST SUITE: Cumulative Layout Shift (CLS)
// ============================================

test.describe('📐 Cumulative Layout Shift (CLS)', () => {
  /**
   * Test 3: Measure CLS and assert it meets threshold
   *
   * CLS measures visual stability - how much the page layout
   * shifts unexpectedly during loading.
   *
   * Good: ≤ 0.1 | Needs Improvement: ≤ 0.25 | Poor: > 0.25
   */
  test('CLS should be under 0.1', async ({ page }) => {
    console.log('\n🔍 Testing: Cumulative Layout Shift (CLS)\n');
    console.log('📝 What is CLS?');
    console.log('   CLS measures unexpected layout shifts during page load.');
    console.log('   High CLS means elements are moving around unexpectedly.');
    console.log('   This frustrates users who may click the wrong thing!\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    // Wait for any layout shifts to occur
    await page.waitForTimeout(2000);

    const vitals = await perfHelper.getCoreWebVitals(page);

    const clsRating = getVitalRating('cls', vitals.cls);
    console.log(`📊 CLS Result: ${vitals.cls.toFixed(4)}`);
    console.log(`🎯 Threshold: ≤ ${GOOGLE_THRESHOLDS.cls.good}`);
    console.log(`📈 Rating: ${clsRating.emoji} ${clsRating.rating}`);

    // Assert CLS is good
    expect(
      vitals.cls,
      `CLS of ${vitals.cls} exceeds good threshold of ${GOOGLE_THRESHOLDS.cls.good}`
    ).toBeLessThanOrEqual(GOOGLE_THRESHOLDS.cls.good);
  });

  /**
   * Test 4: Monitor CLS during user interaction
   *
   * CLS can occur not just during load, but also during interaction.
   */
  test('monitor CLS during page interaction', async ({ page }) => {
    console.log('\n🔍 Testing: CLS During Interaction\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    // Get initial CLS
    let vitals = await perfHelper.getCoreWebVitals(page);
    const initialCLS = vitals.cls;
    console.log(`📊 Initial CLS: ${initialCLS.toFixed(4)}`);

    // Perform some interactions
    const input = page.locator('.new-todo');
    if (await input.isVisible()) {
      await input.fill('Test Todo Item');
      await input.press('Enter');
      await page.waitForTimeout(500);
    }

    // Get CLS after interaction
    vitals = await perfHelper.getCoreWebVitals(page);
    const finalCLS = vitals.cls;

    console.log(`📊 Final CLS: ${finalCLS.toFixed(4)}`);
    console.log(`📊 CLS Change: ${(finalCLS - initialCLS).toFixed(4)}`);

    if (finalCLS === initialCLS) {
      console.log('✅ No additional layout shifts during interaction');
    } else {
      console.log('⚠️  Layout shifts occurred during interaction');
    }

    expect(finalCLS).toBeLessThanOrEqual(GOOGLE_THRESHOLDS.cls.needsImprovement);
  });
});

// ============================================
// TEST SUITE: First Input Delay (FID)
// ============================================

test.describe('👆 First Input Delay (FID)', () => {
  /**
   * Test 5: Approximate FID measurement
   *
   * FID measures the time from when a user first interacts
   * with the page to when the browser responds.
   *
   * NOTE: True FID requires real user interaction. In automated
   * tests, we approximate using Total Blocking Time (TBT) or
   * measure long tasks that would block the main thread.
   *
   * Good: ≤ 100ms | Needs Improvement: ≤ 300ms | Poor: > 300ms
   */
  test('FID approximation should be under 100ms', async ({ page }) => {
    console.log('\n🔍 Testing: First Input Delay (FID)\n');
    console.log('📝 What is FID?');
    console.log('   FID measures the delay between first user interaction');
    console.log('   and the browser\'s response to that interaction.');
    console.log('   High FID means the page feels unresponsive.\n');
    console.log('⚠️  Note: True FID requires real user interaction.');
    console.log('   We approximate using Total Blocking Time (TBT).\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });
    await page.waitForTimeout(1000);

    const vitals = await perfHelper.getCoreWebVitals(page);

    const fidRating = getVitalRating('fid', vitals.fid);
    console.log(`📊 FID Approximation: ${vitals.fid.toFixed(0)}ms`);
    console.log(`🎯 Threshold: ≤ ${GOOGLE_THRESHOLDS.fid.good}ms`);
    console.log(`📈 Rating: ${fidRating.emoji} ${fidRating.rating}`);

    // Assert FID is good
    expect(
      vitals.fid,
      `FID of ${vitals.fid}ms exceeds good threshold of ${GOOGLE_THRESHOLDS.fid.good}ms`
    ).toBeLessThanOrEqual(GOOGLE_THRESHOLDS.fid.good);
  });

  /**
   * Test 6: Measure actual input responsiveness
   *
   * While not true FID, we can measure how long it takes
   * for the browser to respond to an input event.
   */
  test('measure input responsiveness', async ({ page }) => {
    console.log('\n🔍 Testing: Input Responsiveness\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    // Wait for page to be fully interactive
    await page.waitForLoadState('networkidle');

    // Measure time to respond to input
    const inputDelay = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        const start = performance.now();

        // Simulate an input event
        const event = new Event('input', { bubbles: true });
        document.body.dispatchEvent(event);

        // Use requestAnimationFrame to measure when browser is ready
        requestAnimationFrame(() => {
          resolve(performance.now() - start);
        });
      });
    });

    console.log(`📊 Input Response Time: ${inputDelay.toFixed(2)}ms`);
    console.log(`🎯 Target: < 100ms for responsive feel`);
    console.log(`📈 Status: ${inputDelay < 100 ? '✅ Responsive' : '⚠️ May feel sluggish'}`);

    expect(inputDelay).toBeLessThan(100);
  });
});

// ============================================
// TEST SUITE: Complete Core Web Vitals Assessment
// ============================================

test.describe('📊 Complete Core Web Vitals Assessment', () => {
  /**
   * Test 7: Full Core Web Vitals report for a page
   */
  test('complete vitals assessment for demo app', async ({ page }) => {
    console.log('\n🔍 Testing: Complete Core Web Vitals Assessment\n');

    // Skip if demo app not running
    try {
      await page.goto(TEST_URLS.demoApp, { waitUntil: 'load', timeout: 5000 });
    } catch {
      console.log('⚠️  Demo app not running. Testing with external site.\n');
      await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });
    }

    // Wait for metrics to stabilize
    await page.waitForTimeout(2000);

    const vitals = await perfHelper.getCoreWebVitals(page);

    // Print detailed report
    printVitalsReport(vitals, page.url());

    // Assert all vitals are at least "needs improvement" or better
    expect(vitals.lcp).toBeLessThanOrEqual(GOOGLE_THRESHOLDS.lcp.needsImprovement);
    expect(vitals.cls).toBeLessThanOrEqual(GOOGLE_THRESHOLDS.cls.needsImprovement);
    expect(vitals.fid).toBeLessThanOrEqual(GOOGLE_THRESHOLDS.fid.needsImprovement);
  });

  /**
   * Test 8: Assert all Core Web Vitals pass Google's thresholds
   */
  test('all vitals should pass Google thresholds', async ({ page }) => {
    console.log('\n🔍 Testing: Google Threshold Compliance\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });
    await page.waitForTimeout(2000);

    const vitals = await perfHelper.getCoreWebVitals(page);

    // Use helper's assertion method
    perfHelper.assertCoreWebVitals(vitals);
  });

  /**
   * Test 9: Compare Core Web Vitals across pages
   */
  test('compare vitals across multiple pages', async ({ page }) => {
    console.log('\n🔍 Testing: Cross-Page Vitals Comparison\n');

    const pagesToTest = [
      { name: 'Playwright Todo', url: TEST_URLS.playwrightTodo },
      { name: 'Example Site', url: TEST_URLS.exampleSite },
    ];

    const results: Array<{ name: string; vitals: CoreWebVitals }> = [];

    for (const pageInfo of pagesToTest) {
      await page.goto(pageInfo.url, { waitUntil: 'load' });
      await page.waitForTimeout(2000);

      const vitals = await perfHelper.getCoreWebVitals(page);
      results.push({ name: pageInfo.name, vitals });
    }

    // Print comparison table
    console.log('📊 Core Web Vitals Comparison:');
    console.log('┌─────────────────────┬──────────┬──────────┬──────────┐');
    console.log('│ Page                │ LCP      │ CLS      │ FID      │');
    console.log('├─────────────────────┼──────────┼──────────┼──────────┤');

    for (const result of results) {
      const lcpStr = `${result.vitals.lcp.toFixed(0)}ms`;
      const clsStr = result.vitals.cls.toFixed(3);
      const fidStr = `${result.vitals.fid.toFixed(0)}ms`;

      console.log(
        `│ ${result.name.padEnd(19)} │ ${lcpStr.padStart(6)}   │ ${clsStr.padStart(6)}   │ ${fidStr.padStart(6)}   │`
      );
    }

    console.log('└─────────────────────┴──────────┴──────────┴──────────┘');

    // Rating summary
    console.log('\n📈 Rating Summary:');
    for (const result of results) {
      const lcpRating = getVitalRating('lcp', result.vitals.lcp);
      const clsRating = getVitalRating('cls', result.vitals.cls);
      const fidRating = getVitalRating('fid', result.vitals.fid);

      console.log(`   ${result.name}:`);
      console.log(`     LCP: ${lcpRating.emoji} | CLS: ${clsRating.emoji} | FID: ${fidRating.emoji}`);
    }
  });
});

// ============================================
// TEST SUITE: Performance Budgets
// ============================================

test.describe('💰 Performance Budgets', () => {
  /**
   * Test 10: Define and enforce performance budgets
   *
   * Performance budgets are limits you set for metrics.
   * If a metric exceeds its budget, the test fails.
   */
  test('enforce performance budget', async ({ page }) => {
    console.log('\n🔍 Testing: Performance Budget Enforcement\n');

    // Define the budget
    const budget = {
      lcp: 2500,   // 2.5 seconds
      cls: 0.1,    // 0.1 score
      fid: 100,    // 100ms
      fcp: 1800,   // 1.8 seconds
    };

    console.log('💰 Performance Budget:');
    console.log(`   LCP: ≤ ${budget.lcp}ms`);
    console.log(`   CLS: ≤ ${budget.cls}`);
    console.log(`   FID: ≤ ${budget.fid}ms`);
    console.log(`   FCP: ≤ ${budget.fcp}ms`);
    console.log('');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });
    await page.waitForTimeout(2000);

    const vitals = await perfHelper.getCoreWebVitals(page);

    // Check each metric against budget
    const results = [
      { name: 'LCP', value: vitals.lcp, budget: budget.lcp, unit: 'ms' },
      { name: 'CLS', value: vitals.cls, budget: budget.cls, unit: '' },
      { name: 'FID', value: vitals.fid, budget: budget.fid, unit: 'ms' },
    ];

    if (vitals.fcp) {
      results.push({ name: 'FCP', value: vitals.fcp, budget: budget.fcp, unit: 'ms' });
    }

    console.log('📊 Budget Compliance:');
    console.log('┌────────────┬────────────┬────────────┬──────────┐');
    console.log('│ Metric     │ Actual     │ Budget     │ Status   │');
    console.log('├────────────┼────────────┼────────────┼──────────┤');

    let allPassed = true;
    for (const result of results) {
      const passed = result.value <= result.budget;
      if (!passed) allPassed = false;

      const valueStr = result.unit
        ? `${result.value.toFixed(0)}${result.unit}`
        : result.value.toFixed(3);
      const budgetStr = result.unit
        ? `${result.budget}${result.unit}`
        : String(result.budget);
      const status = passed ? '✅ PASS' : '❌ OVER';

      console.log(
        `│ ${result.name.padEnd(10)} │ ${valueStr.padStart(8)}   │ ${budgetStr.padStart(8)}   │ ${status.padEnd(8)} │`
      );
    }

    console.log('└────────────┴────────────┴────────────┴──────────┘');

    // Overall result
    console.log(`\n📊 Overall: ${allPassed ? '✅ Within Budget' : '❌ Over Budget'}`);

    // Assert all metrics are within budget
    expect(vitals.lcp, 'LCP over budget').toBeLessThanOrEqual(budget.lcp);
    expect(vitals.cls, 'CLS over budget').toBeLessThanOrEqual(budget.cls);
    expect(vitals.fid, 'FID over budget').toBeLessThanOrEqual(budget.fid);
  });

  /**
   * Test 11: Progressive performance budget
   *
   * Start with lenient budgets and tighten over time.
   */
  test('progressive budget (track improvement)', async ({ page }) => {
    console.log('\n🔍 Testing: Progressive Performance Budget\n');

    // Define budgets at different stages
    const budgetStages = {
      initial: { lcp: 4000, cls: 0.25, fid: 300 },   // Lenient
      improved: { lcp: 3000, cls: 0.15, fid: 200 },  // Better
      target: { lcp: 2500, cls: 0.1, fid: 100 },     // Goal
    };

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });
    await page.waitForTimeout(2000);

    const vitals = await perfHelper.getCoreWebVitals(page);

    console.log('📊 Budget Stage Achievement:');
    console.log('─'.repeat(60));

    for (const [stage, budget] of Object.entries(budgetStages)) {
      const lcpPass = vitals.lcp <= budget.lcp;
      const clsPass = vitals.cls <= budget.cls;
      const fidPass = vitals.fid <= budget.fid;
      const allPass = lcpPass && clsPass && fidPass;

      const stageEmoji = allPass ? '✅' : '❌';
      console.log(`${stageEmoji} ${stage.toUpperCase()} Stage:`);
      console.log(`   LCP: ${vitals.lcp.toFixed(0)}ms ≤ ${budget.lcp}ms ${lcpPass ? '✓' : '✗'}`);
      console.log(`   CLS: ${vitals.cls.toFixed(3)} ≤ ${budget.cls} ${clsPass ? '✓' : '✗'}`);
      console.log(`   FID: ${vitals.fid.toFixed(0)}ms ≤ ${budget.fid}ms ${fidPass ? '✓' : '✗'}`);
      console.log('');
    }

    // For the test, we'll use the "improved" budget as the target
    expect(vitals.lcp).toBeLessThanOrEqual(budgetStages.improved.lcp);
    expect(vitals.cls).toBeLessThanOrEqual(budgetStages.improved.cls);
    expect(vitals.fid).toBeLessThanOrEqual(budgetStages.improved.fid);
  });
});

// ============================================
// TEST SUITE: Real-World Testing
// ============================================

test.describe('🌍 Real-World Core Web Vitals', () => {
  /**
   * Test 12: Test a real production website
   */
  test('measure real-world site performance', async ({ page }) => {
    console.log('\n🔍 Testing: Real-World Site Performance\n');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });

    // Wait longer for real sites to fully load
    await page.waitForTimeout(3000);

    const vitals = await perfHelper.getCoreWebVitals(page);

    // Generate full report
    printVitalsReport(vitals, TEST_URLS.playwrightTodo);

    // For real-world sites, we're more lenient
    expect(vitals.lcp).toBeLessThanOrEqual(GOOGLE_THRESHOLDS.lcp.needsImprovement);
  });

  /**
   * Test 13: Mobile-simulated Core Web Vitals
   *
   * Mobile performance is often different from desktop.
   */
  test('mobile Core Web Vitals simulation', async ({ browser }) => {
    console.log('\n🔍 Testing: Mobile Core Web Vitals\n');

    // Create a mobile-like context
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 }, // iPhone X size
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
      isMobile: true,
      hasTouch: true,
    });

    const page = await context.newPage();

    // Apply mobile network throttling
    const client = await context.newCDPSession(page);
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: (1.6 * 1024 * 1024) / 8, // 1.6 Mbps (Fast 3G)
      uploadThroughput: (750 * 1024) / 8,
      latency: 150,
    });

    console.log('📱 Mobile Simulation:');
    console.log('   Device: iPhone X (375x812)');
    console.log('   Network: Fast 3G');
    console.log('');

    await page.goto(TEST_URLS.playwrightTodo, { waitUntil: 'load' });
    await page.waitForTimeout(3000);

    const vitals = await perfHelper.getCoreWebVitals(page);

    printVitalsReport(vitals, TEST_URLS.playwrightTodo + ' (Mobile)');

    // Mobile thresholds can be more lenient due to network conditions
    const mobileThresholds = {
      lcp: 4000,   // 4 seconds for mobile
      cls: 0.1,    // Same for CLS
      fid: 300,    // 300ms for mobile
    };

    expect(vitals.lcp).toBeLessThanOrEqual(mobileThresholds.lcp);
    expect(vitals.cls).toBeLessThanOrEqual(mobileThresholds.cls);
    expect(vitals.fid).toBeLessThanOrEqual(mobileThresholds.fid);

    await context.close();
  });
});
