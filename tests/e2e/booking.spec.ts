import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
// playwright.config.ts sets NEXT_PUBLIC_BOOKING_URL to this test link; every
// request to calendly.com is stubbed, so tests never reach the real service.
const TEST_LINK = 'https://calendly.com/ajix-test/30min';

async function stubCalendly(page: Page, html = '<html><body>Calendly stub</body></html>') {
  await page.route('https://calendly.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: html }),
  );
}

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('book appointment (Sprint 35)', () => {
  test('renders topics and meeting details, with nothing loaded from Calendly', async ({
    page,
  }) => {
    const calendlyRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('calendly.com')) calendlyRequests.push(request.url());
    });
    const response = await page.goto('/en/book-appointment');
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveTitle('Book an appointment | AjiX Technologies');

    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Book a call with our team');
    await expect(main.getByRole('radio', { name: /Project consultation/ })).toBeChecked();
    const details = main.getByRole('complementary', { name: 'Meeting details' });
    await expect(details).toContainText('30 minutes');
    await expect(details).toContainText('English or Arabic');
    await expect(main.locator('iframe')).toHaveCount(0);
    expect(calendlyRequests).toHaveLength(0);
  });

  test('?product=hrms preselects the HRMS preview demo', async ({ page }) => {
    await page.goto('/en/book-appointment?product=hrms');
    const main = page.getByRole('main');
    await expect(main.getByRole('radio', { name: /HRMS preview demo/ })).toBeChecked();
    await expect(main).toContainText('This product is in development.');
    await expect(main.getByRole('link', { name: /Open in Calendly/ })).toHaveAttribute(
      'href',
      /utm_content=hrmsDemo/,
    );
  });

  test('the new-tab link and the form fallback follow the chosen topic', async ({ page }) => {
    await gotoHydrated(page, '/en/book-appointment');
    const main = page.getByRole('main');
    await main.getByRole('radio', { name: /CRM preview demo/ }).check();
    const external = main.getByRole('link', { name: /Open in Calendly/ });
    await expect(external).toHaveAttribute(
      'href',
      new RegExp(`^${TEST_LINK}\\?.*utm_content=crmDemo`),
    );
    await expect(external).toHaveAttribute('target', '_blank');
    await expect(external).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(main.getByRole('link', { name: 'Send a request instead' })).toHaveAttribute(
      'href',
      '/en/contact?product=crm',
    );
  });

  test('clicking "Show available times" loads the Calendly embed', async ({ page }) => {
    await stubCalendly(page);
    await gotoHydrated(page, '/en/book-appointment');
    const main = page.getByRole('main');
    await main.getByRole('button', { name: 'Show available times' }).click();
    const frame = main.locator('iframe[title^="Calendly scheduling"]');
    await expect(frame).toBeVisible();
    await expect(frame).toHaveAttribute('src', /embed_type=Inline/);
    await expect(frame).toHaveAttribute('src', /utm_content=consultation/);
    await expect(frame).toHaveAttribute('src', /embed_domain=/);
  });

  test('a Calendly booking event shows the confirmation', async ({ page }) => {
    await stubCalendly(
      page,
      "<html><body><script>parent.postMessage({ event: 'calendly.event_scheduled', payload: {} }, '*');</script></body></html>",
    );
    await gotoHydrated(page, '/en/book-appointment');
    await page.getByRole('main').getByRole('button', { name: 'Show available times' }).click();
    const heading = page.getByRole('heading', { name: 'Your meeting is booked' });
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
  });

  test('messages from other origins are ignored', async ({ page }) => {
    await stubCalendly(page);
    await gotoHydrated(page, '/en/book-appointment');
    await page.getByRole('main').getByRole('button', { name: 'Show available times' }).click();
    await page.evaluate(() =>
      window.postMessage({ event: 'calendly.event_scheduled' }, window.location.origin),
    );
    await expect(page.getByRole('heading', { name: 'Your meeting is booked' })).toHaveCount(0);
  });

  test('Arabic booking page renders in Arabic', async ({ page }) => {
    await page.goto('/ar/book-appointment');
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(
      'احجز مكالمة مع فريقنا',
    );
  });

  test('booking page has no WCAG 2.2 AA violations', async ({ page }) => {
    await gotoHydrated(page, '/en/book-appointment');
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
