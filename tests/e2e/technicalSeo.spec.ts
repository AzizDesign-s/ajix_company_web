import { expect, test, type Page } from '@playwright/test';

async function structuredData(page: Page, type: string): Promise<Record<string, unknown>[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks
    .map((block) => JSON.parse(block) as Record<string, unknown>)
    .filter((block) => block['@type'] === type);
}

test.describe('technical SEO (Sprint 39)', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== 'desktop', 'Server output is the same on mobile.');
  });

  test('homepage describes the company with confirmed facts only', async ({ page }) => {
    await page.goto('/en');
    const [organization] = await structuredData(page, 'Organization');
    expect(organization).toMatchObject({
      name: 'AjiX Technologies',
      email: 'hello@ajixtech.com',
    });
    for (const unverified of ['address', 'telephone', 'sameAs', 'aggregateRating']) {
      expect(organization).not.toHaveProperty(unverified);
    }
    expect(await structuredData(page, 'WebSite')).toHaveLength(1);
    const [faq] = await structuredData(page, 'FAQPage');
    expect(faq?.mainEntity).toHaveLength(5);
    expect(JSON.stringify(faq)).not.toContain('<');
  });

  test('service page has service, FAQ and breadcrumb data', async ({ page }) => {
    await page.goto('/ar/services/digital-marketing');
    const [service] = await structuredData(page, 'Service');
    expect(service?.name).toBe('التسويق الرقمي');
    expect(service?.url).toMatch(/\/ar\/services\/digital-marketing$/);
    expect(await structuredData(page, 'FAQPage')).toHaveLength(1);
    const [breadcrumbs] = await structuredData(page, 'BreadcrumbList');
    expect(breadcrumbs?.itemListElement).toHaveLength(3);
  });

  test('product page states its real status, without prices or ratings', async ({ page }) => {
    await page.goto('/en/products/crm');
    const [product] = await structuredData(page, 'SoftwareApplication');
    expect(product).toMatchObject({ creativeWorkStatus: 'In development' });
    expect(product).not.toHaveProperty('offers');
    expect(product).not.toHaveProperty('aggregateRating');
  });

  test('sitemap lists only public, indexable pages and they all work', async ({ request }) => {
    test.slow();
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
    const xml = await response.text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (match) => new URL(match[1] ?? '').pathname,
    );

    for (const path of [
      '/en',
      '/ar',
      '/en/products/crm',
      '/ar/services/digital-marketing',
      '/en/work/apex-driveos',
    ]) {
      expect(paths).toContain(path);
    }
    expect(paths.filter((path) => /sample|search|design-system|insights/.test(path))).toEqual([]);
    expect(new Set(paths).size).toBe(paths.length);
    expect(xml).toContain('hreflang="x-default"');

    for (const path of paths) {
      expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(200);
    }
  });

  test('robots.txt blocks the API and hides the sitemap before launch', async ({ request }) => {
    const text = await (await request.get('/robots.txt')).text();
    expect(text).toContain('Disallow: /api/');
    expect(text).not.toContain('Sitemap:');
  });

  const redirects = [
    ['/projects', '/en/work'],
    ['/projects/apex-driveos', '/en/work/apex-driveos'],
    ['/projects/retail-pos-system', '/en/work'],
    ['/products/showroom-garage-crm', '/en/products/crm'],
  ] as const;
  for (const [from, to] of redirects) {
    test(`old link ${from} moves permanently to ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(301);
      const location = new URL(response.headers()['location'] ?? '', 'http://localhost');
      expect(location.pathname).toBe(to);
      expect((await request.get(to)).status()).toBe(200);
    });
  }

  test('the old CV is gone', async ({ request }) => {
    expect((await request.get('/resume/resume.pdf')).status()).toBe(410);
  });
});
