import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('product comparison', () => {
  test('compares fit using verified data', async ({ page }) => {
    const response = await page.goto('/en/products/compare');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Compare products | AjiX Technologies');

    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      'Which product fits your team?',
    );

    const table = main.getByRole('table');
    await expect(table.getByRole('columnheader', { name: 'CRM Software' })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: 'HRMS Software' })).toBeVisible();
    await expect(table.getByRole('rowheader')).toHaveText([
      'Best for',
      'Helps you',
      'Modules',
      'Status',
      'Demo',
      'Details',
    ]);
    await expect(table).toContainText('Sales and customer-facing teams');
    await expect(table).toContainText('HR teams and people managers');
    await expect(table.getByText('In development')).toHaveCount(2);
    await expect(table.getByText('Preview demo available')).toHaveCount(2);
    await expect(table.getByRole('link', { name: 'Explore CRM Software' })).toHaveAttribute(
      'href',
      '/en/products/crm',
    );
    await expect(main.getByRole('link', { name: 'Book an appointment' })).toHaveAttribute(
      'href',
      '/en/book-appointment',
    );
  });

  test('comparison page has no WCAG 2.2 AA violations', async ({ page }) => {
    await gotoHydrated(page, '/en/products/compare');
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('brochures', () => {
  for (const slug of ['crm', 'hrms']) {
    test(`${slug} offers a downloadable brochure with an honest placeholder note`, async ({
      page,
      request,
    }) => {
      await page.goto(`/en/products/${slug}`);
      const header = page.getByRole('main').locator('section[aria-labelledby="page-title"]');
      const link = header.getByRole('link', { name: 'Download brochure (PDF)' });
      await expect(link).toHaveAttribute('href', `/brochures/${slug}-brochure.pdf`);
      await expect(link).toHaveAttribute('download', '');
      await expect(header).toContainText('The brochure is a sample file for now');

      const file = await request.get(`/brochures/${slug}-brochure.pdf`);
      expect(file.status()).toBe(200);
      expect(file.headers()['content-type']).toContain('application/pdf');
    });
  }
});

test.describe('synthetic interactive demos', () => {
  test('CRM pipeline illustration moves sample deals and announces it', async ({ page }) => {
    await gotoHydrated(page, '/en/products/crm');
    const demo = page.getByRole('group', { name: 'Sales pipeline (illustration)' });
    await expect(demo).toContainText(
      'Illustration with sample data — not the actual product interface',
    );

    await expect(demo.getByRole('region', { name: 'New' })).toContainText('Sample deal A');
    await demo.getByRole('button', { name: 'Move Sample deal A forward' }).click();
    await expect(demo.getByRole('region', { name: 'Contacted' })).toContainText('Sample deal A');
    await expect(demo.getByRole('status')).toHaveText('Sample deal A moved to Contacted');

    await demo.getByRole('button', { name: 'Reset' }).click();
    await expect(demo.getByRole('region', { name: 'New' })).toContainText('Sample deal A');
  });

  test('HRMS leave illustration updates the sample balance', async ({ page }) => {
    await gotoHydrated(page, '/en/products/hrms');
    const demo = page.getByRole('group', { name: 'Leave request (illustration)' });
    await expect(demo.getByTestId('leave-balance')).toHaveText('22 days');

    await demo.getByLabel('Days to request').selectOption('3');
    await demo.getByRole('button', { name: 'Submit sample request' }).click();
    await expect(demo.getByTestId('leave-balance')).toHaveText('19 days');
    await expect(demo.getByRole('listitem')).toHaveText(['Request 1: 3 days, pending approval']);

    await demo.getByRole('button', { name: 'Reset' }).click();
    await expect(demo.getByTestId('leave-balance')).toHaveText('22 days');
  });

  test('Arabic leave illustration uses Western digits', async ({ page }) => {
    await gotoHydrated(page, '/ar/products/hrms');
    const demo = page.getByRole('group', { name: 'طلب إجازة (توضيح)' });
    await expect(demo.getByTestId('leave-balance')).toContainText('22');
    await expect(demo.getByTestId('leave-balance')).not.toHaveText(/[\u0660-\u0669]/);
  });
});
