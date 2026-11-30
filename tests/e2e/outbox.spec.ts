import { createHash, randomUUID } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';

// The Playwright server runs with DATA_STORE_DRIVER=local, EMAIL_DRIVER=disabled
// and a test-only OUTBOX_RETRY_SECRET (playwright.config.ts), so these checks
// read the local outbox and never send real email.
const OUTBOX = path.join(process.cwd(), '.data', 'outbox');
const TEST_SECRET = 'playwright-test-only-not-a-secret';
const PDF = Buffer.from('%PDF-1.4\n% synthetic test resume\n%%EOF\n', 'latin1');

interface Entry {
  status: string;
  attempts: number;
  message: { to: string; replyTo?: string; subject: string; html: string; text: string };
}

const recordId = (seed: string) => createHash('sha256').update(seed).digest('hex').slice(0, 32);

async function entriesFor(id: string): Promise<string[]> {
  return (await readdir(OUTBOX)).filter((name) => name.startsWith(`${id}.`)).sort();
}

async function readEntry(name: string): Promise<Entry> {
  return JSON.parse(await readFile(path.join(OUTBOX, name), 'utf8')) as Entry;
}

test.describe('email outbox (Sprint 34)', () => {
  // File and API checks run once (desktop project) to stay within the rate limit.
  test.beforeEach(() => {
    test.skip(test.info().project.name !== 'desktop', 'Outbox checks run once.');
  });

  test('an enquiry queues two escaped emails once, even when retried', async ({ request }) => {
    const key = randomUUID();
    const body = {
      idempotencyKey: key,
      locale: 'en',
      intent: 'general',
      fullName: '<b>Test</b> Customer',
      email: 'customer@example.com',
      message: 'Synthetic test enquiry <script>alert(1)</script>',
      consent: 'yes',
      faxNumber: '',
    };
    expect((await request.post('/api/contact', { multipart: body })).status()).toBe(200);
    expect((await request.post('/api/contact', { multipart: body })).status()).toBe(200);

    const id = recordId(`lead:${key}`);
    const names = await entriesFor(id);
    expect(names).toEqual([`${id}.leadAcknowledgement.json`, `${id}.leadNotification.json`]);

    const ack = await readEntry(`${id}.leadAcknowledgement.json`);
    expect(ack.status).toBe('pending');
    expect(ack.message.to).toBe('customer@example.com');
    expect(ack.message.subject).toMatch(/^We've received your enquiry \(ENQ-[0-9A-F]{8}\)$/);
    expect(ack.message.html).toContain('&lt;b&gt;Test&lt;/b&gt; Customer');
    expect(ack.message.html).not.toContain('<script>');

    const notification = await readEntry(`${id}.leadNotification.json`);
    expect(notification.message.replyTo).toBe('customer@example.com');
    expect(notification.message.subject).toMatch(/^New enquiry ENQ-[0-9A-F]{8}: General enquiry$/);
  });

  test('a sample-job application queues [TEST] emails', async ({ request }) => {
    const key = randomUUID();
    const response = await request.post('/api/careers/applications', {
      multipart: {
        idempotencyKey: key,
        jobSlug: 'sample-ui-ux-designer',
        locale: 'ar',
        fullName: 'Test Applicant',
        email: 'applicant@example.com',
        experience: 'oneToThree',
        location: 'Dubai, UAE',
        noticePeriod: 'immediate',
        consent: 'yes',
        website: '',
        resume: { name: 'resume.pdf', mimeType: 'application/pdf', buffer: PDF },
      },
    });
    expect(response.status()).toBe(200);

    const id = recordId(key);
    const notification = await readEntry(`${id}.applicationNotification.json`);
    expect(notification.message.subject.startsWith('[TEST] New application APP-')).toBe(true);
    expect(notification.message.html).toContain('not attached');

    const ack = await readEntry(`${id}.applicationAcknowledgement.json`);
    expect(ack.message.to).toBe('applicant@example.com');
    expect(ack.message.html).toContain('dir="rtl"');
    expect(ack.message.subject.startsWith('[تجربة]')).toBe(true);
  });

  test('the retry endpoint requires the secret', async ({ request }) => {
    expect((await request.post('/api/internal/outbox')).status()).toBe(401);
    const wrong = await request.post('/api/internal/outbox', {
      headers: { 'x-outbox-secret': 'wrong' },
    });
    expect(wrong.status()).toBe(401);

    const ok = await request.post('/api/internal/outbox', {
      headers: { 'x-outbox-secret': TEST_SECRET },
    });
    expect(ok.status()).toBe(200);
    const report = (await ok.json()) as { ok: boolean; sent: number };
    expect(report.ok).toBe(true);
    expect(report.sent).toBe(0); // email is disabled in tests
  });
});
