import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const SERVICES = [
  ['Custom Software Development', 'custom-software-development'],
  ['Custom Website Solutions', 'custom-website-solutions'],
  ['UI/UX & Product Design', 'ui-ux-product-design'],
  ['Digital Marketing', 'digital-marketing'],
  ['Corporate Graphic Design', 'corporate-graphic-design'],
] as const;

test.describe('services listing', () => {
  test('lists the five services with links to their pages', async ({ page }) => {
    const response = await page.goto('/en/services');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Services | AjiX Technologies');

    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      'Services for every stage of your digital growth',
    );
    const trail = main.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(trail.locator('[aria-current="page"]')).toHaveText('Services');

    for (const [name, slug] of SERVICES) {
      await expect(
        main.getByRole('link', { name: new RegExp(`Explore service.*${name}`) }),
      ).toHaveAttribute('href', `/en/services/${slug}`);
    }
  });
});

test.describe('service detail template', () => {
  for (const [name, slug] of SERVICES) {
    test(`renders ${slug}`, async ({ page }) => {
      const response = await page.goto(`/en/services/${slug}`);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(`${name} | AjiX Technologies`);

      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(name);

      const trail = main.getByRole('navigation', { name: 'Breadcrumb' });
      await expect(trail.getByRole('link', { name: 'Services' })).toHaveAttribute(
        'href',
        '/en/services',
      );
      await expect(trail.locator('[aria-current="page"]')).toHaveText(name);

      const header = main.locator('section[aria-labelledby="page-title"]');
      await expect(header.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
        'href',
        `/en/contact?service=${slug}`,
      );
      await expect(header.getByRole('link', { name: 'Book Appointment' })).toHaveAttribute(
        'href',
        '/en/book-appointment',
      );

      const related = main.getByRole('region', { name: 'Other services' });
      await expect(related.getByRole('heading', { level: 3 })).toHaveCount(4);
      await expect(related.locator(`a[href="/en/services/${slug}"]`)).toHaveCount(0);
    });
  }

  test('unknown service slugs return 404', async ({ page }) => {
    const response = await page.goto('/en/services/not-a-service');
    expect(response?.status()).toBe(404);
  });

  test('Arabic service page is RTL with the Arabic title', async ({ page }) => {
    await page.goto('/ar/services/digital-marketing');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(
      'التسويق الرقمي',
    );
  });

  for (const path of ['/en/services', '/en/services/custom-software-development']) {
    test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.goto(path);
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
  }
});
