import { createHash, randomUUID } from 'node:crypto';
import { expect, test, type APIRequestContext } from '@playwright/test';

// Integration tests (Sprint 36): the real server code against the local
// provider mock (tests/mocks/providerMock.mjs). Synthetic data and fake keys
// only; nothing reaches Supabase, Resend or Cloudflare.
const MOCK = 'http://127.0.0.1:3199';
const PDF = Buffer.from('%PDF-1.4\n% synthetic integration resume\n%%EOF\n', 'latin1');

interface LogEntry {
  seq: number;
  method: string;
  path: string;
}

interface MockState {
  tables: Record<string, Record<string, unknown>[]>;
  objects: { path: string; size: number; contentType: string }[];
  rateLimitKeys: string[];
  deliveries: { idempotencyKey: string; to: string; replyTo?: string; subject: string }[];
  log: LogEntry[];
}

async function mockState(request: APIRequestContext): Promise<MockState> {
  return (await (await request.get(`${MOCK}/__state`)).json()) as MockState;
}

function lead(overrides: Record<string, string> = {}): Record<string, string> {
  return {
    idempotencyKey: randomUUID(),
    locale: 'en',
    intent: 'general',
    fullName: 'Integration Tester',
    email: 'tester@example.com',
    message: 'Synthetic integration test enquiry.',
    consent: 'yes',
    faxNumber: '',
    'cf-turnstile-response': 'pass-contact',
    ...overrides,
  };
}

const leadId = (key: string) =>
  createHash('sha256').update(`lead:${key}`).digest('hex').slice(0, 32);
const applicationId = (key: string) => createHash('sha256').update(key).digest('hex').slice(0, 32);

const firstSeq = (log: LogEntry[], method: string, prefix: string) =>
  log.find((entry) => entry.method === method && entry.path.startsWith(prefix))?.seq;

test.describe.configure({ mode: 'serial' });

test.describe('provider integration (Sprint 36)', () => {
  test.beforeEach(async ({ request }) => {
    await request.post(`${MOCK}/__reset`);
  });

  test('an enquiry is stored, then queued, then emailed with idempotency keys', async ({
    request,
  }) => {
    const body = lead();
    expect((await request.post('/api/contact', { multipart: body })).status()).toBe(200);
    const id = leadId(body.idempotencyKey ?? '');

    await expect
      .poll(async () => (await mockState(request)).deliveries.map((d) => d.idempotencyKey).sort())
      .toEqual([`${id}.leadAcknowledgement`, `${id}.leadNotification`]);
    await expect
      .poll(async () => (await mockState(request)).tables.email_outbox?.map((row) => row.status))
      .toEqual(['sent', 'sent']);

    const state = await mockState(request);
    expect(state.tables.leads?.map((row) => row.id)).toEqual([id]);

    const stored = firstSeq(state.log, 'POST', '/rest/v1/leads') ?? 0;
    const queued = firstSeq(state.log, 'POST', '/rest/v1/email_outbox') ?? 0;
    const emailed = firstSeq(state.log, 'POST', '/emails') ?? 0;
    expect(stored).toBeGreaterThan(0);
    expect(stored).toBeLessThan(queued);
    expect(queued).toBeLessThan(emailed);

    const notification = state.deliveries.find((d) =>
      d.idempotencyKey.endsWith('leadNotification'),
    );
    expect(notification?.to).toBe('team@example.com');
    expect(notification?.replyTo).toBe('tester@example.com');
  });

  test('retrying the same enquiry stores one row and sends each email once', async ({
    request,
  }) => {
    const body = lead();
    expect((await request.post('/api/contact', { multipart: body })).status()).toBe(200);
    expect((await request.post('/api/contact', { multipart: body })).status()).toBe(200);

    await expect.poll(async () => (await mockState(request)).deliveries.length).toBe(2);
    const state = await mockState(request);
    expect(state.tables.leads).toHaveLength(1);
    expect(state.tables.email_outbox).toHaveLength(2);
  });

  test('an application uploads the resume privately before inserting the row', async ({
    request,
  }) => {
    const key = randomUUID();
    const response = await request.post('/api/careers/applications', {
      multipart: {
        idempotencyKey: key,
        jobSlug: 'sample-ui-ux-designer',
        locale: 'en',
        fullName: 'Integration Applicant',
        email: 'applicant@example.com',
        experience: 'threeToFive',
        location: 'Dubai, UAE',
        noticePeriod: 'oneMonth',
        consent: 'yes',
        website: '',
        'cf-turnstile-response': 'pass-application',
        resume: { name: 'resume.pdf', mimeType: 'application/pdf', buffer: PDF },
      },
    });
    expect(response.status()).toBe(200);
    const id = applicationId(key);

    await expect.poll(async () => (await mockState(request)).deliveries.length).toBe(2);
    const state = await mockState(request);

    expect(state.objects).toHaveLength(1);
    expect(state.objects[0]?.path).toMatch(
      new RegExp(`^resumes/applications/${id}/resume-[0-9a-f]{32}\\.pdf$`),
    );
    expect(state.objects[0]?.contentType).toBe('application/pdf');

    const uploaded = firstSeq(state.log, 'POST', '/storage/v1/object/resumes/') ?? 0;
    const inserted = firstSeq(state.log, 'POST', '/rest/v1/applications') ?? 0;
    expect(uploaded).toBeGreaterThan(0);
    expect(uploaded).toBeLessThan(inserted);

    expect(state.tables.applications?.[0]?.test).toBe(true);
    for (const delivery of state.deliveries)
      expect(delivery.subject.startsWith('[TEST]')).toBe(true);
  });

  test('a failing or missing bot-check token is rejected and nothing is stored', async ({
    request,
  }) => {
    const failing = await request.post('/api/contact', {
      multipart: lead({ 'cf-turnstile-response': 'fail' }),
    });
    expect(failing.status()).toBe(403);
    expect(await failing.json()).toEqual({ ok: false, error: 'botCheck' });

    const missing = await request.post('/api/contact', {
      multipart: lead({ 'cf-turnstile-response': '' }),
    });
    expect(missing.status()).toBe(403);

    const wrongAction = await request.post('/api/contact', {
      multipart: lead({ 'cf-turnstile-response': 'pass-application' }),
    });
    expect(wrongAction.status()).toBe(403);

    expect((await mockState(request)).tables.leads).toHaveLength(0);
  });

  test('a bot-check outage does not lose the enquiry', async ({ request }) => {
    const response = await request.post('/api/contact', {
      multipart: lead({ 'cf-turnstile-response': 'down' }),
    });
    expect(response.status()).toBe(200);
    expect((await mockState(request)).tables.leads).toHaveLength(1);
  });

  test('the shared rate limit blocks the 11th request and stores only hashed keys', async ({
    request,
  }) => {
    // Rate limits are counted before the body is read, so invalid requests count too.
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await request.post('/api/contact', { multipart: { faxNumber: '' } });
      expect(response.status()).toBe(400);
    }
    const blocked = await request.post('/api/contact', { multipart: lead() });
    expect(blocked.status()).toBe(429);

    const state = await mockState(request);
    expect(state.rateLimitKeys).toHaveLength(1);
    expect(state.rateLimitKeys[0]).toMatch(/^lead:[0-9a-f]{32}$/);
    expect(state.tables.leads).toHaveLength(0);
  });

  test('failed emails stay pending and are sent by the retry endpoint', async ({ request }) => {
    await request.post(`${MOCK}/__control`, { data: { resendFailNext: 2 } });
    const body = lead();
    expect((await request.post('/api/contact', { multipart: body })).status()).toBe(200);

    await expect
      .poll(async () =>
        (await mockState(request)).tables.email_outbox?.map((row) => [
          row.status,
          row.attempts,
          row.last_error,
        ]),
      )
      .toEqual([
        ['pending', 1, 'http_500'],
        ['pending', 1, 'http_500'],
      ]);

    const retry = await request.post('/api/internal/outbox', {
      headers: { 'x-outbox-secret': 'integration-test-only' },
    });
    expect(retry.status()).toBe(200);
    const report = (await retry.json()) as { ok: boolean; sent: number };
    expect(report).toMatchObject({ ok: true, sent: 2 });

    const state = await mockState(request);
    expect(state.tables.email_outbox?.map((row) => row.status)).toEqual(['sent', 'sent']);
    expect(state.deliveries).toHaveLength(2);
  });
});
