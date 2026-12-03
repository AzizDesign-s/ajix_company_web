import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const MODULES = ['Employee records', 'Attendance & time', 'Leave management', 'Payroll'];

test.describe('HRMS showcase (Sprint 23)', () => {
  test('shows the approved overview', async ({ page }) => {
    await page.goto('/en/products/hrms');
    await expect(page.getByRole('main').getByRole('region', { name: 'Overview' })).toContainText(
      'Our HRMS keeps your employee information and everyday HR tasks in one place',
    );
  });

  test('lists the four verified modules, each available in preview', async ({ page }) => {
    await page.goto('/en/products/hrms');
    const features = page.getByRole('main').getByRole('region', { name: 'Key features' });
    await expect(features.getByRole('heading', { level: 3 })).toHaveText(MODULES);
    await expect(features.getByText('Available in preview')).toHaveCount(4);
    await expect(features.getByText('Planned', { exact: true })).toHaveCount(0);
    await expect(features).toContainText('This product is in development.');
  });

  test('screenshots section shows labelled placeholders, not fake product images', async ({
    page,
  }) => {
    await page.goto('/en/products/hrms');
    const shots = page.getByRole('main').getByRole('region', { name: 'HRMS Software screenshots' });
    await expect(shots.locator('[data-placeholder="true"]')).toHaveCount(3);
    await expect(shots.locator('img')).toHaveCount(0);
  });

  test('header keeps status, quote and preview-demo actions', async ({ page }) => {
    await page.goto('/en/products/hrms');
    const header = page.getByRole('main').locator('section[aria-labelledby="page-title"]');
    await expect(header.getByText('Status: In development')).toBeVisible();
    await expect(header.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '/en/contact?product=hrms',
    );
    await expect(header.getByRole('link', { name: 'Request a Preview Demo' })).toHaveAttribute(
      'href',
      '/en/book-appointment?product=hrms',
    );
  });

  test('Arabic HRMS page shows Arabic modules and labels', async ({ page }) => {
    await page.goto('/ar/products/hrms');
    const features = page.getByRole('main').getByRole('region', { name: 'الميزات الرئيسية' });
    await expect(features.getByRole('heading', { level: 3 }).first()).toHaveText('سجلات الموظفين');
    await expect(features.getByText('متاحة في العرض التجريبي')).toHaveCount(4);
  });

  test('HRMS page has no WCAG 2.2 AA violations once revealed', async ({ page }) => {
    await page.goto('/en/products/hrms');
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
});
