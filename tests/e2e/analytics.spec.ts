import { expect, test, type Page } from '@playwright/test';

// The preview page uses invented IDs and scripts that browsers never download,
// so these tests contact no provider.
const PREVIEW = '/en/design-system/cookie-consent';
const CAMPAIGN = 'utm_source=linkedin&utm_medium=social&utm_campaign=spring-launch';

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

const toolScripts = (page: Page) => page.locator('script[data-analytics]');

async function googleCalls(page: Page): Promise<unknown[][]> {
  return page.evaluate(() =>
    (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>)),
  );
}

async function googleEvents(page: Page, name: string): Promise<unknown[][]> {
  return (await googleCalls(page)).filter((call) => call[0] === 'event' && call[1] === name);
}

async function metaCalls(page: Page): Promise<unknown[][]> {
  return page.evaluate(() => (window.fbq?.queue ?? []) as unknown[][]);
}

async function choose(page: Page, button: 'Accept all' | 'Reject all') {
  await page.getByTestId('cookie-banner').getByRole('button', { name: button }).click();
}

test.describe('analytics (Sprint 41)', () => {
  test('nothing loads on the site while no tool is configured', async ({ page }) => {
    await gotoHydrated(page, '/en');
    await expect(toolScripts(page)).toHaveCount(0);
  });

  test('nothing loads before a choice or after a rejection', async ({ page }) => {
    await gotoHydrated(page, `${PREVIEW}?${CAMPAIGN}`);
    await expect(toolScripts(page)).toHaveCount(0);
    await choose(page, 'Reject all');
    await expect(page.getByTestId('cookie-banner')).toHaveCount(0);
    await expect(toolScripts(page)).toHaveCount(0);
    expect(await googleCalls(page)).toEqual([]);
    expect(await page.evaluate(() => window.sessionStorage.getItem('ajix-campaign'))).toBeNull();
  });

  test('accepting starts the three tools with clean page addresses', async ({ page }) => {
    await gotoHydrated(page, `${PREVIEW}?${CAMPAIGN}&email=person%40example.com`);
    await choose(page, 'Accept all');
    await expect(toolScripts(page)).toHaveCount(3);

    const calls = await googleCalls(page);
    expect(calls[0]).toEqual([
      'consent',
      'default',
      {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      },
    ]);
    expect(await googleEvents(page, 'page_view')).toHaveLength(1);
    const text = JSON.stringify(calls);
    expect(text).toContain(CAMPAIGN);
    expect(text).not.toContain('example.com');

    const clarity = await page.evaluate(() => window.clarity?.q);
    expect(clarity).toEqual([
      ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }],
    ]);
    expect(await metaCalls(page)).toContainEqual(['track', 'PageView']);
  });

  test('analytics alone never starts the advertising tool', async ({ page }) => {
    await gotoHydrated(page, PREVIEW);
    await page.getByTestId('cookie-banner').getByRole('button', { name: 'Choose' }).click();
    const dialog = page.getByRole('dialog', { name: 'Cookie settings' });
    await dialog.locator('#consent-analytics').check();
    await dialog.getByRole('button', { name: 'Save choices' }).click();

    await expect(toolScripts(page)).toHaveCount(2);
    await expect(page.locator('script[data-analytics="metaPixel"]')).toHaveCount(0);
    expect(await page.evaluate(() => typeof window.fbq)).toBe('undefined');
  });

  test('withdrawing permission removes the tools and their cookies', async ({ page, context }) => {
    await gotoHydrated(page, PREVIEW);
    await choose(page, 'Accept all');
    await expect(toolScripts(page)).toHaveCount(3);
    const url = new URL(page.url()).origin;
    await context.addCookies([
      { name: '_ga', value: 'test', url },
      { name: '_clck', value: 'test', url },
      { name: '_fbp', value: 'test', url },
    ]);

    await page.getByRole('main').getByRole('button', { name: 'Cookie settings' }).click();
    await page
      .getByRole('dialog', { name: 'Cookie settings' })
      .getByRole('button', { name: 'Reject all' })
      .click();

    await expect(toolScripts(page)).toHaveCount(0);
    await expect
      .poll(async () =>
        (await context.cookies())
          .map((cookie) => cookie.name)
          .filter((name) => /^_(ga|clck|fbp)/.test(name)),
      )
      .toEqual([]);
  });

  test('a lead is counted once, after the server confirms it, without personal data', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const original = window.fetch.bind(window);
      window.fetch = (input, init) => {
        if (init?.body instanceof FormData) {
          const fields = [...init.body.entries()].filter(([, value]) => typeof value === 'string');
          window.sessionStorage.setItem('test-enquiry', JSON.stringify(Object.fromEntries(fields)));
        }
        return original(input, init);
      };
    });
    await page.route('**/api/contact', (route) =>
      route.fulfill({ json: { ok: true, reference: 'ENQ-1234ABCD' } }),
    );

    await gotoHydrated(page, `${PREVIEW}?${CAMPAIGN}`);
    await choose(page, 'Accept all');
    await expect(toolScripts(page)).toHaveCount(3);

    // A link inside the site keeps the tools running.
    await page.getByRole('contentinfo').locator('a[href="/en/contact"]').first().click();
    const main = page.getByRole('main');
    await main.getByRole('radio', { name: /General enquiry/ }).check();

    await main.getByRole('button', { name: 'Send enquiry' }).click();
    await expect.poll(async () => (await googleEvents(page, 'form_error')).length).toBe(1);
    expect(await googleEvents(page, 'generate_lead')).toHaveLength(0);

    await main.getByLabel('Full name').fill('Test Customer');
    await main.getByRole('textbox', { name: 'Email', exact: true }).fill('customer@example.com');
    await main
      .getByRole('textbox', { name: 'Message', exact: true })
      .fill('Synthetic analytics test enquiry.');
    await main.getByLabel(/I agree that AjiX Technologies may store and use my details/).check();
    await main.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(main).toContainText('ENQ-1234ABCD');

    const leads = await googleEvents(page, 'generate_lead');
    expect(leads).toHaveLength(1);
    const params = leads[0]?.[2] as Record<string, unknown>;
    expect(params).toMatchObject({ enquiry_type: 'general', site_language: 'en' });

    const meta = await metaCalls(page);
    expect(meta.filter((call) => call[1] === 'Lead')).toEqual([
      ['track', 'Lead', { content_category: 'general' }, { eventID: params.event_id }],
    ]);

    const everything = JSON.stringify([await googleCalls(page), meta]);
    for (const secret of ['Test Customer', 'example.com', 'Synthetic', 'ENQ-']) {
      expect(everything).not.toContain(secret);
    }

    const enquiry = await page.evaluate(
      () =>
        JSON.parse(window.sessionStorage.getItem('test-enquiry') ?? '{}') as Record<string, string>,
    );
    expect(enquiry).toMatchObject({
      utmSource: 'linkedin',
      utmMedium: 'social',
      utmCampaign: 'spring-launch',
    });
  });

  test('both forms are hidden from visit recordings', async ({ page }) => {
    await page.goto('/en/contact');
    await expect(page.locator('[data-clarity-mask="true"] form')).toHaveCount(1);
    await page.goto('/en/careers/sample-ui-ux-designer');
    await expect(page.locator('[data-clarity-mask="true"] form')).toHaveCount(1);
  });
});
