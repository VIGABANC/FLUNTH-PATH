import { test, expect } from '@playwright/test';

test.describe('FluentPath E2E', () => {
  test('homepage loads and shows navigation', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'FluentPath' })).toBeVisible();
    await expect(page.getByRole('link', { name: /start free/i }).first()).toBeVisible();
  });

  test('reading lab requires authentication', async ({ page }) => {
    await page.goto('/reading');

    await expect(page).toHaveURL(/.*login.*/);
  });
});
