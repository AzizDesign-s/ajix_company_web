import { expect, test, type Page } from '@playwright/test';

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('search shell', () => {
  test('navbar search opens a dialog and submits to the search page', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'The navbar search icon is desktop-only; phones use the drawer.');
    await gotoHydrated(page, '/en');
    await page.getByTestId('site-header').getByRole('button', { name: 'Search the site' }).click();

    const dialog = page.getByRole('dialog', { name: 'Search' });
    const input = dialog.getByRole('searchbox', { name: 'Search' });
    await expect(input).toBeFocused();

    await input.fill('crm');
    await input.press('Enter');
    await expect(page).toHaveURL(/\/en\/search\?q=crm$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Search' })).toBeAttached();
    await expect(page.getByRole('main')).toContainText('Results for “crm”');
  });

  test('Ctrl+K opens search and Escape closes it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard shortcut is a desktop affordance.');
    await gotoHydrated(page, '/en');
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('an empty search does not navigate', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Uses the desktop search dialog.');
    await gotoHydrated(page, '/en');
    await page.getByTestId('site-header').getByRole('button', { name: 'Search the site' }).click();
    await page.getByRole('dialog', { name: 'Search' }).getByRole('searchbox').press('Enter');
    await expect(page).toHaveURL(/\/en$/);
  });

  test('mobile drawer search submits and closes the drawer', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The drawer is for viewports below 1024px.');
    await gotoHydrated(page, '/en');
    await page.getByRole('button', { name: 'Open menu' }).click();
    const drawer = page.getByRole('dialog', { name: 'Site menu' });
    const input = drawer.getByRole('searchbox', { name: 'Search' });
    await input.fill('hrms');
    await input.press('Enter');
    await expect(page).toHaveURL(/\/en\/search\?q=hrms$/);
    await expect(drawer).toBeHidden();
  });

  test('Arabic search page is RTL and never indexed', async ({ page }) => {
    await page.goto('/ar/search?q=test');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('main')).toContainText('test');
  });
});
