import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('trust content and company profile (Sprint 28)', () => {
  test('homepage shows clearly labelled placeholder testimonials, not invented ones', async ({
    page,
  }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: 'What our clients say' });
    const placeholders = section.locator('figure[data-placeholder="true"]');
    await expect(placeholders).toHaveCount(3);
    await expect(placeholders.first()).toContainText('Placeholder');
    await expect(placeholders.first()).toContainText('An approved client quote will appear here.');
  });

  test('logo strip shows labelled tiles and no invented logo images', async ({ page }) => {
    await page.goto('/en');
    const logos = page
      .getByRole('region', { name: 'What our clients say' })
      .getByTestId('client-logos');
    await expect(logos.locator('[data-placeholder="true"]')).toHaveCount(6);
    await expect(logos.getByText('Client logo')).toHaveCount(6);
    await expect(logos.locator('img')).toHaveCount(0);
  });

  test('About page offers the company profile with an honest note', async ({ page, request }) => {
    await page.goto('/en/about');
    const header = page.getByRole('main').locator('section[aria-labelledby="page-title"]');
    const link = header.getByRole('link', { name: 'Download company profile (PDF)' });
    await expect(link).toHaveAttribute('href', '/downloads/company-profile.pdf');
    await expect(link).toHaveAttribute('download', '');
    await expect(header).toContainText('The company profile is a sample file for now');

    const file = await request.get('/downloads/company-profile.pdf');
    expect(file.status()).toBe(200);
    expect(file.headers()['content-type']).toContain('application/pdf');
  });

  test('footer links to the company profile', async ({ page }) => {
    await page.goto('/en');
    const link = page
      .getByRole('contentinfo')
      .getByRole('navigation', { name: 'Footer' })
      .getByRole('link', { name: 'Company profile (PDF)' });
    await expect(link).toHaveAttribute('href', '/downloads/company-profile.pdf');
  });

  test('Arabic trust section shows Arabic placeholder labels', async ({ page }) => {
    await page.goto('/ar');
    const section = page.getByRole('region', { name: 'ماذا يقول عملاؤنا' });
    await expect(section.getByText('عنصر نائب')).toHaveCount(3);
  });

  test('trust section has no WCAG 2.2 AA violations once revealed', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    await page.locator('section[aria-labelledby="home-trust-title"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const results = await new AxeBuilder({ page })
      .include('section[aria-labelledby="home-trust-title"]')
      .withTags(WCAG_TAGS)
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
