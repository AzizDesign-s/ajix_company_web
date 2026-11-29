import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const ARTICLE = '/en/insights/sample-bilingual-websites';
const ALL_TITLES = [
  'Sample article: Planning a bilingual English and Arabic website',
  'Sample news: A new website for AjiX Technologies',
  'Sample product update: CRM and HRMS in development',
];

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('insights (Sprint 31)', () => {
  test('listing shows labelled sample posts, newest first', async ({ page }) => {
    const response = await page.goto('/en/insights');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Insights | AjiX Technologies');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      'Insights, news and product updates',
    );
    await expect(main.getByRole('heading', { level: 3 })).toHaveText(ALL_TITLES);
    await expect(main.getByText('Sample post', { exact: true })).toHaveCount(3);
    await expect(main).toContainText('They are not real articles.');
    await expect(main).toContainText('min read');
  });

  test('category filter narrows the list, updates the URL and can be reset', async ({ page }) => {
    await gotoHydrated(page, '/en/insights');
    const main = page.getByRole('main');
    const filters = main.getByRole('group', { name: 'Filter by category' });

    await filters.getByRole('button', { name: 'News' }).click();
    await expect(filters.getByRole('button', { name: 'News' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(main.getByRole('heading', { level: 3 })).toHaveText([ALL_TITLES[1] ?? '']);
    await expect(main.getByRole('status')).toHaveText('1 post');
    await expect(page).toHaveURL(/\?category=news$/);

    await filters.getByRole('button', { name: 'All' }).click();
    await expect(main.getByRole('heading', { level: 3 })).toHaveCount(3);
    await expect(page).toHaveURL(/\/en\/insights$/);
  });

  test('a category link opens pre-filtered', async ({ page }) => {
    await gotoHydrated(page, '/en/insights?category=productUpdate');
    await expect(page.getByRole('main').getByRole('heading', { level: 3 })).toHaveText([
      ALL_TITLES[2] ?? '',
    ]);
  });

  test('article page shows byline, reading time, body and more insights', async ({ page }) => {
    const response = await page.goto(ARTICLE);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(`${ALL_TITLES[0]} | AjiX Technologies`);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(ALL_TITLES[0] ?? '');
    await expect(main).toContainText('By AjiX Technologies team');
    await expect(main).toContainText('1 min read');
    await expect(main.getByRole('article').getByRole('listitem')).toHaveCount(3);
    const more = main.getByRole('region', { name: 'More insights' });
    await expect(more.getByRole('heading', { level: 3 })).toHaveCount(2);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('unknown post returns 404', async ({ page }) => {
    const response = await page.goto('/en/insights/not-a-real-post');
    expect(response?.status()).toBe(404);
  });

  test('sample posts never appear on the homepage', async ({ page }) => {
    await page.goto('/en');
    await expect(
      page.getByRole('main').getByRole('heading', { name: 'Latest insights' }),
    ).toHaveCount(0);
  });

  test('Arabic insights render in Arabic', async ({ page }) => {
    await page.goto('/ar/insights');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      'مقالات وأخبار وتحديثات المنتجات',
    );
    await expect(main.getByText('منشور تجريبي', { exact: true })).toHaveCount(3);
  });

  for (const path of ['/en/insights', ARTICLE]) {
    test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await gotoHydrated(page, path);
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
