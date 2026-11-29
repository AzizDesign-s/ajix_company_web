import { expect, test } from '@playwright/test';

test.describe('foundation smoke', () => {
  test('home page renders with company title', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/AjiX Technologies/);
    await expect(page.getByRole('heading', { level: 1, name: 'AjiX Technologies' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('pre-launch build is not indexable', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('unknown route returns 404', async ({ page }) => {
    const response = await page.goto('/this-route-does-not-exist');
    expect(response?.status()).toBe(404);
  });
});
