import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PREVIEW = '/en/design-system/cookie-consent';
const KEY = 'ajix-consent';

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

async function storedChoice(page: Page): Promise<Record<string, unknown> | null> {
  const raw = await page.evaluate((key) => window.localStorage.getItem(key), KEY);
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
}

test.describe('cookie consent (Sprint 40)', () => {
  test('is hidden on the site while no tracking exists', async ({ page }) => {
    await gotoHydrated(page, '/en');
    await expect(page.getByTestId('cookie-banner')).toHaveCount(0);
    await expect(
      page.getByRole('contentinfo').getByRole('button', { name: 'Cookie settings' }),
    ).toHaveCount(0);
  });

  test('accept and reject have the same size, and nothing is saved before a choice', async ({
    page,
  }) => {
    await gotoHydrated(page, PREVIEW);
    const banner = page.getByTestId('cookie-banner');
    await expect(banner).toBeInViewport();
    expect(await storedChoice(page)).toBeNull();

    const accept = banner.getByRole('button', { name: 'Accept all' });
    const reject = banner.getByRole('button', { name: 'Reject all' });
    expect(await accept.getAttribute('class')).toBe(await reject.getAttribute('class'));
  });

  for (const [button, allowed] of [
    ['Accept all', true],
    ['Reject all', false],
  ] as const) {
    test(`"${button}" is remembered after a reload`, async ({ page }) => {
      await gotoHydrated(page, PREVIEW);
      const banner = page.getByTestId('cookie-banner');
      await banner.getByRole('button', { name: button }).click();
      await expect(banner).toHaveCount(0);
      expect(await storedChoice(page)).toMatchObject({ analytics: allowed, advertising: allowed });

      await page.reload();
      // The settings open only once the page is interactive, so this also proves
      // that the banner had its chance to appear. Waiting for "networkidle" is
      // not reliable after a reload.
      const dialog = page.getByRole('dialog', { name: 'Cookie settings' });
      await expect(async () => {
        if (!(await dialog.isVisible())) {
          await page
            .getByRole('main')
            .getByRole('button', { name: 'Cookie settings' })
            .click({ timeout: 1000 });
        }
        await expect(dialog).toBeVisible({ timeout: 1000 });
      }).toPass({ timeout: 15_000 });

      await expect(dialog.locator('#consent-analytics')).toBeChecked({ checked: allowed });
      await expect(dialog.locator('#consent-advertising')).toBeChecked({ checked: allowed });
      await expect(banner).toHaveCount(0);
    });
  }

  test('one purpose can be allowed, then withdrawn', async ({ page }) => {
    await gotoHydrated(page, PREVIEW);
    await page.getByTestId('cookie-banner').getByRole('button', { name: 'Choose' }).click();

    const dialog = page.getByRole('dialog', { name: 'Cookie settings' });
    await expect(dialog.locator('#consent-necessary')).toBeDisabled();
    await expect(dialog.locator('#consent-analytics')).not.toBeChecked();
    await expect(dialog.locator('#consent-advertising')).not.toBeChecked();
    await dialog.locator('#consent-analytics').check();
    await dialog.getByRole('button', { name: 'Save choices' }).click();
    await expect(dialog).toBeHidden();
    expect(await storedChoice(page)).toMatchObject({ analytics: true, advertising: false });

    await page.getByRole('main').getByRole('button', { name: 'Cookie settings' }).click();
    await expect(dialog.locator('#consent-analytics')).toBeChecked();
    await dialog.getByRole('button', { name: 'Reject all' }).click();
    // Withdrawing a permission reloads the page (Sprint 41).
    await expect(async () => {
      expect(await storedChoice(page)).toMatchObject({ analytics: false, advertising: false });
    }).toPass();
  });

  test('closing the settings with Escape saves nothing', async ({ page }) => {
    await gotoHydrated(page, PREVIEW);
    const banner = page.getByTestId('cookie-banner');
    await banner.getByRole('button', { name: 'Choose' }).click();
    await expect(page.getByRole('dialog', { name: 'Cookie settings' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Cookie settings' })).toBeHidden();
    await expect(banner).toBeVisible();
    expect(await storedChoice(page)).toBeNull();
  });

  const outdated = [
    { name: 'an expired', version: 1, ageInDays: 181 },
    { name: 'an older version of the', version: 0, ageInDays: 1 },
  ];
  for (const { name, version, ageInDays } of outdated) {
    test(`${name} choice is asked again`, async ({ page }) => {
      const value = JSON.stringify({
        version,
        savedAt: new Date(Date.now() - ageInDays * 24 * 60 * 60 * 1000).toISOString(),
        analytics: true,
        advertising: true,
      });
      await page.addInitScript(([key, stored]) => window.localStorage.setItem(key, stored), [
        KEY,
        value,
      ] as const);
      await gotoHydrated(page, PREVIEW);
      await expect(page.getByTestId('cookie-banner')).toBeVisible();
    });
  }

  for (const colorScheme of ['dark', 'light'] as const) {
    test(`Arabic banner and settings are accessible (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await gotoHydrated(page, '/ar/design-system/cookie-consent');
      const banner = page.getByTestId('cookie-banner');
      await expect(banner.getByRole('button', { name: 'رفض الكل' })).toBeVisible();
      await page.waitForTimeout(500);
      const bannerResults = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(bannerResults.violations).toEqual([]);

      await banner.getByRole('button', { name: 'اختيار' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.waitForTimeout(500);
      const dialogResults = await new AxeBuilder({ page })
        .include('dialog[open]')
        .withTags(WCAG_TAGS)
        .analyze();
      expect(dialogResults.violations).toEqual([]);
    });
  }
});
