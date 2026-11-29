import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const INDUSTRIES = [
  ['Automotive', 'automotive'],
  ['Real Estate & Property', 'real-estate'],
  ['Hospitality', 'hospitality'],
  ['Retail', 'retail'],
  ['Interior Design', 'interior-design'],
] as const;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

test.describe('industries (Sprint 27)', () => {
  test('listing links to the five confirmed industries', async ({ page }) => {
    const response = await page.goto('/en/industries');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Industries | AjiX Technologies');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Solutions for your industry');
    for (const [name, slug] of INDUSTRIES) {
      await expect(
        main.getByRole('link', { name: new RegExp(`Explore industry.*${escapeRegExp(name)}`) }),
      ).toHaveAttribute('href', `/en/industries/${slug}`);
    }
  });

  test('automotive page shows overview, offerings, related work and other industries', async ({
    page,
  }) => {
    const response = await page.goto('/en/industries/automotive');
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Automotive');
    await expect(main.getByRole('region', { name: 'Overview' })).toContainText(
      'Dealerships, rental companies and automotive service businesses',
    );

    const help = main.getByRole('region', { name: 'How we can help' });
    await expect(help.getByRole('heading', { level: 3 })).toHaveText([
      'CRM Software',
      'Custom Software Development',
      'Custom Website Solutions',
      'Digital Marketing',
    ]);
    await expect(help.getByRole('link', { name: /Learn more.*CRM Software/ })).toHaveAttribute(
      'href',
      '/en/products/crm',
    );

    const work = main.getByRole('region', { name: 'Related work' });
    await expect(work.getByRole('heading', { level: 3 })).toHaveText(['Apex DriveOS']);

    const others = main.getByRole('region', { name: 'Other industries' });
    await expect(others.getByRole('heading', { level: 3 })).toHaveCount(4);
  });

  test('hospitality shows QR Ordering; retail has no related work yet', async ({ page }) => {
    await page.goto('/en/industries/hospitality');
    await expect(
      page
        .getByRole('main')
        .getByRole('region', { name: 'Related work' })
        .getByRole('heading', { level: 3 }),
    ).toHaveText(['QR Ordering (Digital System)']);

    await page.goto('/en/industries/retail');
    await expect(page.getByRole('main').getByRole('heading', { name: 'Related work' })).toHaveCount(
      0,
    );
  });

  test('unknown industry slugs return 404', async ({ page }) => {
    const response = await page.goto('/en/industries/not-an-industry');
    expect(response?.status()).toBe(404);
  });

  test('Arabic industry page is RTL with Arabic content', async ({ page }) => {
    await page.goto('/ar/industries/real-estate');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('العقارات');
    await expect(main.getByRole('region', { name: 'كيف يمكننا المساعدة' })).toBeVisible();
  });

  test('industry page has canonical metadata', async ({ page }) => {
    await page.goto('/en/industries/automotive');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/en\/industries\/automotive$/,
    );
  });

  for (const path of ['/en/industries', '/en/industries/hospitality']) {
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
