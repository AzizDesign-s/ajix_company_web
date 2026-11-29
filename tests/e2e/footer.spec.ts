import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('footer', () => {
  test('lists services, products, company, contact and legal links', async ({ page }) => {
    await page.goto('/en');
    const footer = page.getByRole('contentinfo');
    const nav = footer.getByRole('navigation', { name: 'Footer' });

    await expect(nav.getByRole('link', { name: 'Custom Software Development' })).toHaveAttribute(
      'href',
      '/en/services/custom-software-development',
    );
    await expect(nav.getByRole('link', { name: 'CRM Software' })).toHaveAttribute(
      'href',
      '/en/products/crm',
    );
    await expect(nav.getByRole('link', { name: 'Careers' })).toHaveAttribute('href', '/en/careers');
    await expect(nav.getByRole('link', { name: 'Book Appointment' })).toHaveAttribute(
      'href',
      '/en/book-appointment',
    );
    await expect(nav.getByRole('link', { name: /hello@ajixtech\.com/ })).toHaveAttribute(
      'href',
      'mailto:hello@ajixtech.com',
    );

    const legal = footer.getByRole('navigation', { name: 'Legal' });
    await expect(legal.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      '/en/privacy-policy',
    );
    await expect(legal.getByRole('link', { name: 'Terms and Conditions' })).toHaveAttribute(
      'href',
      '/en/terms-and-conditions',
    );
  });

  test('shows the copyright with the current year', async ({ page }) => {
    await page.goto('/en');
    const year = new Date().getFullYear();
    await expect(page.getByRole('contentinfo')).toContainText(
      `© ${year} AjiX Technologies. All rights reserved.`,
    );
  });

  test('Arabic footer links keep the /ar prefix', async ({ page }) => {
    await page.goto('/ar');
    const footer = page.getByRole('contentinfo');
    await expect(footer.locator('a[href="/ar/privacy-policy"]')).toHaveCount(1);
    await expect(footer.locator('a[href="/ar/services/digital-marketing"]')).toHaveCount(1);
  });

  test('wordmark reveals when scrolled into view', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    const reveal = page.getByRole('contentinfo').locator('[data-revealed]');
    await expect(reveal).toHaveAttribute('data-revealed', 'false');
    await reveal.scrollIntoViewIfNeeded();
    await expect(reveal).toHaveAttribute('data-revealed', 'true');
    await expect(
      page.getByRole('contentinfo').getByText('A Journey Into Experience'),
    ).toBeVisible();
  });

  test('revealed footer has no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    await page.getByRole('contentinfo').locator('[data-revealed]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1700);
    const results = await new AxeBuilder({ page }).include('footer').withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
