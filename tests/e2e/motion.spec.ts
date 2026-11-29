import { expect, test } from '@playwright/test';

test.describe('motion and page chrome', () => {
  test('back to top returns to the top of the page', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    const button = page.getByRole('contentinfo').getByRole('button', { name: 'Back to top' });
    await button.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await button.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('pages render inside the transition wrapper', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('.page-transition > main#main-content')).toHaveCount(1);
  });

  test('desktop navbar fits on one line at 1024px', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop layout check.');
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/en');
    const header = page.getByTestId('site-header');
    const overflow = await header.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const box = await header.boundingBox();
    expect(box?.height ?? 0).toBeLessThanOrEqual(64);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('animations and smooth scrolling are disabled', async ({ page }) => {
    await page.goto('/en/design-system');
    const pageDuration = await page
      .locator('.page-transition')
      .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration));
    expect(pageDuration).toBeLessThan(0.001);

    const ringDuration = await page
      .locator('.ring-breathe')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration));
    expect(ringDuration).toBeLessThan(0.001);

    const scrollBehavior = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    );
    expect(scrollBehavior).toBe('auto');
  });

  test('hero animations are disabled on the homepage', async ({ page }) => {
    await page.goto('/en');
    const orbit = await page
      .locator('.animate-orbit')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration));
    expect(orbit).toBeLessThan(0.001);
  });

  test('back to top jumps instantly', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    const button = page.getByRole('contentinfo').getByRole('button', { name: 'Back to top' });
    await button.scrollIntoViewIfNeeded();
    await button.click();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});
