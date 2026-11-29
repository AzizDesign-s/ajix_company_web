import { expect, test, type Page } from '@playwright/test';

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('system preference (light device)', () => {
  test.use({ colorScheme: 'light' });

  test('defaults to the light theme', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});

test.describe('system preference (dark device)', () => {
  test.use({ colorScheme: 'dark' });

  test('defaults to the dark theme', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('theme switch', () => {
  test.use({ colorScheme: 'light' });

  test('stored preference applies before JavaScript bundles run (no flash)', async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem('ajix-theme', 'dark'));
    await page.route('**/_next/static/chunks/**', (route) => route.abort());
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('menu selection persists across reloads', async ({ page }) => {
    await gotoHydrated(page, '/en');
    await page.getByRole('button', { name: 'Theme: System' }).click();
    await page.getByRole('menuitemradio', { name: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible();
  });

  test('menu supports the keyboard and returns focus', async ({ page }) => {
    await gotoHydrated(page, '/en');
    const trigger = page.getByRole('button', { name: /^Theme:/ });
    await trigger.focus();
    await page.keyboard.press('Enter');

    const menu = page.getByRole('menu', { name: 'Theme' });
    await expect(menu).toBeVisible();
    await expect(page.getByRole('menuitemradio', { name: 'System' })).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitemradio', { name: 'Light' })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('segmented control switches the theme', async ({ page }) => {
    await gotoHydrated(page, '/en/design-system');
    await page.getByRole('main').locator('fieldset label').filter({ hasText: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('main').getByRole('radio', { name: 'Dark' })).toBeChecked();
  });
});
