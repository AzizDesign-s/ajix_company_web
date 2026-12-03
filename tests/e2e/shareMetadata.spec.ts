import { expect, test } from '@playwright/test';

test.describe('share images and homepage metadata (Sprint 38)', () => {
  for (const locale of ['en', 'ar']) {
    test(`/${locale} pages use the ${locale} share image`, async ({ page, request }) => {
      const image = `/images/share/ajix-share-${locale}.png`;
      for (const path of [`/${locale}`, `/${locale}/about`]) {
        await page.goto(path);
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
          'content',
          new RegExp(`${image}$`),
        );
        await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
          'content',
          new RegExp(`${image}$`),
        );
      }
      const file = await request.get(image);
      expect(file.status()).toBe(200);
      expect(file.headers()['content-type']).toContain('image/png');
    });
  }

  test('the homepage has a canonical link and language links', async ({ page }) => {
    await page.goto('/en');
    await expect(page).toHaveTitle('AjiX Technologies');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en$/);
    await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute(
      'href',
      /\/ar$/,
    );
  });
});
