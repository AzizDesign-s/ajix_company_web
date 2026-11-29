import { expect, test } from '@playwright/test';

const DIRECT_LINKS = [
  { name: 'Our Work', href: '/en/work' },
  { name: 'Industries', href: '/en/industries' },
  { name: 'Insights', href: '/en/insights' },
  { name: 'About', href: '/en/about' },
];

test.describe('navbar', () => {
  test('desktop shows the menu buttons and direct links', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Primary navigation is desktop-only; phones use the drawer.');
    await page.goto('/en');
    const nav = page.getByRole('navigation', { name: 'Primary' });

    for (const name of ['Services', 'Products']) {
      await expect(nav.getByRole('button', { name })).toHaveAttribute('aria-expanded', 'false');
    }

    const links = nav.getByRole('link');
    await expect(links).toHaveCount(DIRECT_LINKS.length);
    for (const [index, item] of DIRECT_LINKS.entries()) {
      await expect(links.nth(index)).toHaveText(item.name);
      await expect(links.nth(index)).toHaveAttribute('href', item.href);
    }
  });

  test('desktop Get a Quote links to the contact page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The header CTA is hidden below 640px.');
    await page.goto('/en');
    const cta = page.getByTestId('site-header').getByRole('link', { name: 'Get a Quote' });
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute('href', '/en/contact');
  });

  test('Arabic links keep the /ar prefix', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Primary navigation is desktop-only; phones use the drawer.');
    await page.goto('/ar');
    const nav = page.getByRole('navigation', { name: 'التنقل الرئيسي' });
    await expect(nav.getByRole('link', { name: 'أعمالنا' })).toHaveAttribute('href', '/ar/work');
  });

  test('the current section is marked with aria-current', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Primary navigation is desktop-only; phones use the drawer.');
    await page.goto('/en/work');
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await expect(nav.getByRole('link', { name: 'Our Work' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(nav.getByRole('link', { name: 'About' })).not.toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('language and theme controls are available on every viewport', async ({ page }) => {
    await page.goto('/en');
    const header = page.getByTestId('site-header');
    await expect(header.getByRole('link', { name: /عربي/ })).toBeVisible();
    await expect(header.getByRole('button', { name: /^Theme:/ })).toBeVisible();
  });

  test('header gains a shadow after scrolling', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    const header = page.getByTestId('site-header');
    await expect(header).not.toHaveClass(/shadow-card/);
    await page.mouse.wheel(0, 600);
    await expect(header).toHaveClass(/shadow-card/);
  });

  test('logo sits on the start side in Arabic (RTL)', async ({ page }) => {
    await page.goto('/ar');
    const header = page.getByTestId('site-header');
    const headerBox = await header.boundingBox();
    const logoBox = await header.getByRole('link', { name: /AjiX Technologies/ }).boundingBox();
    expect(headerBox).not.toBeNull();
    expect(logoBox).not.toBeNull();
    if (headerBox && logoBox) {
      expect(logoBox.x + logoBox.width / 2).toBeGreaterThan(headerBox.x + headerBox.width / 2);
    }
  });
});
