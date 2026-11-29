import { expect, test } from '@playwright/test';

test.describe('homepage hero', () => {
  test('shows the approved headline, badge and description', async ({ page }) => {
    await page.goto('/en');
    const hero = page.getByRole('region', { name: /Software and Digital Solutions/ });
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(
      'Software and Digital Solutions That Move Your Business Forward',
    );
    await expect(hero).toContainText('B2B Software & Digital Solutions · UAE');
    await expect(hero).toContainText('AjiX Technologies builds CRM and HRMS software');
  });

  test('hero CTAs follow the Get a Quote / Book Appointment convention', async ({ page }) => {
    await page.goto('/en');
    const hero = page.getByRole('region', { name: /Software and Digital Solutions/ });
    await expect(hero.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '/en/contact',
    );
    await expect(hero.getByRole('link', { name: 'Book Appointment' })).toHaveAttribute(
      'href',
      '/en/book-appointment',
    );
  });

  test('stat cards are factual (no numbers) and desktop-only', async ({ page, isMobile }) => {
    await page.goto('/en');
    const hero = page.getByRole('region', { name: /Software and Digital Solutions/ });
    const products = hero.getByText('In-house software products');
    if (isMobile) {
      await expect(products).toBeHidden();
    } else {
      await expect(products).toBeVisible();
      await expect(hero.getByText('Bilingual delivery')).toBeVisible();
    }
  });

  test('Arabic hero is RTL with localized CTAs', async ({ page }) => {
    await page.goto('/ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const hero = page.locator('section[aria-labelledby="hero-title"]');
    await expect(hero.getByRole('link', { name: 'اطلب عرض سعر' })).toHaveAttribute(
      'href',
      '/ar/contact',
    );
  });

  test('orbit centre mark switches with the theme', async ({ page }) => {
    await page.goto('/en');
    const orbitImages = page.locator('section[aria-labelledby="hero-title"] img[src*="ajix-icon"]');
    await expect(orbitImages.nth(0)).toBeVisible();
    await expect(orbitImages.nth(1)).toBeHidden();
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await expect(orbitImages.nth(0)).toBeHidden();
    await expect(orbitImages.nth(1)).toBeVisible();
  });
});

test.describe('design-system preview page', () => {
  test('is reachable but never indexed', async ({ page }) => {
    const response = await page.goto('/en/design-system');
    expect(response?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});
