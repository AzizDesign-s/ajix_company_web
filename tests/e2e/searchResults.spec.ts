import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('site search results (Sprint 32)', () => {
  test('finds a product by name and links to it', async ({ page }) => {
    await page.goto('/en/search?q=crm');
    const main = page.getByRole('main');
    await expect(main.getByRole('status')).toHaveText(/\d+ results?/);
    const results = main.getByRole('region', { name: 'Search results' });
    await expect(results.getByRole('link', { name: /CRM/ }).first()).toHaveAttribute(
      'href',
      '/en/products/crm',
    );
    await expect(results.getByText('Product', { exact: true }).first()).toBeVisible();
  });

  test('prefix matching finds a case study with a Latin title', async ({ page }) => {
    await page.goto('/en/search?q=albato');
    await expect(
      page.getByRole('main').getByRole('heading', { level: 3, name: 'Albatographia' }),
    ).toBeVisible();
  });

  test('sample and closed content is never returned', async ({ page }) => {
    await page.goto('/en/search?q=sample%20vacancy');
    const main = page.getByRole('main');
    await expect(main.getByRole('status')).toHaveText('No results for “sample vacancy”.');
    await expect(main.getByRole('navigation', { name: 'Quick links' })).toBeVisible();
    await page.goto('/en/search?q=front-end%20developer');
    await expect(page.getByRole('main')).not.toContainText('Sample vacancy');
  });

  test('an empty search shows quick links', async ({ page }) => {
    await page.goto('/en/search');
    const links = page.getByRole('main').getByRole('navigation', { name: 'Quick links' });
    await expect(links.getByRole('link', { name: 'HRMS Software' })).toHaveAttribute(
      'href',
      '/en/products/hrms',
    );
  });

  test('Arabic search ignores hamza variants', async ({ page }) => {
    await page.goto('/ar/search?q=%D8%A5%D8%AF%D8%A7%D8%B1%D8%A9'); // إدارة
    const withHamza = await page.getByRole('main').getByRole('listitem').count();
    expect(withHamza).toBeGreaterThan(0);

    await page.goto('/ar/search?q=%D8%A7%D8%AF%D8%A7%D8%B1%D8%A9'); // ادارة
    await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(withHamza);
    await expect(
      page.getByRole('main').locator('a[href="/ar/products/crm"]').first(),
    ).toBeVisible();
  });

  test('dialog quick links navigate and close the dialog', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The navbar search dialog is desktop-only.');
    await gotoHydrated(page, '/en');
    await page.getByTestId('site-header').getByRole('button', { name: 'Search the site' }).click();
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await dialog
      .getByRole('navigation', { name: 'Quick links' })
      .getByRole('link', { name: 'CRM Software' })
      .click();
    await expect(page).toHaveURL(/\/en\/products\/crm$/);
    await expect(dialog).toBeHidden();
  });

  test('results page has no WCAG 2.2 AA violations', async ({ page }) => {
    await gotoHydrated(page, '/en/search?q=software');
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
