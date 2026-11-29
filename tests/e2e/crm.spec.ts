import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const MODULES = [
  'Leads & contacts',
  'Sales pipeline & deals',
  'Tasks, activities & reminders',
  'Reports & dashboards',
];

test.describe('CRM showcase (Sprint 22)', () => {
  test('shows the approved overview', async ({ page }) => {
    await page.goto('/en/products/crm');
    await expect(page.getByRole('main').getByRole('region', { name: 'Overview' })).toContainText(
      'Our CRM brings your leads, customers and sales activity together in one place',
    );
  });

  test('lists the four verified modules, each available in preview', async ({ page }) => {
    await page.goto('/en/products/crm');
    const features = page.getByRole('main').getByRole('region', { name: 'Key features' });
    await expect(features.getByRole('heading', { level: 3 })).toHaveText(MODULES);
    await expect(features.getByText('Available in preview')).toHaveCount(4);
    await expect(features.getByText('Planned', { exact: true })).toHaveCount(0);
    await expect(features).toContainText('This product is in development.');
  });

  test('screenshots section shows labelled placeholders, not fake product images', async ({
    page,
  }) => {
    await page.goto('/en/products/crm');
    const shots = page.getByRole('main').getByRole('region', { name: 'CRM Software screenshots' });
    await expect(shots.locator('[data-placeholder="true"]')).toHaveCount(3);
    await expect(shots.getByText('Screenshot coming soon')).toHaveCount(3);
    await expect(shots.locator('img')).toHaveCount(0);
  });

  test('Arabic CRM page shows Arabic modules and labels', async ({ page }) => {
    await page.goto('/ar/products/crm');
    const features = page.getByRole('main').getByRole('region', { name: 'الميزات الرئيسية' });
    await expect(features.getByRole('heading', { level: 3 }).first()).toHaveText(
      'العملاء المحتملون وجهات الاتصال',
    );
    await expect(features.getByText('متاحة في النسخة التمهيدية')).toHaveCount(4);
  });

  test('CRM page has no WCAG 2.2 AA violations once revealed', async ({ page }) => {
    await page.goto('/en/products/crm');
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
