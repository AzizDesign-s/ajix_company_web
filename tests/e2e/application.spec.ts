import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const OPEN = '/en/careers/sample-ui-ux-designer';
const API = '/api/careers/applications';
// Synthetic fixture only (never real applicant data).
const PDF = Buffer.from('%PDF-1.4\n% synthetic test resume\n%%EOF\n', 'latin1');

type FilePayload = { name: string; mimeType: string; buffer: Buffer };
type Multipart = Record<string, string | FilePayload>;

function payload(overrides: Multipart = {}): Multipart {
  return {
    idempotencyKey: randomUUID(),
    jobSlug: 'sample-ui-ux-designer',
    locale: 'en',
    fullName: 'Test Applicant',
    email: 'applicant@example.com',
    phone: '+971 50 000 0000',
    profileUrl: 'https://example.com/portfolio',
    experience: 'threeToFive',
    location: 'Dubai, UAE',
    noticePeriod: 'oneMonth',
    coverNote: 'Synthetic test application.',
    consent: 'yes',
    website: '',
    resume: { name: 'resume.pdf', mimeType: 'application/pdf', buffer: PDF },
    ...overrides,
  };
}

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test.describe('job application (Sprint 30)', () => {
  test('sample job shows the form in labelled test mode', async ({ page }) => {
    await page.goto(OPEN);
    const form = page.getByRole('region', { name: 'Apply for this role' });
    await expect(form).toContainText('Test application');
    await expect(form.getByLabel('Full name')).toBeVisible();
    await expect(form.getByLabel('Resume (PDF)')).toBeVisible();
  });

  test('browser validation shows errors and focuses the first field without sending', async ({
    page,
  }) => {
    const sent: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes(API)) sent.push(request.url());
    });
    await gotoHydrated(page, OPEN);
    const form = page.getByRole('region', { name: 'Apply for this role' });
    await form.getByRole('button', { name: 'Submit application' }).click();
    await expect(form.getByLabel('Full name')).toBeFocused();
    await expect(form.getByText('Please check the highlighted fields.')).toBeVisible();
    await expect(form.getByText('This field is required.').first()).toBeVisible();
    await expect(form.getByText('Please confirm to continue.')).toBeVisible();
    expect(sent).toHaveLength(0);
  });

  test('a complete application is stored and confirmed with a reference', async ({ page }) => {
    await gotoHydrated(page, OPEN);
    const form = page.getByRole('region', { name: 'Apply for this role' });
    await form.getByLabel('Full name').fill('Test Applicant');
    await form.getByRole('textbox', { name: 'Email', exact: true }).fill('applicant@example.com');
    await form.getByLabel('Years of experience').selectOption('threeToFive');
    await form.getByLabel('Current location').fill('Dubai, UAE');
    await form.getByLabel('Notice period').selectOption('oneMonth');
    await form
      .getByLabel('Resume (PDF)')
      .setInputFiles({ name: 'resume.pdf', mimeType: 'application/pdf', buffer: PDF });
    await form.getByLabel(/I agree that AjiX Technologies/).check();
    await form.getByRole('button', { name: 'Submit application' }).click();

    const heading = page.getByRole('heading', { name: 'Application received' });
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(page.getByRole('main')).toContainText(/Your reference: APP-[0-9A-F]{8}/);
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
      expect(second.status()).toBe(200);
      const a = (await first.json()) as { ok: boolean; reference: string };
      const b = (await second.json()) as { ok: boolean; reference: string };
      expect(a.ok).toBe(true);
      expect(b.reference).toBe(a.reference);
    });

    test('closed jobs are rejected', async ({ request }) => {
      const response = await request.post(API, {
        multipart: payload({ jobSlug: 'sample-frontend-developer' }),
      });
      expect(response.status()).toBe(409);
      expect(await response.json()).toEqual({ ok: false, error: 'closed' });
    });

    test('a non-PDF file named .pdf is rejected', async ({ request }) => {
      const response = await request.post(API, {
        multipart: payload({
          resume: {
            name: 'resume.pdf',
            mimeType: 'application/pdf',
            buffer: Buffer.from('not a pdf'),
          },
        }),
      });
      expect(response.status()).toBe(422);
      expect(await response.json()).toEqual({
        ok: false,
        error: 'invalid',
        fields: { resume: 'fileType' },
      });
    });

    test('missing consent is rejected', async ({ request }) => {
      const response = await request.post(API, { multipart: payload({ consent: '' }) });
      expect(response.status()).toBe(422);
      const body = (await response.json()) as { fields?: Record<string, string> };
      expect(body.fields?.consent).toBe('required');
    });
  });

  test('application form has no WCAG 2.2 AA violations', async ({ page }) => {
    await gotoHydrated(page, OPEN);
    const results = await new AxeBuilder({ page }).include('#apply').withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
