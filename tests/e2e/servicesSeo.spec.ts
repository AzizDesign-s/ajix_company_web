import { expect, test } from '@playwright/test';

test.describe('service contextual quotes and metadata', () => {
  test('quote links on a service page preselect that service', async ({ page }) => {
    await page.goto('/en/services/digital-marketing');
    const main = page.getByRole('main');

    const header = main.locator('section[aria-labelledby="page-title"]');
    await expect(header.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '/en/contact?service=digital-marketing',
    );

    const finalCta = main.locator('section').last();
    await expect(finalCta.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '/en/contact?service=digital-marketing',
    );
    await expect(finalCta.getByRole('link', { name: 'Book Appointment' })).toHaveAttribute(
      'href',
      '/en/book-appointment',
    );
  });

  test('Arabic quote link keeps the locale and the service', async ({ page }) => {
    await page.goto('/ar/services/ui-ux-product-design');
    const header = page.getByRole('main').locator('section[aria-labelledby="page-title"]');
    await expect(header.getByRole('link', { name: 'اطلب عرض سعر' })).toHaveAttribute(
      'href',
      '/ar/contact?service=ui-ux-product-design',
    );
  });

  test('related work lists approved case studies that used the service', async ({ page }) => {
    await page.goto('/en/services/custom-software-development');
    const related = page.getByRole('main').getByRole('region', { name: 'Related work' });
    await expect(related.getByRole('heading', { level: 3 })).toHaveText([
      'QR Ordering (Digital System)',
      'Apex DriveOS',
    ]);
    await expect(
      related.getByRole('link', { name: /Read case study.*Apex DriveOS/ }),
    ).toHaveAttribute('href', '/en/work/apex-driveos');
  });

  test('related work stays hidden when no approved case study used the service', async ({
    page,
  }) => {
    await page.goto('/en/services/digital-marketing');
    await expect(page.getByRole('main').getByRole('heading', { name: 'Related work' })).toHaveCount(
      0,
    );
  });

  test('service page has canonical, hreflang and Open Graph metadata', async ({ page }) => {
    await page.goto('/en/services/digital-marketing');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/en\/services\/digital-marketing$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      'href',
      /\/en\/services\/digital-marketing$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute(
      'href',
      /\/ar\/services\/digital-marketing$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      'href',
      /\/en\/services\/digital-marketing$/,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'Digital Marketing',
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'en_AE');
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );
  });

  test('Arabic service page metadata points to the Arabic URL', async ({ page }) => {
    await page.goto('/ar/services/digital-marketing');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/ar\/services\/digital-marketing$/,
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'ar_AE');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'التسويق الرقمي',
    );
  });

  test('services listing has its own canonical and stays noindex before launch', async ({
    page,
  }) => {
    await page.goto('/en/services');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/services$/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});
