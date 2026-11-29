import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PRODUCTS = 'Software products for growing businesses';
const SERVICES = 'Services that cover the full digital journey';

async function revealSection(page: Page, name: string) {
  const section = page.getByRole('region', { name });
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator('[data-revealed="true"]').first()).toBeAttached();
  return section;
}

test.describe('homepage products and services', () => {
  test('products section lists CRM and HRMS with contextual links', async ({ page }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: PRODUCTS });
    await expect(section.getByRole('heading', { level: 3 })).toHaveText([
      'CRM Software',
      'HRMS Software',
    ]);
    await expect(
      section.getByRole('link', { name: /Explore product.*CRM Software/ }),
    ).toHaveAttribute('href', '/en/products/crm');
    await expect(
      section.getByRole('link', { name: /Explore product.*HRMS Software/ }),
    ).toHaveAttribute('href', '/en/products/hrms');
    await expect(section.getByRole('link', { name: 'View all products' })).toHaveAttribute(
      'href',
      '/en/products',
    );
    await expect(section.getByRole('link', { name: 'Compare products' })).toHaveAttribute(
      'href',
      '/en/products/compare',
    );
  });

  test('services section lists the five confirmed services', async ({ page }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: SERVICES });
    await expect(section.getByRole('heading', { level: 3 })).toHaveText([
      'Custom Software Development',
      'Custom Website Solutions',
      'UI/UX & Product Design',
      'Digital Marketing',
      'Corporate Graphic Design',
    ]);
    await expect(
      section.getByRole('link', { name: /Explore service.*UI\/UX & Product Design/ }),
    ).toHaveAttribute('href', '/en/services/ui-ux-product-design');
    await expect(section.getByRole('link', { name: 'View all services' })).toHaveAttribute(
      'href',
      '/en/services',
    );
  });

  test('decorative index numbers are not exposed as text', async ({ page }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: SERVICES });
    await expect(section.getByText('01', { exact: true })).toHaveCount(0);
  });

  test('Arabic card links keep the /ar prefix', async ({ page }) => {
    await page.goto('/ar');
    const main = page.getByRole('main');
    await expect(main.locator('a[href="/ar/products/crm"]')).toHaveCount(1);
    await expect(main.locator('a[href="/ar/services/corporate-graphic-design"]')).toHaveCount(1);
  });

  test('revealed sections have no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    await revealSection(page, PRODUCTS);
    await revealSection(page, SERVICES);
    await page.waitForTimeout(1200);
    const results = await new AxeBuilder({ page })
      .include('main section[aria-labelledby="home-products-title"]')
      .include('main section[aria-labelledby="home-services-title"]')
      .withTags(WCAG_TAGS)
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
