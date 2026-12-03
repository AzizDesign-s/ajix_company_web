import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { RETENTION_MONTHS } from '../../src/lib/careers/applicationRules';
import { LEAD_RETENTION_MONTHS } from '../../src/lib/contact/leadRules';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const PAGES = [
  { path: '/en/privacy-policy', title: 'Privacy Policy', draft: 'Draft, awaiting legal review' },
  {
    path: '/en/terms-and-conditions',
    title: 'Terms and Conditions',
    draft: 'Draft, awaiting legal review',
  },
  {
    path: '/ar/privacy-policy',
    title: 'سياسة الخصوصية',
    draft: 'مسودة بانتظار المراجعة القانونية',
  },
  {
    path: '/ar/terms-and-conditions',
    title: 'الشروط والأحكام',
    draft: 'مسودة بانتظار المراجعة القانونية',
  },
];

test.describe('legal pages (Sprint 40)', () => {
  for (const { path, title, draft } of PAGES) {
    test(`${path} is a labelled, accessible draft that is not indexed`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(title);
      await expect(main.getByText(draft)).toBeVisible();
      expect(await main.getByRole('heading', { level: 2 }).count()).toBeGreaterThan(5);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test('the policy states the periods the website really uses', async ({ page }) => {
    await page.goto('/en/privacy-policy');
    const main = page.getByRole('main');
    await expect(
      main.getByText(`Enquiries: the website deletes them after ${LEAD_RETENTION_MONTHS} months.`),
    ).toBeVisible();
    await expect(
      main.getByText(
        `Job applications and resumes: the website deletes them after ${RETENTION_MONTHS} months.`,
      ),
    ).toBeVisible();
  });

  test('drafts are not in the sitemap', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    expect(xml).not.toContain('privacy-policy');
    expect(xml).not.toContain('terms-and-conditions');
  });

  for (const path of ['/en/contact', '/en/careers/sample-ui-ux-designer']) {
    test(`the form on ${path} links to the policy in a new tab`, async ({ page }) => {
      await page.goto(path);
      const link = page.getByRole('main').getByRole('link', { name: 'Privacy Policy' });
      await expect(link).toHaveAttribute('href', '/en/privacy-policy');
      await expect(link).toHaveAttribute('target', '_blank');
    });
  }
});
