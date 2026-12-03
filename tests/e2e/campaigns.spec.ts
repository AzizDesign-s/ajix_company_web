import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const CAMPAIGN = '/en/campaigns/sample-campaign';

test.describe('campaign pages (Sprint 39)', () => {
  test('a running campaign shows the offer and a prefilled form', async ({ page }) => {
    const response = await page.goto(CAMPAIGN);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      'Sample campaign: digital marketing for businesses',
    );
    await expect(main.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '#enquiry',
    );
    await expect(page.locator('#contact-service')).toHaveValue('digital-marketing');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('the Arabic campaign page renders in Arabic', async ({ page }) => {
    await page.goto('/ar/campaigns/sample-campaign');
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(
      'حملة تجريبية: التسويق الرقمي للشركات',
    );
  });

  test('advert links without a language keep their parameters', async ({ page }) => {
    await page.goto('/campaigns/sample-campaign?utm_source=test');
    await expect(page).toHaveURL(/\/en\/campaigns\/sample-campaign\?utm_source=test$/);
  });

  for (const slug of ['sample-ended-campaign', 'not-a-campaign']) {
    test(`${slug} returns 404`, async ({ page }) => {
      const response = await page.goto(`/en/campaigns/${slug}`);
      expect(response?.status()).toBe(404);
    });
  }

  test('campaign page has no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto(CAMPAIGN);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
