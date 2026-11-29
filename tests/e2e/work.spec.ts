import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('work archive (Sprint 26)', () => {
  test('lists the four approved case studies', async ({ page }) => {
    const response = await page.goto('/en/work');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Our Work | AjiX Technologies');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Our work and case studies');
    await expect(main.getByRole('heading', { level: 3 })).toHaveText([
      'QR Ordering (Digital System)',
      'Dubai Sky Taxi',
      'Apex DriveOS',
      'Albatographia',
    ]);
    await expect(main.getByRole('status')).toHaveText('4 case studies');
  });

  test('filters by service and industry, and can be cleared', async ({ page }) => {
    await gotoHydrated(page, '/en/work');
    const main = page.getByRole('main');

    await main.getByLabel('Service').selectOption('custom-software-development');
    await expect(main.getByRole('heading', { level: 3 })).toHaveText([
      'QR Ordering (Digital System)',
      'Apex DriveOS',
    ]);

    await main.getByLabel('Industry').selectOption('hospitality');
    await expect(main.getByRole('heading', { level: 3 })).toHaveText([
      'QR Ordering (Digital System)',
    ]);
    await expect(main.getByRole('status')).toHaveText('1 case study');

    await main.getByLabel('Service').selectOption('custom-website-solutions');
    await expect(main.getByText('No case studies match these filters.')).toBeVisible();

    await main.getByRole('button', { name: 'Clear filters' }).click();
    await expect(main.getByRole('heading', { level: 3 })).toHaveCount(4);
  });

  test('case study page shows cover, services and industry, and no unverified outcomes', async ({
    page,
  }) => {
    const response = await page.goto('/en/work/apex-driveos');
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Apex DriveOS');
    await expect(main.getByRole('img', { name: 'Apex DriveOS project cover' })).toBeVisible();

    const details = main.getByRole('complementary', { name: 'Project details' });
    await expect(
      details.getByRole('link', { name: 'Custom Software Development' }),
    ).toHaveAttribute('href', '/en/services/custom-software-development');
    await expect(details.getByRole('link', { name: 'Automotive' })).toHaveAttribute(
      'href',
      '/en/industries/automotive',
    );
    await expect(main.getByRole('heading', { name: 'Outcomes' })).toHaveCount(0);

    const header = main.locator('section[aria-labelledby="page-title"]');
    await expect(header.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '/en/contact?service=custom-software-development',
    );
    await expect(
      main.getByRole('region', { name: 'More case studies' }).getByRole('article'),
    ).toHaveCount(3);
  });

  test('unknown case study slugs return 404', async ({ page }) => {
    const response = await page.goto('/en/work/not-a-project');
    expect(response?.status()).toBe(404);
  });

  test('Arabic work page is RTL and keeps project names marked as English', async ({ page }) => {
    await page.goto('/ar/work');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const firstTitle = page.getByRole('main').getByRole('heading', { level: 3 }).first();
    await expect(firstTitle).toHaveText('QR Ordering (Digital System)');
    await expect(firstTitle).toHaveAttribute('lang', 'en');
  });

  for (const path of ['/en/work', '/en/work/qr-ordering-digital-system']) {
    test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await gotoHydrated(page, path);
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
