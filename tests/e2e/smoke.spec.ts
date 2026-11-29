import { expect, test } from '@playwright/test';

test.describe('foundation smoke', () => {
  test('English home renders with the company title', async ({ page }) => {
    const response = await page.goto('/en');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/AjiX Technologies/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Software and Digital Solutions',
    );
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });

  test('Arabic home renders right-to-left', async ({ page }) => {
    const response = await page.goto('/ar');
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  test('pre-launch build is not indexable', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('unknown route inside a locale returns 404', async ({ page }) => {
    const response = await page.goto('/en/this-route-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  });

  test('unprefixed unknown route is localized, then 404', async ({ page }) => {
    const response = await page.goto('/this-route-does-not-exist');
    expect(page.url()).toContain('/en/this-route-does-not-exist');
    expect(response?.status()).toBe(404);
  });
});

test.describe('root locale negotiation (English browser)', () => {
  test.use({ locale: 'en-US' });

  test('root redirects to /en', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/en$/);
  });
});

test.describe('root locale negotiation (Arabic browser)', () => {
  test.use({ locale: 'ar-AE' });

  test('root redirects to /ar', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/ar$/);
  });
});
