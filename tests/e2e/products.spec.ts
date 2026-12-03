import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const PRODUCTS = [
  ['CRM Software', 'crm'],
  ['HRMS Software', 'hrms'],
] as const;

test.describe('products listing', () => {
  test('lists both products with their release status', async ({ page }) => {
    const response = await page.goto('/en/products');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Products | AjiX Technologies');

    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Business software products');
    for (const [name, slug] of PRODUCTS) {
      await expect(
        main.getByRole('link', { name: new RegExp(`Explore product.*${name}`) }),
      ).toHaveAttribute('href', `/en/products/${slug}`);
    }
    await expect(main.getByText('In development')).toHaveCount(2);
    await expect(main.getByRole('link', { name: 'Compare products' })).toHaveAttribute(
      'href',
      '/en/products/compare',
    );
  });

  test('homepage product cards show the status badge', async ({ page }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: 'Software products for growing businesses' });
    await expect(section.getByText('In development')).toHaveCount(2);
  });
});

test.describe('product detail template', () => {
  for (const [name, slug] of PRODUCTS) {
    test(`renders ${slug} with status, quote and preview-demo actions`, async ({ page }) => {
      const response = await page.goto(`/en/products/${slug}`);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(`${name} | AjiX Technologies`);

      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(name);

      const header = main.locator('section[aria-labelledby="page-title"]');
      await expect(header.getByText('Status: In development')).toBeVisible();
      await expect(header.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
        'href',
        `/en/contact?product=${slug}`,
      );
      await expect(header.getByRole('link', { name: 'Request a Preview Demo' })).toHaveAttribute(
        'href',
        `/en/book-appointment?product=${slug}`,
      );
      await expect(header).toContainText('A preview demo shows the work in progress');

      const related = main.getByRole('region', { name: 'Other products' });
      await expect(related.getByRole('heading', { level: 3 })).toHaveCount(1);
      await expect(related.locator(`a[href="/en/products/${slug}"]`)).toHaveCount(0);

      await expect(
        main.locator('section').last().getByRole('link', { name: 'Get a Quote' }),
      ).toHaveAttribute('href', `/en/contact?product=${slug}`);
    });
  }

  test('unknown product slugs return 404', async ({ page }) => {
    const response = await page.goto('/en/products/not-a-product');
    expect(response?.status()).toBe(404);
  });

  test('Arabic product page is RTL with the Arabic status', async ({ page }) => {
    await page.goto('/ar/products/hrms');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const header = page.getByRole('main').locator('section[aria-labelledby="page-title"]');
    await expect(header.getByText('الحالة: قيد التطوير')).toBeVisible();
    await expect(header.getByRole('link', { name: 'اطلب عرضًا تمهيديًا' })).toHaveAttribute(
      'href',
      '/ar/book-appointment?product=hrms',
    );
  });

  test('product page has canonical and hreflang metadata', async ({ page }) => {
    await page.goto('/en/products/crm');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/en\/products\/crm$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute(
      'href',
      /\/ar\/products\/crm$/,
    );
  });

  for (const path of ['/en/products', '/en/products/crm']) {
    test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 60));
        }
      });
      await page.waitForTimeout(1200);
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
