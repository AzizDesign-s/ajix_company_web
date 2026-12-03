import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { CLIENT_NAMESPACES } from '../../src/i18n/clientMessages';

// Sprint 43: security headers, request limits, error page and first-load speed.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const ERROR_PREVIEW = '/design-system/error-page';

async function gotoHydrated(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState('networkidle');
}

test.describe('security headers', () => {
  for (const url of ['/en', '/ar/contact', '/robots.txt']) {
    test(`${url} sends the security headers`, async ({ request }) => {
      const headers = (await request.get(url)).headers();
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['x-frame-options']).toBe('DENY');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(headers['permissions-policy']).toContain('camera=()');

      const policy = headers['content-security-policy'] ?? '';
      expect(policy).toContain("default-src 'self'");
      expect(policy).toContain("object-src 'none'");
      expect(policy).toContain("frame-ancestors 'none'");
      expect(policy).toContain('frame-src https://calendly.com https://challenges.cloudflare.com');
      expect(policy).not.toContain('unsafe-eval');
      // The test build has no analytics IDs, so these tools stay blocked.
      expect(policy).not.toMatch(/googletagmanager|clarity\.ms|facebook/);
    });
  }

  test('code from unknown websites is blocked, and Calendly still loads', async ({ page }) => {
    await page.route('https://calendly.com/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<p>Calendly stub</p>' }),
    );
    await page.route('https://unknown.example/**', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: 'window.unknownCodeRan = true;' }),
    );
    await gotoHydrated(page, '/en/book-appointment');

    const blocked = await page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://unknown.example/code.js';
          script.onload = () => resolve(false);
          script.onerror = () => resolve(true);
          document.head.append(script);
        }),
    );
    expect(blocked).toBe(true);
    expect(await page.evaluate(() => 'unknownCodeRan' in window)).toBe(false);

    await page.getByRole('main').getByRole('button', { name: 'Show available times' }).click();
    await expect(
      page.frameLocator('iframe[title^="Calendly scheduling"]').getByText('Calendly stub'),
    ).toBeVisible();
  });
});

test('an oversized enquiry without a declared size is refused', async ({ baseURL }) => {
  const status = await new Promise<number>((resolve, reject) => {
    const request = httpRequest(
      `${baseURL}/api/contact`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data; boundary=test',
          'Transfer-Encoding': 'chunked',
          // Documentation address: keeps this test out of the shared form limit.
          'X-Forwarded-For': '203.0.113.43',
        },
      },
      (response) => {
        response.resume();
        resolve(response.statusCode ?? 0);
      },
    );
    request.on('error', reject);
    request.write(Buffer.alloc(40 * 1024, 'a'));
    request.end();
  });
  expect(status).toBe(413);
});

test.describe('error page', () => {
  for (const { locale, title, show, retry, preview } of [
    {
      locale: 'en',
      title: 'Something went wrong',
      show: 'Show the error page',
      retry: 'Try again',
      preview: 'Error page preview',
    },
    {
      locale: 'ar',
      title: 'حدث خطأ ما',
      show: 'عرض صفحة الخطأ',
      retry: 'حاول مرة أخرى',
      preview: 'معاينة صفحة الخطأ',
    },
  ]) {
    test(`is clear, accessible and recoverable (${locale})`, async ({ page }) => {
      await gotoHydrated(page, `/${locale}${ERROR_PREVIEW}`);
      await page.getByRole('button', { name: show }).click();

      const heading = page.getByRole('heading', { level: 1, name: title });
      await expect(heading).toBeFocused();
      await expect(page.getByTestId('site-header')).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations).toEqual([]);

      await page.getByRole('button', { name: retry }).click();
      await expect(page.getByRole('heading', { level: 1, name: preview })).toBeVisible();
    });
  }
});

test.describe('first load', () => {
  test('the first page shows at once, later pages keep the transition', async ({ page }) => {
    await gotoHydrated(page, '/en/services');
    const wrapper = page.locator('.page-transition');
    await expect(wrapper).not.toHaveAttribute('data-animate', 'true');
    await expect(page.locator('main .title-rise h1')).toHaveCount(1);

    await page.getByRole('contentinfo').locator('a[href="/en/about"]').click();
    await expect(page).toHaveURL(/\/en\/about$/);
    await expect(wrapper).toHaveAttribute('data-animate', 'true');
  });

  test('page titles are visible before JavaScript runs', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/en/services');
    const header = page.locator('.title-rise');
    await expect(header).toBeVisible();
    await expect(header).toHaveCSS('opacity', '1');
    await context.close();
  });

  test('pages do not contain texts that only the server uses', async ({ request }) => {
    const html = await (await request.get('/en')).text();
    expect(html).not.toContain('leadNotifySubject');
  });

  for (const url of ['/en', '/ar', '/en/services', '/ar/contact']) {
    test(`${url} does not jump while loading`, async ({ page }) => {
      await page.addInitScript(() => {
        const store = window as unknown as { layoutShift: number };
        store.layoutShift = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
            if (!shift.hadRecentInput) store.layoutShift += shift.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await gotoHydrated(page, url);
      await page.waitForTimeout(1000);
      const total = await page.evaluate(
        () => (window as unknown as { layoutShift: number }).layoutShift,
      );
      expect(total).toBeLessThanOrEqual(0.1);
    });
  }
});

// ── src/i18n/clientMessages.ts ─────────────────────────────────────────────

function sourceFiles(folder: string): string[] {
  return (readdirSync(folder, { recursive: true }) as string[])
    .filter((name) => /\.tsx?$/.test(name))
    .map((name) => path.join(folder, name));
}

function importedFiles(file: string, code: string): string[] {
  const found: string[] = [];
  for (const match of code.matchAll(/^(?:import|export)\s+(?!type\b)[^;]*?from\s+'([^']+)'/gm)) {
    const target = match[1] ?? '';
    let base: string | undefined;
    if (target.startsWith('@/')) base = path.join('src', target.slice(2));
    else if (target.startsWith('.')) base = path.join(path.dirname(file), target);
    if (!base) continue;
    const resolved = [`${base}.tsx`, `${base}.ts`].find((name) => existsSync(name));
    if (resolved) found.push(resolved);
  }
  return found;
}

test('every text used in the browser is sent to the browser', async () => {
  test.skip(test.info().project.name !== 'desktop', 'File check runs once.');
  const queue = [...sourceFiles('src'), ...sourceFiles('app')].filter((file) =>
    readFileSync(file, 'utf8').startsWith("'use client'"),
  );
  const visited = new Set<string>();
  const used = new Set<string>();
  while (queue.length > 0) {
    const file = queue.pop() ?? '';
    if (visited.has(file)) continue;
    visited.add(file);
    const code = readFileSync(file, 'utf8');
    for (const match of code.matchAll(/useTranslations\('([A-Za-z]+)/g)) used.add(match[1] ?? '');
    queue.push(...importedFiles(file, code));
  }
  expect(used.size).toBeGreaterThan(10);
  const sent: readonly string[] = CLIENT_NAMESPACES;
  expect([...used].filter((name) => !sent.includes(name))).toEqual([]);
});
