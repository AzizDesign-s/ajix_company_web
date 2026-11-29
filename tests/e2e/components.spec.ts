import { expect, test } from '@playwright/test';

test.describe('shared page components', () => {
  test('breadcrumbs start at Home and mark the current page', async ({ page }) => {
    await page.goto('/en/design-system');
    const trail = page.getByRole('main').getByRole('navigation', { name: 'Breadcrumb' });
    const items = trail.getByRole('listitem');
    await expect(items).toHaveCount(3);
    await expect(trail.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/en');
    await expect(trail.getByRole('link', { name: 'Services' })).toHaveAttribute(
      'href',
      '/en/services',
    );
    const current = items.last().locator('[aria-current="page"]');
    await expect(current).toHaveText('Custom Software Development');
    await expect(items.last().getByRole('link')).toHaveCount(0);
  });

  test('site-wide CTA follows the Get a Quote / Book Appointment convention', async ({ page }) => {
    await page.goto('/en/design-system');
    const cta = page
      .getByRole('main')
      .getByRole('heading', { name: 'Have a project in mind?' })
      .locator('xpath=ancestor::section[1]');
    await expect(cta.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '/en/contact',
    );
    await expect(cta.getByRole('link', { name: 'Book Appointment' })).toHaveAttribute(
      'href',
      '/en/book-appointment',
    );
  });
});
