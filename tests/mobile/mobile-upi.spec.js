// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * ============================================
 * MOBILE UPI PAYMENT TESTS (Day 8)
 * ============================================
 *
 * Test UPI payment flow on mobile.
 * Uses mock UPI IDs: success@upi, failure@upi
 *
 * RUN: npm run test:mobile:chrome
 */

// Helper to enter PIN
async function enterPin(page, pin) {
  for (const digit of pin) {
    await page.getByTestId(`key-${digit}`).tap();
    await page.waitForTimeout(100);
  }
}

test.describe('Mobile UPI Payment Tests', () => {

  test('UPI payment success flow', async ({ page }) => {
    await page.goto('/payment');

    // Fill payment form
    await page.getByTestId('amount-input').fill('500');
    await page.getByTestId('upi-id-input').fill('success@upi');
    await page.getByTestId('pay-button').tap();

    // Wait for PIN screen
    await expect(page.getByTestId('screen-pin')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('display-amount')).toContainText('500');

    // Enter PIN
    await enterPin(page, '1234');
    await page.getByTestId('key-submit').tap();

    // Wait for success
    await expect(page.getByTestId('result-title')).toHaveText('Payment Successful!', { timeout: 10000 });

    console.log('[UPI] Payment success');
  });

  test('UPI payment failure flow', async ({ page }) => {
    await page.goto('/payment');

    // Fill with failure UPI
    await page.getByTestId('amount-input').fill('100');
    await page.getByTestId('upi-id-input').fill('failure@upi');
    await page.getByTestId('pay-button').tap();

    // Enter PIN
    await expect(page.getByTestId('screen-pin')).toBeVisible({ timeout: 5000 });
    await enterPin(page, '1234');
    await page.getByTestId('key-submit').tap();

    // Verify failure
    await expect(page.getByTestId('result-title')).toHaveText('Payment Failed', { timeout: 10000 });

    console.log('[UPI] Payment failure handled');
  });

  test('PIN keypad works', async ({ page }) => {
    await page.goto('/payment');

    await page.getByTestId('amount-input').fill('100');
    await page.getByTestId('upi-id-input').fill('test@upi');
    await page.getByTestId('pay-button').tap();

    await expect(page.getByTestId('screen-pin')).toBeVisible({ timeout: 5000 });

    // Enter 3 digits - submit should be disabled
    await enterPin(page, '123');
    await expect(page.getByTestId('key-submit')).toBeDisabled();

    // Enter 4th digit - submit should be enabled
    await page.getByTestId('key-4').tap();
    await expect(page.getByTestId('key-submit')).toBeEnabled();

    // Delete one - should disable again
    await page.getByTestId('key-delete').tap();
    await expect(page.getByTestId('key-submit')).toBeDisabled();

    console.log('[UPI] Keypad works');
  });

  test('form validation works', async ({ page }) => {
    await page.goto('/payment');

    // Fill amount but with invalid UPI (no @ symbol) to test custom validation
    await page.getByTestId('amount-input').fill('100');
    await page.getByTestId('upi-id-input').fill('invalidupi');
    await page.getByTestId('pay-button').tap();

    // Custom validation shows error for invalid UPI format
    await expect(page.getByTestId('form-error')).toBeVisible();
    await expect(page.getByTestId('form-error')).toContainText('valid UPI ID');

    console.log('[UPI] Validation works');
  });

  test('can make another payment', async ({ page }) => {
    await page.goto('/payment');

    // Complete first payment
    await page.getByTestId('amount-input').fill('50');
    await page.getByTestId('upi-id-input').fill('success@upi');
    await page.getByTestId('pay-button').tap();

    await expect(page.getByTestId('screen-pin')).toBeVisible({ timeout: 5000 });
    await enterPin(page, '1234');
    await page.getByTestId('key-submit').tap();

    await expect(page.getByTestId('result-title')).toHaveText('Payment Successful!', { timeout: 10000 });

    // Make another payment
    await page.getByTestId('new-payment').tap();
    await expect(page.getByTestId('screen-form')).toBeVisible();
    await expect(page.getByTestId('amount-input')).toHaveValue('');

    console.log('[UPI] Another payment works');
  });

});
