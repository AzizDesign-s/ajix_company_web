import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function openDrawer(page: Page, path: string, label = 'Open menu') {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: label }).click();
}

test.describe('mobile drawer', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'The drawer is for viewports below 1024px.');
  });

  test('opens as a modal, closes on Escape and restores focus', async ({ page }) => {
    await openDrawer(page, '/en');
    const drawer = page.getByRole('dialog', { name: 'Site menu' });
    await expect(drawer).toBeVisible();
    await expect(drawer.locator(':focus')).toHaveCount(1);

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });

  test('Services group expands to show service links', async ({ page }) => {
    await openDrawer(page, '/en');
    const drawer = page.getByRole('dialog', { name: 'Site menu' });
    await drawer.getByText('Services', { exact: true }).click();
    await expect(drawer.getByRole('link', { name: 'Custom Software Development' })).toHaveAttribute(
      'href',
      '/en/services/custom-software-development',
    );
  });

  test('choosing a link navigates and closes the drawer', async ({ page }) => {
    await openDrawer(page, '/en');
    const drawer = page.getByRole('dialog', { name: 'Site menu' });
    await drawer.getByRole('link', { name: 'Our Work' }).click();
    await expect(page).toHaveURL(/\/en\/work$/);
    await expect(drawer).toBeHidden();
  });

  test('contains secondary links, theme choice and Get a Quote', async ({ page }) => {
    await openDrawer(page, '/en');
    const drawer = page.getByRole('dialog', { name: 'Site menu' });
    await expect(drawer.getByRole('link', { name: 'Careers' })).toHaveAttribute(
      'href',
      '/en/careers',
    );
    await expect(drawer.getByRole('link', { name: 'Contact Us' })).toHaveAttribute(
      'href',
      '/en/contact',
    );
    await expect(drawer.getByRole('link', { name: 'Book Appointment' })).toHaveAttribute(
      'href',
      '/en/book-appointment',
    );
    await expect(drawer.getByRole('radio', { name: 'Dark' })).toBeAttached();
    await expect(drawer.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '/en/contact',
    );
  });

  test('opens from the left edge in Arabic (RTL)', async ({ page }) => {
    await openDrawer(page, '/ar', 'فتح القائمة');
    const drawer = page.getByRole('dialog', { name: 'قائمة الموقع' });
    await expect(drawer).toBeVisible();
    await page.waitForTimeout(400);
    const box = await drawer.boundingBox();
    expect(box).not.toBeNull();
    if (box) expect(box.x).toBeLessThan(5);
  });

  test('open drawer has no WCAG 2.2 AA violations', async ({ page }) => {
    await openDrawer(page, '/en');
    await expect(page.getByRole('dialog', { name: 'Site menu' })).toBeVisible();
    await page.waitForTimeout(400);
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
