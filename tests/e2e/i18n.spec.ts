import { expect, test } from '@playwright/test';

const ARABIC_INDIC_DIGITS = /[\u0660-\u0669]/;

test.describe('language switching', () => {
  test('switcher opens the same page in the other language', async ({ page }) => {
    await page.goto('/en');
    const header = page.getByTestId('site-header');
    const toArabic = header.getByRole('link', { name: /عربي/ });
    await expect(toArabic).toHaveAttribute('href', '/ar');
    await expect(toArabic).toHaveAttribute('hreflang', 'ar');

    await toArabic.click();
    await expect(page).toHaveURL(/\/ar$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await header.getByRole('link', { name: /EN/ }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });

  test('a chosen language is remembered for the root URL', async ({ page }) => {
    await page.goto('/ar');
    await page.goto('/');
    await expect(page).toHaveURL(/\/ar$/);
  });
});

test.describe('locale formatting', () => {
  test('English formats dates, AED and numbers', async ({ page }) => {
    await page.goto('/en/design-system');
    await expect(page.getByTestId('format-date')).toHaveText('January 15, 2026');
    await expect(page.getByTestId('format-amount')).toHaveText(/AED\s12,500\.00/);
    await expect(page.getByTestId('format-number')).toHaveText('1,234,567');
  });

  test('Arabic uses Western digits', async ({ page }) => {
    await page.goto('/ar/design-system');
    const date = (await page.getByTestId('format-date').textContent()) ?? '';
    const amount = (await page.getByTestId('format-amount').textContent()) ?? '';
    const number = (await page.getByTestId('format-number').textContent()) ?? '';

    expect(date).toContain('2026');
    expect(amount).toMatch(/12[,٬]500/);
    expect(number).toMatch(/1[,٬]234[,٬]567/);
    for (const value of [date, amount, number]) {
      expect(value).not.toMatch(ARABIC_INDIC_DIGITS);
    }
  });
});

test.describe('Arabic typography', () => {
  test('letter-spacing and uppercase are disabled for Arabic text', async ({ page }) => {
    await page.goto('/ar/design-system');
    const style = await page.getByTestId('eyebrow').evaluate((el) => ({
      spacing: getComputedStyle(el).letterSpacing,
      transform: getComputedStyle(el).textTransform,
    }));
    expect(style.spacing).toBe('normal');
    expect(style.transform).toBe('none');
  });

  test('English keeps the tracked uppercase eyebrow', async ({ page }) => {
    await page.goto('/en/design-system');
    const style = await page.getByTestId('eyebrow').evaluate((el) => ({
      spacing: getComputedStyle(el).letterSpacing,
      transform: getComputedStyle(el).textTransform,
    }));
    expect(style.spacing).not.toBe('normal');
    expect(style.transform).toBe('uppercase');
  });
});
