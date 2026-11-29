import { expect, test } from '@playwright/test';

const PAGES = ['/en', '/ar'];

test.describe('runtime quality', () => {
  for (const path of PAGES) {
    test(`no console or page errors on ${path}`, async ({ page }) => {
      const errors: string[] = [];

      page.on('console', (message) => {
        // The favicon is added in Sprint 05; until then its 404 is expected.
        if (message.type() === 'error' && !message.location().url.endsWith('/favicon.ico')) {
          errors.push(message.text());
        }
      });
      page.on('pageerror', (error) => errors.push(error.message));

      await page.goto(path);
      await page.waitForLoadState('networkidle');

      expect(errors).toEqual([]);
    });

    test(`no horizontal overflow on ${path}`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('baseline security', () => {
  test('framework header is not exposed', async ({ request }) => {
    const response = await request.get('/en');
    expect(response.status()).toBe(200);
    expect(response.headers()['x-powered-by']).toBeUndefined();
  });

  for (const path of ['/.env', '/.env.local']) {
    test(`environment file ${path} is not served`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(404);
    });
  }
});
