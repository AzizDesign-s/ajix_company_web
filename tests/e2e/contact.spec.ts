import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const API = '/api/contact';

// Synthetic fixture only (never real customer data).
function payload(overrides: Record<string, string> = {}): Record<string, string> {
  return {
    idempotencyKey: randomUUID(),
    locale: 'en',
    intent: 'quote',
    fullName: 'Test Customer',
    email: 'customer@example.com',
    company: 'Example LLC',
    service: 'digital-marketing',
    budget: 'from10to25k',
    timeline: 'oneToThree',
    message: 'Synthetic test enquiry for a marketing project.',
    consent: 'yes',
    faxNumber: '',
    ...overrides,
  };
}

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('contact page (Sprint 33)', () => {
  test('renders with quote selected by default and contact details', async ({ page }) => {
    const response = await page.goto('/en/contact');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Contact us | AjiX Technologies');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      "Let's talk about your project",
    );
    await expect(main.getByRole('radio', { name: /Get a quote/ })).toBeChecked();
    await expect(main.getByRole('combobox', { name: 'Service', exact: true })).toBeVisible();
    const details = main.getByRole('complementary', { name: 'Contact details' });
    await expect(details.getByRole('link', { name: 'hello@ajixtech.com' })).toHaveAttribute(
      'href',
      'mailto:hello@ajixtech.com',
    );
    await expect(details).toContainText('Within 1 business day');
  });

  test('?service= preselects the quote service', async ({ page }) => {
    await page.goto('/en/contact?service=digital-marketing');
    await expect(
      page.getByRole('main').getByRole('combobox', { name: 'Service', exact: true }),
    ).toHaveValue('digital-marketing');
  });

  test('?product= preselects a product enquiry', async ({ page }) => {
    await page.goto('/en/contact?product=hrms');
    const main = page.getByRole('main');
    await expect(main.getByRole('radio', { name: /Product enquiry/ })).toBeChecked();
    await expect(main.getByRole('combobox', { name: 'Product', exact: true })).toHaveValue('hrms');
  });

  test('switching intent shows the matching fields', async ({ page }) => {
    await gotoHydrated(page, '/en/contact');
    const main = page.getByRole('main');
    await main.getByRole('radio', { name: /General enquiry/ }).check();
    await expect(main.getByRole('combobox', { name: 'Service', exact: true })).toHaveCount(0);
    await main.getByRole('radio', { name: /Partnership/ }).check();
    await expect(main.getByLabel('Partnership type')).toBeVisible();
    await expect(main.getByLabel('Company website')).toBeVisible();
  });

  test('browser validation shows errors and focuses the first field', async ({ page }) => {
    await gotoHydrated(page, '/en/contact');
    const main = page.getByRole('main');
    await main.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(main.getByLabel('Full name')).toBeFocused();
    await expect(main.getByText('Please check the highlighted fields.')).toBeVisible();
    await expect(main.getByText('Please confirm to continue.')).toBeVisible();
  });

  test('a complete quote request is stored and confirmed with a reference', async ({ page }) => {
    await gotoHydrated(page, '/en/contact?service=custom-website-solutions');
    const main = page.getByRole('main');
    await main.getByLabel('Full name').fill('Test Customer');
    await main.getByRole('textbox', { name: 'Email', exact: true }).fill('customer@example.com');
    await main.getByLabel('Budget (AED)').selectOption('from25to50k');
    await main
      .getByRole('textbox', { name: 'Message', exact: true })
      .fill('Synthetic test: we need a new website.');
    await main.getByLabel(/I agree that AjiX Technologies may store and use my details/).check();
    await main.getByRole('button', { name: 'Send enquiry' }).click();

    const heading = page.getByRole('heading', { name: "Thank you, we've received your enquiry" });
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(main).toContainText(/Your reference: ENQ-[0-9A-F]{8}/);
  });

  test.describe('API', () => {
    // Direct API checks run once (desktop project) to stay within the rate limit.
    test.beforeEach(() => {
      test.skip(test.info().project.name !== 'desktop', 'API checks run once.');
    });

    test('retrying with the same key returns the same reference', async ({ request }) => {
      const body = payload();
      const first = await request.post(API, { multipart: body });
      const second = await request.post(API, { multipart: body });
      expect(first.status()).toBe(200);
      const a = (await first.json()) as { reference: string };
      const b = (await second.json()) as { reference: string };
      expect(b.reference).toBe(a.reference);
    });

    test('an unknown intent is rejected', async ({ request }) => {
      const response = await request.post(API, { multipart: payload({ intent: 'spam' }) });
      expect(response.status()).toBe(400);
    });

    test('an unknown service and a missing consent are reported per field', async ({ request }) => {
      const response = await request.post(API, {
        multipart: payload({ service: 'not-a-service', consent: '' }),
      });
      expect(response.status()).toBe(422);
      const body = (await response.json()) as { fields?: Record<string, string> };
      expect(body.fields).toEqual({ service: 'invalid', consent: 'required' });
    });
  });

  test('Arabic contact page renders in Arabic', async ({ page }) => {
    await page.goto('/ar/contact');
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(
      'لنتحدث عن مشروعك',
    );
  });

  test('contact page has no WCAG 2.2 AA violations', async ({ page }) => {
    await gotoHydrated(page, '/en/contact');
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
