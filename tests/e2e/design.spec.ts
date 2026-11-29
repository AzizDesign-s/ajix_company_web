import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function setLightTheme(page: Page) {
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
}

async function bodyBackground(page: Page) {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
}

test.describe('design tokens and theme surfaces', () => {
  test('dark tokens apply by default', async ({ page }) => {
    await page.goto('/en');
    expect(await bodyBackground(page)).toBe('rgb(1, 4, 14)');
  });

  test('light tokens apply under data-theme="light"', async ({ page }) => {
    await page.goto('/en');
    await setLightTheme(page);
    expect(await bodyBackground(page)).toBe('rgb(251, 251, 253)');
  });

  test('English uses Amiri headings and Public Sans body', async ({ page }) => {
    await page.goto('/en');
    const heading = await page.locator('h1').evaluate((el) => getComputedStyle(el).fontFamily);
    const body = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(heading).toMatch(/Amiri/i);
    expect(body).toMatch(/Public[_ ]Sans/i);
  });

  test('Arabic body stack includes IBM Plex Sans Arabic', async ({ page }) => {
    await page.goto('/ar');
    const body = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(body).toMatch(/IBM[_ ]Plex[_ ]Sans[_ ]Arabic/i);
  });

  test('logo switches with the theme', async ({ page }) => {
    await page.goto('/en');
    const link = page
      .getByTestId('site-header')
      .getByRole('link', { name: 'AjiX Technologies home' });
    const darkMark = link.locator('img').nth(0);
    const lightMark = link.locator('img').nth(1);

    await expect(darkMark).toBeVisible();
    await expect(lightMark).toBeHidden();

    await setLightTheme(page);

    await expect(darkMark).toBeHidden();
    await expect(lightMark).toBeVisible();
  });

  for (const path of ['/en', '/ar']) {
    test(`no WCAG 2.2 AA violations in light theme on ${path}`, async ({ page }) => {
      await page.goto(path);
      await setLightTheme(page);
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
