import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const OPEN = '/en/careers/sample-ui-ux-designer';
const CLOSED = '/en/careers/sample-frontend-developer';

test.describe('careers (Sprints 29–30)', () => {
  test('listing shows open jobs only, labelled as samples', async ({ page }) => {
    const response = await page.goto('/en/careers');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Careers | AjiX Technologies');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      "Build what's next with AjiX Technologies",
    );
    await expect(main.getByRole('heading', { level: 2, name: 'Open positions' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 3 })).toHaveText([
      'Sample vacancy: UI/UX Designer',
    ]);
    await expect(main.getByText('Sample vacancy', { exact: true })).toHaveCount(1);
    await expect(main).toContainText('They are not real openings');
    await expect(
      main.getByRole('link', { name: 'Sample vacancy: UI/UX Designer' }),
    ).toHaveAttribute('href', '/en/careers/sample-ui-ux-designer');
  });

  test('filters stay hidden with fewer than two open roles; unknown query values are ignored', async ({
    page,
  }) => {
    await page.goto('/en/careers?department=unknown&type=fullTime');
    await page.waitForLoadState('networkidle');
    const main = page.getByRole('main');
    await expect(main.getByRole('group', { name: 'Filter open positions' })).toHaveCount(0);
    await expect(main.getByRole('heading', { level: 3 })).toHaveCount(1);
  });

  test('open sample job shows details and the application form', async ({ page }) => {
    const response = await page.goto(OPEN);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Sample vacancy: UI/UX Designer | AjiX Technologies');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      'Sample vacancy: UI/UX Designer',
    );
    await expect(main.getByText('Status: Open')).toBeVisible();
    const details = main.getByRole('complementary', { name: 'Role details' });
    await expect(details).toContainText('Design');
    await expect(details).toContainText('Full-time');
    await expect(main.getByRole('link', { name: 'Apply now' })).toHaveAttribute('href', '#apply');
    await expect(main.getByRole('heading', { name: 'Apply for this role' })).toBeVisible();
    await expect(main.locator('a[href^="mailto:"]')).toHaveCount(0);
  });

  test('closed job stays reachable with a notice, no form and noindex', async ({ page }) => {
    const response = await page.goto(CLOSED);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    await expect(main.getByText('Status: Closed')).toBeVisible();
    await expect(main.getByRole('status')).toContainText('This position is closed');
    await expect(main.getByRole('link', { name: 'View open positions' })).toHaveAttribute(
      'href',
      '/en/careers',
    );
    await expect(main.getByRole('heading', { name: 'Apply for this role' })).toHaveCount(0);
    await expect(main.getByRole('button', { name: 'Submit application' })).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('closed job is not listed', async ({ page }) => {
    await page.goto('/en/careers');
    await expect(page.getByRole('main')).not.toContainText('Front-end Developer');
  });

  test('unknown job slug returns 404', async ({ page }) => {
    const response = await page.goto('/en/careers/not-a-real-job');
    expect(response?.status()).toBe(404);
  });

  test('Arabic careers pages render in Arabic', async ({ page }) => {
    await page.goto('/ar/careers');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      'ابنِ المستقبل مع AjiX Technologies',
    );
    await expect(main.getByRole('heading', { level: 3 })).toHaveText([
      'وظيفة تجريبية: مصمم واجهات وتجربة المستخدم',
    ]);
    await page.goto('/ar/careers/sample-frontend-developer');
    await expect(page.getByRole('main').getByRole('status')).toContainText('هذه الوظيفة مغلقة');
  });

  for (const path of ['/en/careers', CLOSED]) {
    test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
