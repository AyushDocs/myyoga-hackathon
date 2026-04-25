import { test, expect } from '@playwright/test';

const BASE_URL = process.env.FRONTEND_URL || 'http://localhost:8080';

test.describe('Visual Regression Tests', () => {
  test.describe('Pages', () => {
    test('homepage renders correctly', async ({ page }) => {
      await page.goto(`${BASE_URL}`);
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('homepage.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('login page renders correctly', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('login.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('teachers page renders correctly', async ({ page }) => {
      await page.goto(`${BASE_URL}/teachers`);
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('teachers.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('booking page renders correctly', async ({ page }) => {
      await page.goto(`${BASE_URL}/bookings`);
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('bookings.png', {
        maxDiffPixelRatio: 0.05,
      });
    });
  });

  test.describe('Components', () => {
    test('teacher card component', async ({ page }) => {
      await page.goto(`${BASE_URL}/teachers`);
      await page.waitForLoadState('networkidle');

      const card = page.locator('[data-testid="teacher-card"]').first();
      await expect(card).toHaveScreenshot('teacher-card.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('slot component', async ({ page }) => {
      await page.goto(`${BASE_URL}/teachers/t_001/slots`);
      await page.waitForLoadState('networkidle');

      const slot = page.locator('[data-testid="slot"]').first();
      await expect(slot).toHaveScreenshot('slot-item.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('booking item component', async ({ page }) => {
      await page.goto(`${BASE_URL}/bookings`);
      await page.waitForLoadState('networkidle');

      const item = page.locator('[data-testid="booking-item"]').first();
      await expect(item).toHaveScreenshot('booking-item.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('navigation component', async ({ page }) => {
      await page.goto(`${BASE_URL}`);
      await page.waitForLoadState('networkidle');

      const nav = page.locator('nav').first();
      await expect(nav).toHaveScreenshot('navigation.png', {
        maxDiffPixelRatio: 0.05,
      });
    });
  });

  test.describe('Responsive', () => {
    test('mobile viewport - homepage', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(`${BASE_URL}`);
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('homepage-mobile.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('tablet viewport - homepage', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto(`${BASE_URL}`);
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('homepage-tablet.png', {
        maxDiffPixelRatio: 0.05,
      });
    });
  });

  test.describe('States', () => {
    test('button hover state', async ({ page }) => {
      await page.goto(`${BASE_URL}`);
      await page.waitForLoadState('networkidle');

      const button = page.locator('button').first();
      await button.hover();

      await expect(button).toHaveScreenshot('button-hover.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('input focus state', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);
      await page.waitForLoadState('networkidle');

      const input = page.locator('input').first();
      await input.focus();

      await expect(input).toHaveScreenshot('input-focus.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('loading state', async ({ page }) => {
      await page.goto(`${BASE_URL}/teachers`);
      await page.waitForLoadState('networkidle');

      const spinner = page.locator('[data-testid="loading"]');
      await expect(spinner).toHaveScreenshot('loading-spinner.png', {
        maxDiffPixelRatio: 0.05,
      });
    });

    test('error state', async ({ page }) => {
      await page.goto(`${BASE_URL}/invalid-page-123`);
      await page.waitForLoadState('networkidle');

      const error = page.locator('[data-testid="error-message"]');
      await expect(error).toHaveScreenshot('error-message.png', {
        maxDiffPixelRatio: 0.05,
      });
    });
  });
});