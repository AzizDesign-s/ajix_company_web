import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('desktop mega menu', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'Mega menus are desktop-only.');
  });

  test('Services opens with all confirmed services and a view-all link', async ({ page }) => {
    await gotoHydrated(page, '/en');
    const header = page.getByTestId('site-header');
    const trigger = header.getByRole('button', { name: 'Services' });
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const expected = [
      ['Custom Software Development', '/en/services/custom-software-development'],
      ['Custom Website Solutions', '/en/services/custom-website-solutions'],
      ['UI/UX & Product Design', '/en/services/ui-ux-product-design'],
      ['Digital Marketing', '/en/services/digital-marketing'],
      ['Corporate Graphic Design', '/en/services/corporate-graphic-design'],
      ['View all services', '/en/services'],
    ];
    for (const [name, href] of expected) {
      await expect(header.getByRole('link', { name: new RegExp(name) })).toHaveAttribute(
        'href',
        href,
      );
    }
  });

  test('Escape closes the menu and returns focus to its trigger', async ({ page }) => {
    await gotoHydrated(page, '/en');
    const header = page.getByTestId('site-header');
    const trigger = header.getByRole('button', { name: 'Services' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Tab');
    await expect(header.getByRole('link', { name: /Custom Software Development/ })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
  });

  test('only one menu is open at a time', async ({ page }) => {
    await gotoHydrated(page, '/en');
    const header = page.getByTestId('site-header');
    const services = header.getByRole('button', { name: 'Services' });
    const products = header.getByRole('button', { name: 'Products' });
    await services.click();
    await products.click();
    await expect(services).toHaveAttribute('aria-expanded', 'false');
    await expect(products).toHaveAttribute('aria-expanded', 'true');
  });

  test('clicking outside or moving focus away closes the menu', async ({ page }) => {
    await gotoHydrated(page, '/en');
    const header = page.getByTestId('site-header');
    const services = header.getByRole('button', { name: 'Services' });

    await services.click();
    await page.mouse.click(10, 600);
    await expect(services).toHaveAttribute('aria-expanded', 'false');

    await services.click();
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'About' })
      .focus();
    await expect(services).toHaveAttribute('aria-expanded', 'false');
  });

  test('choosing a link navigates and closes the menu', async ({ page }) => {
    await gotoHydrated(page, '/en');
    const header = page.getByTestId('site-header');
    await header.getByRole('button', { name: 'Services' }).click();
    await header.getByRole('link', { name: /Digital Marketing/ }).click();
    await expect(page).toHaveURL(/\/en\/services\/digital-marketing$/);
    await expect(header.getByRole('button', { name: 'Services' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  test('Arabic Products menu links keep the /ar prefix', async ({ page }) => {
    await gotoHydrated(page, '/ar');
    const header = page.getByTestId('site-header');
    await header.getByRole('button', { name: 'المنتجات' }).click();
    await expect(header.getByRole('link', { name: /CRM/ })).toHaveAttribute(
      'href',
      '/ar/products/crm',
    );
    await expect(header.getByRole('link', { name: /HRMS/ })).toHaveAttribute(
      'href',
      '/ar/products/hrms',
    );
  });

  test('open mega menu has no WCAG 2.2 AA violations', async ({ page }) => {
    await gotoHydrated(page, '/en');
    await page.getByTestId('site-header').getByRole('button', { name: 'Products' }).click();
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
