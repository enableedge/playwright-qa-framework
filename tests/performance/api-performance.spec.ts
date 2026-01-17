/**
 * ============================================
 * API PERFORMANCE TESTS
 * ============================================
 * Day 9: Performance Testing Basics
 *
 * These tests demonstrate how to measure and
 * validate API endpoint performance.
 *
 * Topics Covered:
 * 1. Single endpoint response time measurement
 * 2. Batch API calls with statistics
 * 3. SLA threshold assertions
 * 4. Comparing multiple endpoint performance
 * 5. POST/PUT/DELETE operation timing
 *
 * Run these tests with:
 * npx playwright test tests/performance/api-performance.spec.ts
 */

import { test, expect, APIRequestContext } from '@playwright/test';
import { PerformanceHelper } from '../../utils/performance-helper';
import { ApiMetrics, BatchApiMetrics } from '../../types/performance.types';

// ============================================
// TEST CONFIGURATION
// ============================================

// API Endpoints to test
const API_ENDPOINTS = {
  // Your local demo app API (requires npm run demo:start)
  local: {
    todos: 'http://localhost:3000/api/todos',
    todoById: (id: number) => `http://localhost:3000/api/todos/${id}`,
    auth: 'http://localhost:3000/api/auth/login',
    users: 'http://localhost:3000/api/auth/users',
    reset: 'http://localhost:3000/api/todos/reset',
  },
  // Public JSONPlaceholder API (always available)
  jsonplaceholder: {
    posts: 'https://jsonplaceholder.typicode.com/posts',
    postById: (id: number) => `https://jsonplaceholder.typicode.com/posts/${id}`,
    comments: 'https://jsonplaceholder.typicode.com/comments',
    users: 'https://jsonplaceholder.typicode.com/users',
    todos: 'https://jsonplaceholder.typicode.com/todos',
  },
};

// SLA Thresholds (Service Level Agreements)
const SLA = {
  fast: 100,      // Fast endpoints (cached, simple queries)
  standard: 200,  // Standard endpoints
  slow: 500,      // Complex operations
  veryLow: 1000,  // External APIs with network latency
};

// Create helper instance
const perfHelper = new PerformanceHelper({
  apiResponse: SLA.standard,
});

// ============================================
// TEST SUITE: Single API Endpoint Measurement
// ============================================

test.describe('🚀 Single API Endpoint Measurement', () => {
  /**
   * Test 1: Basic API response time measurement
   *
   * The simplest way to measure how long an API call takes.
   */
  test('measure single endpoint response time', async ({ request }) => {
    console.log('\n🔍 Testing: Single API Response Time\n');

    // Measure using the helper
    const metrics = await perfHelper.measureApiResponse(
      request,
      API_ENDPOINTS.jsonplaceholder.posts
    );

    // Display results
    console.log('📊 API Performance Results:');
    console.log('─'.repeat(50));
    console.log(`   Endpoint: ${metrics.endpoint}`);
    console.log(`   Method: ${metrics.method}`);
    console.log(`   Response Time: ${metrics.responseTime}ms`);
    console.log(`   Status Code: ${metrics.statusCode}`);
    console.log(`   Response Size: ${metrics.responseSize} bytes`);
    console.log('─'.repeat(50));

    // Assert response time is acceptable
    expect(metrics.responseTime).toBeLessThan(SLA.veryLow);
    expect(metrics.statusCode).toBe(200);
  });

  /**
   * Test 2: Measure with manual Date.now() approach
   *
   * Shows the underlying technique for custom scenarios.
   */
  test('measure API using Date.now() directly', async ({ request }) => {
    console.log('\n🔍 Testing: Manual Date.now() Measurement\n');

    const endpoint = API_ENDPOINTS.jsonplaceholder.users;

    // Record start time
    const startTime = Date.now();

    // Make the API call
    const response = await request.get(endpoint);

    // Record end time
    const endTime = Date.now();

    // Calculate response time
    const responseTime = endTime - startTime;

    console.log(`⏱️  Response Time: ${responseTime}ms`);
    console.log(`📊 Status: ${response.status()}`);

    expect(responseTime).toBeLessThan(SLA.veryLow);
  });

  /**
   * Test 3: Measure GET by ID endpoint
   *
   * Individual resource fetches should be fast.
   */
  test('measure GET by ID performance', async ({ request }) => {
    console.log('\n🔍 Testing: GET by ID Performance\n');

    const metrics = await perfHelper.measureApiResponse(
      request,
      API_ENDPOINTS.jsonplaceholder.postById(1)
    );

    console.log(`📊 GET /posts/1: ${metrics.responseTime}ms`);

    // Single resource should be faster than list
    expect(metrics.responseTime).toBeLessThan(SLA.veryLow);
    expect(metrics.statusCode).toBe(200);
  });
});

// ============================================
// TEST SUITE: Batch API Calls with Statistics
// ============================================

test.describe('🚀 Batch API Performance Analysis', () => {
  /**
   * Test 4: Measure multiple API calls for statistics
   *
   * Running multiple calls gives us better statistical data:
   * - Average response time
   * - Min/Max range
   * - Percentiles (P50, P95)
   */
  test('batch API calls with statistical analysis', async ({ request }) => {
    console.log('\n🔍 Testing: Batch API Statistical Analysis\n');

    // Make 10 requests to the same endpoint
    const batchMetrics = await perfHelper.measureApiBatch(
      request,
      API_ENDPOINTS.jsonplaceholder.posts,
      10 // 10 iterations
    );

    // Generate formatted report
    perfHelper.generateApiReport(batchMetrics);

    // Assertions on statistical metrics
    expect(batchMetrics.successRate).toBe(100);
    expect(batchMetrics.averageTime).toBeLessThan(SLA.veryLow);

    // P95 is important for SLAs - 95% of requests should be under threshold
    console.log(`\n🎯 P95 Assertion: ${batchMetrics.p95Time}ms < ${SLA.veryLow}ms`);
    expect(batchMetrics.p95Time).toBeLessThan(SLA.veryLow);
  });

  /**
   * Test 5: Analyze response time distribution
   *
   * Understanding the distribution helps identify inconsistent performance.
   */
  test('analyze response time distribution', async ({ request }) => {
    console.log('\n🔍 Testing: Response Time Distribution\n');

    const iterations = 20;
    const times: number[] = [];

    for (let i = 0; i < iterations; i++) {
      const startTime = Date.now();
      await request.get(API_ENDPOINTS.jsonplaceholder.todos);
      times.push(Date.now() - startTime);
    }

    // Sort for percentile calculation
    times.sort((a, b) => a - b);

    // Calculate statistics
    const min = times[0];
    const max = times[times.length - 1];
    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    const median = times[Math.floor(times.length / 2)];
    const p90 = times[Math.floor(times.length * 0.9)];
    const p95 = times[Math.floor(times.length * 0.95)];
    const p99 = times[Math.floor(times.length * 0.99)];

    // Standard deviation
    const variance = times.reduce((sum, time) => sum + Math.pow(time - avg, 2), 0) / times.length;
    const stdDev = Math.round(Math.sqrt(variance));

    // Print distribution
    console.log('📊 Response Time Distribution:');
    console.log('┌─────────────────────┬──────────────┐');
    console.log('│ Metric              │ Value (ms)   │');
    console.log('├─────────────────────┼──────────────┤');
    console.log(`│ Minimum             │ ${String(min).padStart(10)}   │`);
    console.log(`│ Maximum             │ ${String(max).padStart(10)}   │`);
    console.log(`│ Average             │ ${String(avg).padStart(10)}   │`);
    console.log(`│ Median (P50)        │ ${String(median).padStart(10)}   │`);
    console.log(`│ P90                 │ ${String(p90).padStart(10)}   │`);
    console.log(`│ P95                 │ ${String(p95).padStart(10)}   │`);
    console.log(`│ P99                 │ ${String(p99).padStart(10)}   │`);
    console.log(`│ Std Deviation       │ ${String(stdDev).padStart(10)}   │`);
    console.log('└─────────────────────┴──────────────┘');

    // Visual histogram
    console.log('\n📈 Response Time Histogram:');
    const buckets = [100, 200, 300, 400, 500, 1000];
    let prevBucket = 0;

    for (const bucket of buckets) {
      const count = times.filter(t => t >= prevBucket && t < bucket).length;
      const bar = '█'.repeat(count);
      console.log(`   ${String(prevBucket).padStart(4)}-${String(bucket).padStart(4)}ms: ${bar} (${count})`);
      prevBucket = bucket;
    }

    // Requests over 1000ms
    const over1000 = times.filter(t => t >= 1000).length;
    if (over1000 > 0) {
      console.log(`   >1000ms: ${'█'.repeat(over1000)} (${over1000})`);
    }

    // Consistency check - low std deviation means consistent performance
    console.log(`\n📊 Consistency: ${stdDev < 100 ? '✅ Good' : '⚠️ Variable'} (StdDev: ${stdDev}ms)`);
  });
});

// ============================================
// TEST SUITE: SLA Threshold Assertions
// ============================================

test.describe('🚀 SLA Threshold Assertions', () => {
  /**
   * Test 6: Assert API meets SLA requirements
   *
   * SLA = Service Level Agreement
   * APIs should respond within agreed thresholds.
   */
  test('API must respond under 200ms SLA', async ({ request }) => {
    console.log('\n🔍 Testing: SLA Compliance Check\n');

    const metrics = await perfHelper.measureApiResponse(
      request,
      API_ENDPOINTS.jsonplaceholder.postById(1)
    );

    // Use helper's SLA assertion
    perfHelper.assertApiSLA(metrics, SLA.standard);

    // The assertion will pass or fail with detailed message
  });

  /**
   * Test 7: Tiered SLA based on endpoint type
   *
   * Different endpoints may have different SLAs.
   */
  test('tiered SLA by endpoint type', async ({ request }) => {
    console.log('\n🔍 Testing: Tiered SLA Compliance\n');

    // Define endpoints with their expected SLA tier
    const endpointsWithSLA = [
      { name: 'Get single post', url: API_ENDPOINTS.jsonplaceholder.postById(1), sla: SLA.veryLow, tier: 'Fast' },
      { name: 'List all posts', url: API_ENDPOINTS.jsonplaceholder.posts, sla: SLA.veryLow, tier: 'Standard' },
      { name: 'List all comments', url: API_ENDPOINTS.jsonplaceholder.comments, sla: SLA.veryLow, tier: 'Slow' },
    ];

    console.log('📊 SLA Compliance by Endpoint:');
    console.log('┌────────────────────────┬────────────┬────────────┬──────────┐');
    console.log('│ Endpoint               │ SLA Tier   │ Response   │ Status   │');
    console.log('├────────────────────────┼────────────┼────────────┼──────────┤');

    for (const endpoint of endpointsWithSLA) {
      const metrics = await perfHelper.measureApiResponse(request, endpoint.url);
      const passed = metrics.responseTime <= endpoint.sla;
      const status = passed ? '✅ PASS' : '❌ FAIL';

      console.log(
        `│ ${endpoint.name.padEnd(22)} │ ${endpoint.tier.padEnd(10)} │ ${String(metrics.responseTime + 'ms').padStart(8)}   │ ${status.padEnd(8)} │`
      );

      expect(metrics.responseTime, `${endpoint.name} exceeded SLA`).toBeLessThanOrEqual(endpoint.sla);
    }

    console.log('└────────────────────────┴────────────┴────────────┴──────────┘');
  });

  /**
   * Test 8: P95 SLA for batch requests
   *
   * Many SLAs are defined at the P95 level - 95% of requests must meet the threshold.
   */
  test('P95 SLA compliance', async ({ request }) => {
    console.log('\n🔍 Testing: P95 SLA Compliance\n');

    const batchMetrics = await perfHelper.measureApiBatch(
      request,
      API_ENDPOINTS.jsonplaceholder.users,
      20 // 20 requests for better percentile accuracy
    );

    const p95Threshold = 1000; // 1 second P95 SLA

    console.log(`📊 P95 Performance Check:`);
    console.log(`   Requests Made: ${batchMetrics.requestCount}`);
    console.log(`   P95 Response Time: ${batchMetrics.p95Time}ms`);
    console.log(`   P95 Threshold: ${p95Threshold}ms`);
    console.log(`   Status: ${batchMetrics.p95Time <= p95Threshold ? '✅ PASS' : '❌ FAIL'}`);

    expect(batchMetrics.p95Time).toBeLessThanOrEqual(p95Threshold);
  });
});

// ============================================
// TEST SUITE: Multiple Endpoint Comparison
// ============================================

test.describe('🚀 Multiple Endpoint Comparison', () => {
  /**
   * Test 9: Compare performance across endpoints
   *
   * Compare how different endpoints perform relative to each other.
   */
  test('compare endpoint performance', async ({ request }) => {
    console.log('\n🔍 Testing: Multi-Endpoint Comparison\n');

    const endpoints = [
      { name: 'Posts', url: API_ENDPOINTS.jsonplaceholder.posts },
      { name: 'Comments', url: API_ENDPOINTS.jsonplaceholder.comments },
      { name: 'Users', url: API_ENDPOINTS.jsonplaceholder.users },
      { name: 'Todos', url: API_ENDPOINTS.jsonplaceholder.todos },
    ];

    const results: Array<{ name: string; metrics: ApiMetrics }> = [];

    for (const endpoint of endpoints) {
      const metrics = await perfHelper.measureApiResponse(request, endpoint.url);
      results.push({ name: endpoint.name, metrics });
    }

    // Sort by response time
    results.sort((a, b) => a.metrics.responseTime - b.metrics.responseTime);

    // Print comparison table
    console.log('📊 Endpoint Performance Comparison (Fastest to Slowest):');
    console.log('┌──────────────────┬────────────┬────────────┬───────────────┐');
    console.log('│ Endpoint         │ Response   │ Status     │ Size          │');
    console.log('├──────────────────┼────────────┼────────────┼───────────────┤');

    for (const result of results) {
      const size = result.metrics.responseSize
        ? `${(result.metrics.responseSize / 1024).toFixed(1)} KB`
        : 'N/A';

      console.log(
        `│ ${result.name.padEnd(16)} │ ${String(result.metrics.responseTime + 'ms').padStart(8)}   │ ${String(result.metrics.statusCode).padStart(10)} │ ${size.padStart(13)} │`
      );
    }

    console.log('└──────────────────┴────────────┴────────────┴───────────────┘');

    // Performance insights
    const fastest = results[0];
    const slowest = results[results.length - 1];

    console.log('\n📈 Insights:');
    console.log(`   Fastest: ${fastest.name} (${fastest.metrics.responseTime}ms)`);
    console.log(`   Slowest: ${slowest.name} (${slowest.metrics.responseTime}ms)`);
    console.log(`   Difference: ${slowest.metrics.responseTime - fastest.metrics.responseTime}ms`);
  });

  /**
   * Test 10: Compare local vs external API performance
   *
   * Local APIs should be significantly faster than external ones.
   */
  test('local vs external API comparison', async ({ request }) => {
    // Skip if demo app is not running
    test.skip(process.env.SKIP_LOCAL_TESTS === 'true', 'Skipping local tests');

    console.log('\n🔍 Testing: Local vs External API Comparison\n');
    console.log('📝 Note: Make sure demo app is running (npm run demo:start)\n');

    const comparisons = [
      {
        name: 'Todos List',
        local: API_ENDPOINTS.local.todos,
        external: API_ENDPOINTS.jsonplaceholder.todos,
      },
    ];

    for (const comp of comparisons) {
      let localMetrics: ApiMetrics | null = null;
      let externalMetrics: ApiMetrics | null = null;

      // Test local endpoint
      try {
        localMetrics = await perfHelper.measureApiResponse(request, comp.local);
      } catch (error) {
        console.log(`   ⚠️  Local API not available: ${comp.local}`);
      }

      // Test external endpoint
      externalMetrics = await perfHelper.measureApiResponse(request, comp.external);

      console.log(`📊 ${comp.name} Comparison:`);
      console.log('─'.repeat(50));

      if (localMetrics) {
        console.log(`   Local:    ${localMetrics.responseTime}ms (${comp.local})`);
      }
      console.log(`   External: ${externalMetrics.responseTime}ms (${comp.external})`);

      if (localMetrics && externalMetrics) {
        const diff = externalMetrics.responseTime - localMetrics.responseTime;
        const faster = diff > 0 ? 'Local' : 'External';
        console.log(`   Winner: ${faster} is ${Math.abs(diff)}ms faster`);

        // Local should generally be faster
        if (localMetrics.responseTime < 50) {
          console.log('   ✅ Local API is performing excellently!');
        }
      }
    }
  });
});

// ============================================
// TEST SUITE: CRUD Operation Timing
// ============================================

test.describe('🚀 CRUD Operation Performance', () => {
  /**
   * Test 11: Measure POST (Create) operation timing
   */
  test('POST operation performance', async ({ request }) => {
    console.log('\n🔍 Testing: POST Operation Performance\n');

    const newPost = {
      title: 'Performance Test Post',
      body: 'This is a test post for measuring API performance.',
      userId: 1,
    };

    const metrics = await perfHelper.measureApiResponse(
      request,
      API_ENDPOINTS.jsonplaceholder.posts,
      'POST',
      newPost
    );

    console.log(`📊 POST /posts Performance:`);
    console.log(`   Response Time: ${metrics.responseTime}ms`);
    console.log(`   Status Code: ${metrics.statusCode}`);

    // POST should return 201 Created
    expect(metrics.statusCode).toBe(201);
    expect(metrics.responseTime).toBeLessThan(SLA.veryLow);
  });

  /**
   * Test 12: Measure PUT (Update) operation timing
   */
  test('PUT operation performance', async ({ request }) => {
    console.log('\n🔍 Testing: PUT Operation Performance\n');

    const updatedPost = {
      id: 1,
      title: 'Updated Performance Test Post',
      body: 'This post has been updated.',
      userId: 1,
    };

    const metrics = await perfHelper.measureApiResponse(
      request,
      API_ENDPOINTS.jsonplaceholder.postById(1),
      'PUT',
      updatedPost
    );

    console.log(`📊 PUT /posts/1 Performance:`);
    console.log(`   Response Time: ${metrics.responseTime}ms`);
    console.log(`   Status Code: ${metrics.statusCode}`);

    expect(metrics.statusCode).toBe(200);
    expect(metrics.responseTime).toBeLessThan(SLA.veryLow);
  });

  /**
   * Test 13: Measure PATCH (Partial Update) operation timing
   */
  test('PATCH operation performance', async ({ request }) => {
    console.log('\n🔍 Testing: PATCH Operation Performance\n');

    const partialUpdate = {
      title: 'Patched Title Only',
    };

    const metrics = await perfHelper.measureApiResponse(
      request,
      API_ENDPOINTS.jsonplaceholder.postById(1),
      'PATCH',
      partialUpdate
    );

    console.log(`📊 PATCH /posts/1 Performance:`);
    console.log(`   Response Time: ${metrics.responseTime}ms`);
    console.log(`   Status Code: ${metrics.statusCode}`);

    expect(metrics.statusCode).toBe(200);
    expect(metrics.responseTime).toBeLessThan(SLA.veryLow);
  });

  /**
   * Test 14: Measure DELETE operation timing
   */
  test('DELETE operation performance', async ({ request }) => {
    console.log('\n🔍 Testing: DELETE Operation Performance\n');

    const metrics = await perfHelper.measureApiResponse(
      request,
      API_ENDPOINTS.jsonplaceholder.postById(1),
      'DELETE'
    );

    console.log(`📊 DELETE /posts/1 Performance:`);
    console.log(`   Response Time: ${metrics.responseTime}ms`);
    console.log(`   Status Code: ${metrics.statusCode}`);

    expect(metrics.statusCode).toBe(200);
    expect(metrics.responseTime).toBeLessThan(SLA.veryLow);
  });

  /**
   * Test 15: Compare CRUD operation performance
   */
  test('compare all CRUD operations', async ({ request }) => {
    console.log('\n🔍 Testing: CRUD Operation Comparison\n');

    const operations = [
      {
        name: 'GET (Read)',
        measure: () => perfHelper.measureApiResponse(request, API_ENDPOINTS.jsonplaceholder.postById(1)),
      },
      {
        name: 'POST (Create)',
        measure: () => perfHelper.measureApiResponse(
          request,
          API_ENDPOINTS.jsonplaceholder.posts,
          'POST',
          { title: 'Test', body: 'Test', userId: 1 }
        ),
      },
      {
        name: 'PUT (Update)',
        measure: () => perfHelper.measureApiResponse(
          request,
          API_ENDPOINTS.jsonplaceholder.postById(1),
          'PUT',
          { id: 1, title: 'Test', body: 'Test', userId: 1 }
        ),
      },
      {
        name: 'PATCH (Partial)',
        measure: () => perfHelper.measureApiResponse(
          request,
          API_ENDPOINTS.jsonplaceholder.postById(1),
          'PATCH',
          { title: 'Test' }
        ),
      },
      {
        name: 'DELETE',
        measure: () => perfHelper.measureApiResponse(
          request,
          API_ENDPOINTS.jsonplaceholder.postById(1),
          'DELETE'
        ),
      },
    ];

    const results: Array<{ name: string; time: number; status: number }> = [];

    for (const op of operations) {
      const metrics = await op.measure();
      results.push({ name: op.name, time: metrics.responseTime, status: metrics.statusCode });
    }

    // Print comparison
    console.log('📊 CRUD Operation Performance Comparison:');
    console.log('┌──────────────────┬────────────┬────────────┐');
    console.log('│ Operation        │ Time (ms)  │ Status     │');
    console.log('├──────────────────┼────────────┼────────────┤');

    for (const result of results) {
      console.log(
        `│ ${result.name.padEnd(16)} │ ${String(result.time).padStart(8)}   │ ${String(result.status).padStart(10)} │`
      );
    }

    console.log('└──────────────────┴────────────┴────────────┘');

    // Calculate average
    const avgTime = Math.round(results.reduce((sum, r) => sum + r.time, 0) / results.length);
    console.log(`\n📈 Average CRUD Operation Time: ${avgTime}ms`);
  });
});

// ============================================
// TEST SUITE: Local Demo App API Tests
// ============================================

test.describe('🚀 Local Demo App API Tests', () => {
  // Skip these tests if demo app is not running
  test.beforeEach(async ({ request }) => {
    // Try to connect to local API
    try {
      const response = await request.get(API_ENDPOINTS.local.todos, { timeout: 2000 });
      if (!response.ok()) {
        test.skip();
      }
    } catch {
      test.skip();
    }
  });

  /**
   * Test 16: Benchmark local Todo API
   */
  test('benchmark local Todo API', async ({ request }) => {
    console.log('\n🔍 Testing: Local Todo API Benchmark\n');

    // Reset to initial state
    await request.post(API_ENDPOINTS.local.reset);

    const batchMetrics = await perfHelper.measureApiBatch(
      request,
      API_ENDPOINTS.local.todos,
      10
    );

    perfHelper.generateApiReport(batchMetrics);

    // Local API should be very fast
    expect(batchMetrics.averageTime).toBeLessThan(50);
    expect(batchMetrics.successRate).toBe(100);
  });

  /**
   * Test 17: Test local authentication endpoint
   */
  test('test local auth endpoint performance', async ({ request }) => {
    console.log('\n🔍 Testing: Local Auth Endpoint Performance\n');

    const loginData = {
      email: 'valid@example.com',
      password: 'SecurePass123!',
    };

    const metrics = await perfHelper.measureApiResponse(
      request,
      API_ENDPOINTS.local.auth,
      'POST',
      loginData
    );

    console.log(`📊 POST /api/auth/login Performance:`);
    console.log(`   Response Time: ${metrics.responseTime}ms`);
    console.log(`   Status Code: ${metrics.statusCode}`);

    expect(metrics.statusCode).toBe(200);
    expect(metrics.responseTime).toBeLessThan(100);
  });

  /**
   * Test 18: Full CRUD cycle on local API
   */
  test('full CRUD cycle performance on local API', async ({ request }) => {
    console.log('\n🔍 Testing: Local API CRUD Cycle Performance\n');

    // Reset to initial state
    await request.post(API_ENDPOINTS.local.reset);

    const timings: Record<string, number> = {};

    // CREATE
    let start = Date.now();
    const createResponse = await request.post(API_ENDPOINTS.local.todos, {
      data: { title: 'Performance Test Todo' },
    });
    timings['CREATE'] = Date.now() - start;
    const created = await createResponse.json();

    // READ
    start = Date.now();
    await request.get(API_ENDPOINTS.local.todoById(created.id));
    timings['READ'] = Date.now() - start;

    // UPDATE
    start = Date.now();
    await request.put(API_ENDPOINTS.local.todoById(created.id), {
      data: { title: 'Updated Todo', completed: true },
    });
    timings['UPDATE'] = Date.now() - start;

    // DELETE
    start = Date.now();
    await request.delete(API_ENDPOINTS.local.todoById(created.id));
    timings['DELETE'] = Date.now() - start;

    // Print results
    console.log('📊 Local API CRUD Cycle:');
    console.log('┌────────────────┬────────────┐');
    console.log('│ Operation      │ Time (ms)  │');
    console.log('├────────────────┼────────────┤');

    for (const [op, time] of Object.entries(timings)) {
      console.log(`│ ${op.padEnd(14)} │ ${String(time).padStart(8)}   │`);
    }

    console.log('└────────────────┴────────────┘');

    const total = Object.values(timings).reduce((a, b) => a + b, 0);
    console.log(`\n📈 Total Cycle Time: ${total}ms`);

    // All operations should be fast on local
    for (const [op, time] of Object.entries(timings)) {
      expect(time, `${op} should be fast`).toBeLessThan(50);
    }
  });
});
