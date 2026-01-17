/**
 * ============================================
 * UTILITIES DEMO TESTS
 * ============================================
 * Day 10: Custom Utilities
 *
 * These tests demonstrate the custom utilities in action:
 * - Wait helpers for complex page loads
 * - Retry logic for flaky elements
 * - Custom assertions for cleaner tests
 * - Real-world scenario: form with loading and redirect
 *
 * Run these tests with:
 * npx playwright test tests/utilities/utilities-demo.spec.ts
 */

import { test, expect } from '@playwright/test';
import {
  WaitHelpers,
  RetryHelper,
  expectToBeVisibleWithText,
  expectToHaveCount,
  expectUrlToContain,
  expectSoftly,
  expectAllSoft,
  expectWithRetry,
  expectApiResponse,
  waitHelpers,
  retryHelper,
} from '../../utils';

// ============================================
// TEST CONFIGURATION
// ============================================

const TEST_URLS = {
  todoApp: 'https://demo.playwright.dev/todomvc',
  localApp: 'http://localhost:3000',
  localLogin: 'http://localhost:3000/login',
};

// Create utility instances with verbose logging for demos
const waits = new WaitHelpers({ verbose: true, defaultTimeout: 10000 });
const retry = new RetryHelper({ verbose: true });

// ============================================
// WAIT HELPERS DEMOS
// ============================================

test.describe('⏳ Wait Helpers Demos', () => {
  test.describe('Network Waits', () => {
    /**
     * Demo 1: Wait for network to be idle
     *
     * Useful when a page makes multiple async requests after load.
     */
    test('waitForNetworkIdle - wait for all requests to complete', async ({ page }) => {
      console.log('\n🔍 Demo: waitForNetworkIdle\n');

      // Navigate to the page
      await page.goto(TEST_URLS.todoApp);

      // Wait for all network requests to settle
      await waits.waitForNetworkIdle(page);

      console.log('✅ Network is idle - safe to interact with the page\n');

      // Now the page is fully loaded
      await expect(page.locator('.todoapp')).toBeVisible();
    });

    /**
     * Demo 2: Wait for specific API response
     *
     * Capture and validate API calls made during actions.
     */
    test('waitForApiResponse - capture API call during action', async ({ page, request }) => {
      // Skip if local server not running
      test.skip(process.env.SKIP_LOCAL_TESTS === 'true', 'Skipping local tests');

      console.log('\n🔍 Demo: waitForApiResponse\n');

      try {
        await page.goto(TEST_URLS.localApp, { timeout: 5000 });
      } catch {
        console.log('⚠️  Local app not running, skipping...');
        test.skip();
        return;
      }

      // Wait for the todos API call when page loads
      const result = await waits.waitForApiResponse(
        page,
        '/api/todos',
        async () => {
          await page.reload();
        }
      );

      console.log('📊 API Response captured:');
      console.log(`   Status: ${result.status}`);
      console.log(`   Body: ${JSON.stringify(result.body).slice(0, 100)}...`);
      console.log('');

      expect(result.status).toBe(200);
    });
  });

  test.describe('Element Waits', () => {
    /**
     * Demo 3: Wait for specific text to appear
     *
     * Useful for waiting for success/error messages.
     */
    test('waitForText - wait for text to appear on page', async ({ page }) => {
      console.log('\n🔍 Demo: waitForText\n');

      await page.goto(TEST_URLS.todoApp);

      // Add a todo
      await page.locator('.new-todo').fill('Learn Playwright utilities');
      await page.locator('.new-todo').press('Enter');

      // Wait for the text to appear
      const textElement = await waits.waitForText(page, 'Learn Playwright utilities');

      console.log('✅ Text found on page\n');
      await expect(textElement).toBeVisible();
    });

    /**
     * Demo 4: Wait for element count
     *
     * Wait until a specific number of elements exist.
     */
    test('waitForElementCount - wait for exact number of elements', async ({ page }) => {
      console.log('\n🔍 Demo: waitForElementCount\n');

      await page.goto(TEST_URLS.todoApp);

      // Add 3 todos
      const todos = ['First todo', 'Second todo', 'Third todo'];
      for (const todo of todos) {
        await page.locator('.new-todo').fill(todo);
        await page.locator('.new-todo').press('Enter');
      }

      // Wait for exactly 3 items
      await waits.waitForElementCount(page, '.todo-list li', 3);

      console.log('✅ Found exactly 3 todo items\n');
    });

    /**
     * Demo 5: Wait for URL change
     *
     * Wait for navigation to complete after an action.
     */
    test('waitForUrlChange - detect navigation', async ({ page }) => {
      console.log('\n🔍 Demo: waitForUrlChange\n');

      await page.goto(TEST_URLS.todoApp);

      const currentUrl = page.url();
      console.log(`Current URL: ${currentUrl}`);

      // Add a todo and filter to active
      await page.locator('.new-todo').fill('Active todo');
      await page.locator('.new-todo').press('Enter');
      await page.locator('a:has-text("Active")').click();

      // Wait for URL to change (hash changes)
      const newUrl = await waits.waitForUrlChange(page, currentUrl.split('#')[0]);

      console.log(`New URL: ${newUrl}`);
      console.log('✅ URL changed successfully\n');
    });
  });

  test.describe('Advanced Waits', () => {
    /**
     * Demo 6: Smart wait for multiple conditions
     *
     * Wait for several things to be ready at once.
     */
    test('smartWait - wait for multiple conditions', async ({ page }) => {
      console.log('\n🔍 Demo: smartWait\n');

      await page.goto(TEST_URLS.todoApp);

      // Wait for multiple conditions
      await waits.smartWait(page, [
        { type: 'selector', value: '.todoapp' },
        { type: 'selector', value: '.new-todo' },
        { type: 'network', value: '' },
      ]);

      console.log('✅ All conditions met\n');
    });

    /**
     * Demo 7: Wait for element to be stable
     *
     * Wait for animations to complete.
     */
    test('waitForStable - wait for element to stop moving', async ({ page }) => {
      console.log('\n🔍 Demo: waitForStable\n');

      await page.goto(TEST_URLS.todoApp);

      const input = page.locator('.new-todo');

      // Wait for the input to be stable (no animations)
      await waits.waitForStable(input);

      console.log('✅ Element is stable\n');
      await input.fill('Stable input test');
    });
  });
});

// ============================================
// RETRY HELPER DEMOS
// ============================================

test.describe('🔄 Retry Helper Demos', () => {
  test.describe('Basic Retry', () => {
    /**
     * Demo 8: Simple retry on failure
     *
     * Retry an operation until it succeeds.
     */
    test('retryOnFail - basic retry wrapper', async ({ page }) => {
      console.log('\n🔍 Demo: retryOnFail\n');

      await page.goto(TEST_URLS.todoApp);

      // Simulate a flaky operation that might fail initially
      let attemptCount = 0;

      const result = await retry.retryOnFail(
        async () => {
          attemptCount++;
          console.log(`   Attempt ${attemptCount}`);

          // Simulate flaky behavior - fails first 2 times
          if (attemptCount < 3) {
            throw new Error('Simulated failure');
          }

          return 'Success!';
        },
        5, // max attempts
        500 // delay between attempts
      );

      console.log(`\n✅ Result: ${result} (after ${attemptCount} attempts)\n`);
    });

    /**
     * Demo 9: Retry with detailed options
     *
     * Full control over retry behavior.
     */
    test('retry - full configuration options', async ({ page }) => {
      console.log('\n🔍 Demo: retry with options\n');

      let attempts = 0;

      const result = await retry.retry(
        async () => {
          attempts++;
          if (attempts < 2) throw new Error('Not yet');
          return 42;
        },
        {
          maxAttempts: 5,
          delayMs: 300,
          backoffMultiplier: 2, // Exponential backoff
          onRetry: (attempt, error) => {
            console.log(`   Retry callback: attempt ${attempt}, error: ${error.message}`);
          },
        }
      );

      console.log(`\n📊 Result:`);
      console.log(`   Success: ${result.success}`);
      console.log(`   Value: ${result.result}`);
      console.log(`   Attempts: ${result.attempts}`);
      console.log(`   Total time: ${result.totalTime}ms\n`);
    });

    /**
     * Demo 10: Retry until condition is met
     *
     * Poll until something reaches expected state.
     */
    test('retryWithCondition - poll until condition true', async ({ page }) => {
      console.log('\n🔍 Demo: retryWithCondition\n');

      await page.goto(TEST_URLS.todoApp);

      // Add some todos
      const newTodo = page.locator('.new-todo');
      await newTodo.fill('Todo 1');
      await newTodo.press('Enter');
      await newTodo.fill('Todo 2');
      await newTodo.press('Enter');

      // Retry until we have 2 todos
      const count = await retry.retryWithCondition(
        async () => {
          const items = await page.locator('.todo-list li').count();
          console.log(`   Current count: ${items}`);
          return items;
        },
        (count) => count === 2, // condition
        { maxAttempts: 5, delayMs: 200 }
      );

      console.log(`\n✅ Condition met: ${count} todos\n`);
    });
  });

  test.describe('Playwright-Specific Retry', () => {
    /**
     * Demo 11: Retry click action
     *
     * Handle flaky clicks with automatic retry.
     */
    test('retryClick - reliable click with retry', async ({ page }) => {
      console.log('\n🔍 Demo: retryClick\n');

      await page.goto(TEST_URLS.todoApp);

      // Add a todo first
      await page.locator('.new-todo').fill('Click me');
      await page.locator('.new-todo').press('Enter');

      // Retry clicking the checkbox
      await retry.retryClick(page, '.toggle', { maxAttempts: 3 });

      console.log('✅ Checkbox clicked successfully\n');

      // Verify it was completed
      await expect(page.locator('.todo-list li')).toHaveClass(/completed/);
    });

    /**
     * Demo 12: Retry fill action
     *
     * Handle flaky input filling.
     */
    test('retryFill - reliable fill with verification', async ({ page }) => {
      console.log('\n🔍 Demo: retryFill\n');

      await page.goto(TEST_URLS.todoApp);

      // Retry filling the input with verification
      await retry.retryFill(page, '.new-todo', 'Verified input', {
        maxAttempts: 3,
        verify: true, // Verify value was set correctly
      });

      console.log('✅ Input filled and verified\n');

      // Check the value
      await expect(page.locator('.new-todo')).toHaveValue('Verified input');
    });

    /**
     * Demo 13: Auto-retry page wrapper
     *
     * All actions automatically retry.
     */
    test('withRetry - page wrapper with auto-retry', async ({ page }) => {
      console.log('\n🔍 Demo: withRetry page wrapper\n');

      await page.goto(TEST_URLS.todoApp);

      // Create wrapper with auto-retry
      const retryPage = retry.withRetry(page, { maxAttempts: 3, delayMs: 500 });

      // All actions now auto-retry
      await retryPage.fill('.new-todo', 'Auto-retry todo');
      await retryPage.type('.new-todo', ' - extra text');

      console.log('✅ All actions completed with auto-retry\n');
    });
  });

  test.describe('🔥 Real Retry Scenarios (Retries Actually Triggered)', () => {
    /**
     * Demo: Retry on element that appears after delay
     *
     * This test demonstrates retry being triggered when an element
     * is not immediately available.
     */
    test('retry click on delayed element', async ({ page }) => {
      console.log('\n🔍 Demo: Retry on delayed element\n');

      await page.goto(TEST_URLS.todoApp);

      // Inject an element that appears after 2 seconds
      await page.evaluate(() => {
        setTimeout(() => {
          const button = document.createElement('button');
          button.id = 'delayed-button';
          button.textContent = 'I appeared late!';
          button.onclick = () => {
            button.textContent = 'Clicked!';
          };
          document.body.appendChild(button);
        }, 2000);
      });

      console.log('   Element will appear in 2 seconds...');
      console.log('   Retry will be triggered multiple times before success\n');

      // This will retry until the button appears
      await retry.retryClick(page, '#delayed-button', {
        maxAttempts: 10,
        delayMs: 500,
      });

      // Verify click worked
      await expect(page.locator('#delayed-button')).toHaveText('Clicked!');
      console.log('\n✅ Successfully clicked after retries!\n');
    });

    /**
     * Demo: Retry on intermittently failing element
     *
     * Simulates a flaky element that fails randomly.
     */
    test('retry on intermittently failing operation', async ({ page }) => {
      console.log('\n🔍 Demo: Retry on intermittent failures\n');

      await page.goto(TEST_URLS.todoApp);

      let attemptCount = 0;
      const failUntilAttempt = 3; // Fail first 2 attempts

      const result = await retry.retry(
        async () => {
          attemptCount++;
          console.log(`   📍 Attempt ${attemptCount}...`);

          // Simulate random failure for first few attempts
          if (attemptCount < failUntilAttempt) {
            console.log(`   ❌ Simulated failure (attempt ${attemptCount})`);
            throw new Error(`Intermittent failure on attempt ${attemptCount}`);
          }

          console.log(`   ✅ Success on attempt ${attemptCount}!`);
          return `Completed after ${attemptCount} attempts`;
        },
        {
          maxAttempts: 5,
          delayMs: 500,
          onRetry: (attempt, err) => {
            console.log(`   🔄 Retry callback: attempt ${attempt}, error: ${err.message}`);
          },
        }
      );

      console.log(`\n📊 Final Result:`);
      console.log(`   Success: ${result.success}`);
      console.log(`   Result: ${result.result}`);
      console.log(`   Total attempts: ${result.attempts}`);
      console.log(`   Total time: ${result.totalTime}ms\n`);

      expect(result.success).toBe(true);
      expect(result.attempts).toBe(failUntilAttempt);
    });

    /**
     * Demo: Retry with exponential backoff
     *
     * Shows retry delays increasing with each attempt.
     */
    test('retry with exponential backoff', async ({ page }) => {
      console.log('\n🔍 Demo: Exponential backoff retry\n');

      await page.goto(TEST_URLS.todoApp);

      let attemptCount = 0;
      const timestamps: number[] = [];

      const result = await retry.retry(
        async () => {
          attemptCount++;
          timestamps.push(Date.now());

          if (attemptCount < 4) {
            throw new Error(`Failure ${attemptCount}`);
          }
          return 'Success!';
        },
        {
          maxAttempts: 5,
          delayMs: 200,           // Start with 200ms
          backoffMultiplier: 2,   // Double each time: 200, 400, 800, 1600...
          maxDelayMs: 2000,       // Cap at 2 seconds
        }
      );

      // Calculate and display delays between attempts
      console.log('   Delay between attempts:');
      for (let i = 1; i < timestamps.length; i++) {
        const delay = timestamps[i] - timestamps[i - 1];
        console.log(`   Attempt ${i} → ${i + 1}: ${delay}ms delay`);
      }

      console.log(`\n✅ Completed after ${result.attempts} attempts\n`);
    });

    /**
     * Demo: Retry API call that fails initially
     *
     * Simulates a flaky API endpoint.
     */
    test('retry flaky API call', async ({ request }) => {
      console.log('\n🔍 Demo: Retry flaky API call\n');

      let callCount = 0;

      const result = await retry.retry(
        async () => {
          callCount++;
          console.log(`   📡 API call attempt ${callCount}...`);

          // Make actual API call
          const response = await request.get(
            'https://jsonplaceholder.typicode.com/posts/1'
          );

          // Simulate intermittent failure for first 2 calls
          if (callCount < 3) {
            console.log(`   ❌ Simulating API failure (attempt ${callCount})`);
            throw new Error('Simulated API timeout');
          }

          console.log(`   ✅ API call succeeded on attempt ${callCount}`);
          return await response.json();
        },
        {
          maxAttempts: 5,
          delayMs: 300,
        }
      );

      console.log(`\n📊 Result: Got post with ID: ${result.result?.id}\n`);
      expect(result.success).toBe(true);
    });

    /**
     * Demo: Retry condition-based polling
     *
     * Poll for a state change that happens after delay.
     */
    test('retry polling for state change', async ({ page }) => {
      console.log('\n🔍 Demo: Polling for state change\n');

      await page.goto(TEST_URLS.todoApp);

      // Set up a counter that increments every 500ms
      await page.evaluate(() => {
        (window as any).counter = 0;
        const interval = setInterval(() => {
          (window as any).counter++;
          if ((window as any).counter >= 5) {
            clearInterval(interval);
          }
        }, 500);
      });

      console.log('   Counter incrementing every 500ms...');
      console.log('   Polling until counter reaches 5...\n');

      // Poll until counter reaches target
      const finalValue = await retry.retryWithCondition(
        async () => {
          const value = await page.evaluate(() => (window as any).counter);
          console.log(`   Current counter value: ${value}`);
          return value;
        },
        (value) => value >= 5,
        {
          maxAttempts: 15,
          delayMs: 400,
        }
      );

      console.log(`\n✅ Counter reached target: ${finalValue}\n`);
      expect(finalValue).toBeGreaterThanOrEqual(5);
    });

    /**
     * Demo: Retry with conditional retry logic
     *
     * Only retry on specific error types.
     */
    test('conditional retry based on error type', async ({ page }) => {
      console.log('\n🔍 Demo: Conditional retry (only on specific errors)\n');

      await page.goto(TEST_URLS.todoApp);

      let attemptCount = 0;

      const result = await retry.retry(
        async () => {
          attemptCount++;
          console.log(`   Attempt ${attemptCount}...`);

          if (attemptCount === 1) {
            throw new Error('TIMEOUT: Connection timed out'); // Retryable
          }
          if (attemptCount === 2) {
            throw new Error('TIMEOUT: Server not responding'); // Retryable
          }
          return 'Success after handling timeout errors';
        },
        {
          maxAttempts: 5,
          delayMs: 200,
          retryIf: (error) => {
            // Only retry on timeout errors
            const shouldRetry = error.message.includes('TIMEOUT');
            console.log(`   Error: "${error.message}" - Retry: ${shouldRetry}`);
            return shouldRetry;
          },
        }
      );

      console.log(`\n✅ ${result.result}\n`);
      expect(result.success).toBe(true);
    });

    /**
     * Demo: Retry fill with value verification failure
     *
     * Simulates input that gets cleared after filling.
     */
    test('retry fill when value gets cleared', async ({ page }) => {
      console.log('\n🔍 Demo: Retry fill with clearing input\n');

      await page.goto(TEST_URLS.todoApp);

      // Inject a flaky input that clears itself the first 2 times
      await page.evaluate(() => {
        let fillCount = 0;
        const input = document.createElement('input');
        input.id = 'flaky-input';
        input.type = 'text';
        input.placeholder = 'Flaky input';

        // Override value setter to simulate clearing
        let realValue = '';
        Object.defineProperty(input, 'value', {
          get: () => realValue,
          set: (val) => {
            fillCount++;
            // Clear the value on first 2 fills
            if (fillCount <= 2) {
              console.log(`Input cleared itself (fill #${fillCount})`);
              setTimeout(() => {
                realValue = '';
              }, 50);
            }
            realValue = val;
          },
        });

        document.body.appendChild(input);
      });

      console.log('   Input will clear itself on first 2 fill attempts...\n');

      // This will retry because verification will fail
      await retry.retryFill(page, '#flaky-input', 'Finally sticks!', {
        maxAttempts: 5,
        delayMs: 300,
        verify: true,
        clearFirst: true,
      });

      console.log('✅ Value finally stuck after retries!\n');
    });

    /**
     * Demo: Retry clicking element that appears in DOM after delay
     *
     * Element is added to DOM after a delay, simulating async content.
     */
    test('retry click on async-loaded element', async ({ page }) => {
      console.log('\n🔍 Demo: Retry click on async-loaded element\n');

      await page.goto(TEST_URLS.todoApp);

      // Create an element that appears after 1.5 seconds and becomes clickable after 2.5s
      await page.evaluate(() => {
        // Element appears after 1.5 seconds
        setTimeout(() => {
          const button = document.createElement('button');
          button.id = 'async-button';
          button.textContent = 'Loading...';
          button.disabled = true;
          button.style.cssText = `
            position: fixed;
            top: 100px;
            left: 100px;
            padding: 10px 20px;
          `;
          document.body.appendChild(button);

          // Button becomes enabled after another second
          setTimeout(() => {
            button.disabled = false;
            button.textContent = 'Click me now!';
            button.onclick = () => {
              button.textContent = 'Clicked!';
              button.style.backgroundColor = 'green';
              button.style.color = 'white';
            };
          }, 1000);
        }, 1500);
      });

      console.log('   Element will appear in 1.5 seconds...');
      console.log('   Element will become clickable after 2.5 seconds...');
      console.log('   Retry will keep trying until success\n');

      // This will retry until:
      // 1. Element appears in DOM
      // 2. Element is enabled
      // 3. Click succeeds
      await retry.retryClick(page, '#async-button', {
        maxAttempts: 15,
        delayMs: 400,
      });

      await expect(page.locator('#async-button')).toHaveText('Clicked!');
      console.log('\n✅ Successfully clicked the async-loaded button!\n');
    });
  });
});

// ============================================
// CUSTOM ASSERTIONS DEMOS
// ============================================

test.describe('✅ Custom Assertions Demos', () => {
  test.describe('Element Assertions', () => {
    /**
     * Demo 14: Visible with text assertion
     *
     * Check both visibility and text content.
     */
    test('expectToBeVisibleWithText - combined assertion', async ({ page }) => {
      console.log('\n🔍 Demo: expectToBeVisibleWithText\n');

      await page.goto(TEST_URLS.todoApp);

      // Check header is visible with correct text
      await expectToBeVisibleWithText(
        page.locator('h1'),
        'todos',
        { message: 'Header should show "todos"' }
      );

      console.log('✅ Element is visible with expected text\n');
    });

    /**
     * Demo 15: Element count assertion
     *
     * Verify exact number of elements.
     */
    test('expectToHaveCount - verify element count', async ({ page }) => {
      console.log('\n🔍 Demo: expectToHaveCount\n');

      await page.goto(TEST_URLS.todoApp);

      // Add 3 todos
      for (let i = 1; i <= 3; i++) {
        await page.locator('.new-todo').fill(`Todo ${i}`);
        await page.locator('.new-todo').press('Enter');
      }

      // Verify count
      await expectToHaveCount(
        page.locator('.todo-list li'),
        3,
        { message: 'Should have exactly 3 todo items' }
      );

      console.log('✅ Element count verified\n');
    });
  });

  test.describe('URL Assertions', () => {
    /**
     * Demo 16: URL contains assertion
     *
     * Verify URL after navigation.
     */
    test('expectUrlToContain - check URL substring', async ({ page }) => {
      console.log('\n🔍 Demo: expectUrlToContain\n');

      await page.goto(TEST_URLS.todoApp);

      // Click on "Completed" filter
      await page.locator('.new-todo').fill('Complete me');
      await page.locator('.new-todo').press('Enter');
      await page.locator('.toggle').click();
      await page.locator('a:has-text("Completed")').click();

      // Verify URL contains the filter
      await expectUrlToContain(page, 'completed', {
        message: 'URL should indicate completed filter',
      });

      console.log('✅ URL contains expected substring\n');
    });
  });

  test.describe('Soft Assertions', () => {
    /**
     * Demo 17: Soft assertions - collect all failures
     *
     * Run multiple checks without stopping on first failure.
     */
    test('expectSoftly - collect all failures', async ({ page }) => {
      console.log('\n🔍 Demo: expectSoftly\n');

      await page.goto(TEST_URLS.todoApp);

      const result = await expectSoftly([
        {
          description: 'Header is visible',
          assertion: async () => expect(page.locator('h1')).toBeVisible(),
        },
        {
          description: 'Input is visible',
          assertion: async () => expect(page.locator('.new-todo')).toBeVisible(),
        },
        {
          description: 'Footer exists',
          assertion: async () => expect(page.locator('footer.info')).toBeVisible(),
        },
      ]);

      console.log('📊 Soft Assertion Results:');
      console.log(`   Total: ${result.results.length}`);
      console.log(`   Passed: ${result.passCount}`);
      console.log(`   Failed: ${result.failCount}`);

      for (const r of result.results) {
        console.log(`   ${r.passed ? '✅' : '❌'} ${r.description}`);
      }
      console.log('');
    });

    /**
     * Demo 18: Soft assertions with throw on failure
     *
     * Collect all failures, then throw with full report.
     */
    test('expectAllSoft - throw with all failures', async ({ page }) => {
      console.log('\n🔍 Demo: expectAllSoft\n');

      await page.goto(TEST_URLS.todoApp);

      // All these should pass
      await expectAllSoft([
        {
          description: 'App container visible',
          assertion: async () => expect(page.locator('.todoapp')).toBeVisible(),
        },
        {
          description: 'Title is "todos"',
          assertion: async () =>
            expect(page.locator('h1')).toHaveText('todos'),
        },
        {
          description: 'Input has placeholder',
          assertion: async () =>
            expect(page.locator('.new-todo')).toHaveAttribute(
              'placeholder',
              'What needs to be done?'
            ),
        },
      ]);

      console.log('✅ All soft assertions passed\n');
    });
  });

  test.describe('Retry Assertions', () => {
    /**
     * Demo 19: Retry assertion until passes
     *
     * Keep trying an assertion that may not pass immediately.
     */
    test('expectWithRetry - retry until assertion passes', async ({ page }) => {
      console.log('\n🔍 Demo: expectWithRetry\n');

      await page.goto(TEST_URLS.todoApp);

      // Add a todo
      await page.locator('.new-todo').fill('Retry assertion test');
      await page.locator('.new-todo').press('Enter');

      // Retry assertion until it passes
      await expectWithRetry(
        async () => {
          await expect(page.locator('.todo-list li')).toHaveCount(1);
        },
        { maxAttempts: 5, delayMs: 200 }
      );

      console.log('✅ Assertion passed (with retry support)\n');
    });
  });

  test.describe('API Assertions', () => {
    /**
     * Demo 20: API response validation
     *
     * Comprehensive API response checking.
     */
    test('expectApiResponse - validate API response', async ({ request }) => {
      console.log('\n🔍 Demo: expectApiResponse\n');

      const response = await request.get(
        'https://jsonplaceholder.typicode.com/posts/1'
      );

      await expectApiResponse(response, {
        status: 200,
        bodyContains: ['userId', 'title', 'body'],
        bodyMatches: { id: 1 },
        headers: {
          'content-type': /json/,
        },
      });

      console.log('✅ API response validated successfully\n');
    });
  });
});

// ============================================
// REAL-WORLD SCENARIO DEMOS
// ============================================

test.describe('🌍 Real-World Scenario Demos', () => {
  /**
   * Demo 21: Complete form submission flow
   *
   * Combines all utilities for a realistic test scenario:
   * - Fill form with retry
   * - Wait for loading spinner
   * - Verify success message
   * - Check URL redirect
   */
  test('form submission with loading and redirect', async ({ page }) => {
    // Skip if local server not running
    test.skip(process.env.SKIP_LOCAL_TESTS === 'true', 'Skipping local tests');

    console.log('\n🔍 Demo: Complete Form Submission Flow\n');

    try {
      await page.goto(TEST_URLS.localLogin, { timeout: 5000 });
    } catch {
      console.log('⚠️  Local app not running, using todo app demo instead\n');

      // Fallback demo with todo app
      await page.goto(TEST_URLS.todoApp);

      // Step 1: Wait for page to be ready
      console.log('Step 1: Waiting for page to be ready...');
      await waits.waitForNetworkIdle(page);

      // Step 2: Fill form with retry
      console.log('Step 2: Filling input with retry...');
      await retry.retryFill(page, '.new-todo', 'Complete scenario test');

      // Step 3: Submit
      console.log('Step 3: Submitting...');
      await page.locator('.new-todo').press('Enter');

      // Step 4: Wait for result
      console.log('Step 4: Waiting for result...');
      await waits.waitForElementCount(page, '.todo-list li', 1);

      // Step 5: Verify with assertions
      console.log('Step 5: Verifying...');
      await expectToBeVisibleWithText(
        page.locator('.todo-list li'),
        'Complete scenario test'
      );

      console.log('\n✅ Form submission flow completed successfully\n');
      return;
    }

    // Real login flow if local app is running
    console.log('Step 1: Waiting for login page to load...');
    await waits.waitForNetworkIdle(page);

    console.log('Step 2: Filling login form with retry...');
    await retry.retryFill(page, '#email', 'valid@example.com');
    await retry.retryFill(page, '#password', 'SecurePass123!');

    console.log('Step 3: Submitting login form...');
    const currentUrl = page.url();

    // Capture the API response during form submission
    await page.locator('#login-button, button[type="submit"]').click();

    console.log('Step 4: Waiting for success message or redirect...');
    try {
      await waits.waitForText(page, 'Login successful', { timeout: 5000 });
      console.log('\n✅ Login successful!\n');
    } catch {
      console.log('\n⚠️  Login flow may have different UI\n');
    }
  });

  /**
   * Demo 22: Robust todo app interaction
   *
   * Shows how to make a flaky-proof test using utilities.
   */
  test('robust todo interaction with all utilities', async ({ page }) => {
    console.log('\n🔍 Demo: Robust Todo App Interaction\n');

    // Navigate with network wait
    await page.goto(TEST_URLS.todoApp);
    await waits.waitForNetworkIdle(page);
    console.log('✅ Page loaded and network idle');

    // Add todos with retry
    const todos = ['Buy groceries', 'Clean house', 'Write tests'];

    for (const todo of todos) {
      await retry.retryFill(page, '.new-todo', todo);
      await retry.retryClick(page, '.new-todo');
      await page.keyboard.press('Enter');
    }

    // Wait for all todos to appear
    await waits.waitForElementCount(page, '.todo-list li', 3);
    console.log('✅ All todos added');

    // Verify with soft assertions
    const result = await expectSoftly([
      {
        description: '3 todos exist',
        assertion: async () =>
          expect(page.locator('.todo-list li')).toHaveCount(3),
      },
      {
        description: 'First todo visible',
        assertion: async () =>
          expect(page.locator('.todo-list li').first()).toBeVisible(),
      },
      {
        description: 'Counter shows 3',
        assertion: async () =>
          expect(page.locator('.todo-count')).toContainText('3'),
      },
    ]);

    console.log(`\n📊 Verification: ${result.passCount}/3 passed\n`);

    // Complete a todo with retry
    await retry.retryClick(page, '.todo-list li:first-child .toggle');
    console.log('✅ First todo marked complete');

    // Verify completion
    await expectWithRetry(
      async () => {
        await expect(page.locator('.todo-list li').first()).toHaveClass(
          /completed/
        );
      },
      { maxAttempts: 3 }
    );
    console.log('✅ Completion verified with retry\n');
  });

  /**
   * Demo 23: Error handling patterns
   *
   * Shows graceful handling of failures.
   */
  test('graceful error handling patterns', async ({ page }) => {
    console.log('\n🔍 Demo: Error Handling Patterns\n');

    await page.goto(TEST_URLS.todoApp);

    // Pattern 1: Retry with fallback
    console.log('Pattern 1: Retry with fallback');
    const result = await retry.retry(
      async () => {
        // This will fail - element doesn't exist
        await page.locator('#non-existent').click({ timeout: 1000 });
      },
      { maxAttempts: 2, delayMs: 100 }
    );

    if (!result.success) {
      console.log('   Primary action failed, using fallback...');
      // Fallback to a working element
      await page.locator('.new-todo').click();
      console.log('   Fallback succeeded!\n');
    }

    // Pattern 2: Soft assertions for non-critical checks
    console.log('Pattern 2: Soft assertions for optional elements');
    const softResult = await expectSoftly([
      {
        description: 'Optional sidebar (may not exist)',
        assertion: async () =>
          expect(page.locator('.sidebar')).toBeVisible({ timeout: 1000 }),
      },
      {
        description: 'Main app (required)',
        assertion: async () => expect(page.locator('.todoapp')).toBeVisible(),
      },
    ]);

    console.log(`   ${softResult.passCount} passed, ${softResult.failCount} failed`);
    console.log('   Non-critical failures are logged but test continues\n');

    // Pattern 3: Conditional waiting
    console.log('Pattern 3: Conditional waiting');
    try {
      await waits.waitForText(page, 'Loading...', { timeout: 1000 });
      console.log('   Found loading indicator, waiting for it to disappear...');
      await page.locator(':has-text("Loading...")').waitFor({ state: 'hidden' });
    } catch {
      console.log('   No loading indicator (already loaded)\n');
    }

    console.log('✅ Error handling patterns demonstrated\n');
  });
});

// ============================================
// UTILITY COMBINATION PATTERNS
// ============================================

test.describe('🔧 Utility Combination Patterns', () => {
  /**
   * Demo 24: Creating a robust action helper
   *
   * Combine wait + retry + assert for bulletproof actions.
   */
  test('create robust action with combined utilities', async ({ page }) => {
    console.log('\n🔍 Demo: Combined Robust Action\n');

    await page.goto(TEST_URLS.todoApp);

    /**
     * Robust addTodo - combines all patterns:
     * 1. Wait for input to be ready
     * 2. Retry filling the input
     * 3. Retry pressing enter
     * 4. Wait for item to appear
     * 5. Verify it was added
     */
    async function robustAddTodo(todoText: string): Promise<void> {
      console.log(`   Adding todo: "${todoText}"`);

      // Wait for input to be stable
      await waits.waitForStable(page.locator('.new-todo'));

      // Fill with retry and verification
      await retry.retryFill(page, '.new-todo', todoText, {
        verify: true,
        maxAttempts: 3,
      });

      // Get current count
      const beforeCount = await page.locator('.todo-list li').count();

      // Submit
      await page.locator('.new-todo').press('Enter');

      // Wait for new item
      await waits.waitForElementCount(page, '.todo-list li', beforeCount + 1);

      // Verify it exists
      await expectWithRetry(async () => {
        await expect(page.locator('.todo-list li').last()).toContainText(todoText);
      });

      console.log(`   ✅ Todo added and verified`);
    }

    // Use our robust function
    await robustAddTodo('Robust todo 1');
    await robustAddTodo('Robust todo 2');
    await robustAddTodo('Robust todo 3');

    // Final verification
    await expectToHaveCount(page.locator('.todo-list li'), 3);
    console.log('\n✅ All robust actions completed\n');
  });

  /**
   * Demo 25: Using singleton instances
   *
   * Quick access to utilities without instantiation.
   */
  test('use singleton instances for convenience', async ({ page }) => {
    console.log('\n🔍 Demo: Singleton Instances\n');

    await page.goto(TEST_URLS.todoApp);

    // Use pre-configured singletons
    // Note: these have verbose: false by default
    await waitHelpers.waitForNetworkIdle(page);
    await retryHelper.retryFill(page, '.new-todo', 'Singleton test');

    console.log('✅ Singleton instances work without configuration\n');
  });
});
