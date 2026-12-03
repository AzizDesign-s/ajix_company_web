import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('About page (Sprint 25)', () => {
  test('renders the approved story, facts, vision, mission and values', async ({ page }) => {
    const response = await page.goto('/en/about');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('About AjiX Technologies | AjiX Technologies');

    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('About AjiX Technologies');
    await expect(main.getByRole('region', { name: 'Our story' })).toContainText(
      'AjiX Technologies brings software, web, design and marketing together in one team.',
    );
    await expect(main.getByRole('complementary', { name: 'At a glance' })).toContainText(
      'Serving businesses across the UAE',
    );
    await expect(main.getByRole('heading', { name: 'Our vision', exact: true })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Our mission', exact: true })).toBeVisible();
    await expect(
      main.getByRole('region', { name: 'Our values' }).getByRole('heading', { level: 3 }),
    ).toHaveText(['Clarity', 'Craft', 'Partnership', 'Responsibility']);
  });

  test('shows the approved founder card with photo', async ({ page }) => {
    await page.goto('/en/about');
    const leadership = page.getByRole('main').getByRole('region', { name: 'Leadership' });
    await expect(leadership.getByRole('heading', { level: 3 })).toHaveText('Abdul Aziz');
    await expect(leadership).toContainText('Founder & CEO');
    await expect(leadership.getByRole('img', { name: 'Abdul Aziz, Founder & CEO' })).toBeVisible();
  });

  test('Arabic About page is RTL and keeps the Latin name marked as English', async ({ page }) => {
    await page.goto('/ar/about');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('عن AjiX Technologies');
    const name = main.getByRole('region', { name: 'القيادة' }).getByRole('heading', { level: 3 });
    await expect(name).toHaveText('Abdul Aziz');
    await expect(name).toHaveAttribute('lang', 'en');
  });

  test('navbar marks About as the current page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Primary navigation is desktop-only.');
    await page.goto('/en/about');
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About' }),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('About page has canonical metadata', async ({ page }) => {
    await page.goto('/en/about');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/about$/);
  });

  test('About page has no WCAG 2.2 AA violations once revealed', async ({ page }) => {
    await page.goto('/en/about');
    await page.waitForLoadState('networkidle');
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 60));
      }
    });
    await page.waitForTimeout(1200);
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
