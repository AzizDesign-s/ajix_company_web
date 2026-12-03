import { expect, test } from '@playwright/test';

// The integration server runs with SHOW_ARABIC_DRAFTS=false, like the live
// site. Contact and search are rendered per request, so they show the rule.
test.describe('unapproved Arabic falls back to English (Sprint 38)', () => {
  test('the Arabic contact form lists unapproved services in English', async ({ page }) => {
    await page.goto('/ar/contact');
    await expect(
      page.locator('#contact-service option', { hasText: 'Digital Marketing' }),
    ).toHaveCount(1);
    await expect(
      page.locator('#contact-service option', { hasText: 'التسويق الرقمي' }),
    ).toHaveCount(0);
  });

  test('English search results on an Arabic page are marked as English', async ({ page }) => {
    await page.goto('/ar/search?q=crm');
    const title = page
      .getByRole('main')
      .getByRole('heading', { level: 3 })
      .locator('span[lang="en"][dir="ltr"]', { hasText: 'CRM Software' });
    await expect(title.first()).toBeVisible();
  });
});
