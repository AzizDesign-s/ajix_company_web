import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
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
  objects: { path: string; size: number; contentType: string; sha256: string }[];
  rateLimitKeys: string[];
  deliveries: {
    idempotencyKey: string;
    to: string;
    replyTo?: string;
    subject: string;
    text: string;
  }[];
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

// Runs a project script like npm does, against the mock.
async function runScript(args: string[], env: Record<string, string>) {
  try {
    const { stdout } = await promisify(execFile)(process.execPath, args, {
      env: { ...process.env, ...env },
    });
    return { ok: true, output: stdout };
  } catch (error) {
    const failed = error as { stdout?: string; stderr?: string };
    return { ok: false, output: (failed.stdout ?? '') + (failed.stderr ?? '') };
  }
}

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

  test('campaign tags are cleaned, stored and shown to the team only', async ({ request }) => {
    const body = lead({
      utmSource: 'linkedin',
      utmMedium: 'person@example.com',
      utmCampaign: 'spring-launch',
    });
    expect((await request.post('/api/contact', { multipart: body })).status()).toBe(200);

    await expect.poll(async () => (await mockState(request)).tables.email_outbox?.length).toBe(2);
    const state = await mockState(request);
    expect(state.tables.leads?.[0]?.source).toEqual({
      source: 'linkedin',
      campaign: 'spring-launch',
    });

    const emailText = (kind: string) => {
      const row = state.tables.email_outbox?.find((entry) => entry.kind === kind);
      return (row?.message as { text: string } | undefined)?.text ?? '';
    };
    expect(emailText('leadNotification')).toContain('Campaign name: spring-launch');
    expect(emailText('leadNotification')).not.toContain('Campaign medium');
    expect(emailText('leadAcknowledgement')).not.toContain('spring-launch');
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

    // The team is told about the outage (Sprint 43).
    await expect
      .poll(async () => (await mockState(request)).deliveries.map((delivery) => delivery.subject))
      .toContain('[AjiX website] The security check on the forms is not available');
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

  test('the maintenance run deletes enquiries after 12 months', async ({ request }) => {
    const headers = { apikey: 'sb_secret_integration_test' };
    const monthsAgo = (months: number) => {
      const date = new Date();
      date.setUTCMonth(date.getUTCMonth() - months);
      return date.toISOString();
    };
    for (const [id, months] of [
      ['oldlead', 13],
      ['recentlead', 11],
    ] as const) {
      await request.post(`${MOCK}/rest/v1/leads`, {
        headers,
        data: { id, created_at: monthsAgo(months) },
      });
      await request.post(`${MOCK}/rest/v1/email_outbox`, {
        headers,
        data: { id: `${id}.leadNotification`, record_id: id, status: 'sent', attempts: 1 },
      });
    }

    const run = await request.post('/api/internal/outbox', {
      headers: { 'x-outbox-secret': 'integration-test-only' },
    });
    expect(await run.json()).toMatchObject({ ok: true, retention: 'ok' });

    const state = await mockState(request);
    expect(state.tables.leads?.map((row) => row.id)).toEqual(['recentlead']);
    expect(state.tables.email_outbox?.map((row) => row.record_id)).toEqual(['recentlead']);
  });
});

test.describe('error alerts (Sprint 43)', () => {
  test.beforeEach(async ({ request }) => {
    await request.post(MOCK + '/__reset');
  });

  test('a failing page sends one alert without private details', async ({ request }) => {
    await request.get('/en/design-system/error-page?server=1');
    await request.get('/en/design-system/error-page?server=1');
    await expect
      .poll(async () => (await mockState(request)).deliveries.map((delivery) => delivery.subject))
      .toEqual(['[AjiX website] A page failed to load']);

    const [alert] = (await mockState(request)).deliveries;
    expect(alert?.to).toBe('team@example.com');
    expect(alert?.text).toContain('design-system/error-page');
    expect(alert?.text).not.toContain('person@example.com');
    expect(alert?.text).not.toContain('server=1');
  });

  test('a test alert needs the secret', async ({ request }) => {
    expect((await request.post('/api/internal/test-alert')).status()).toBe(401);
    const response = await request.post('/api/internal/test-alert', {
      headers: { 'x-outbox-secret': 'integration-test-only' },
    });
    expect(await response.json()).toEqual({ ok: true, result: 'sent' });
    expect((await mockState(request)).deliveries.map((delivery) => delivery.subject)).toEqual([
      '[AjiX website] Test alert',
    ]);
  });
});

test.describe('backup and restore (Sprint 43)', () => {
  const OLD_BACKUP = 'ajix-data-2020-01-01T00-00-00Z.backup';
  let folder = '';

  test.beforeEach(async ({ request }) => {
    await request.post(MOCK + '/__reset');
    folder = await mkdtemp(path.join(tmpdir(), 'ajix-backup-'));
  });

  test.afterEach(async () => {
    await rm(folder, { recursive: true, force: true });
  });

  test('enquiries and resumes are encrypted and restored exactly', async ({ request }) => {
    test.setTimeout(120_000);
    const env = {
      SUPABASE_URL: MOCK,
      SUPABASE_SECRET_KEY: 'sb_secret_integration_test',
      SUPABASE_RESUME_BUCKET: 'resumes',
      RESTORE_SUPABASE_URL: MOCK,
      RESTORE_SUPABASE_SECRET_KEY: 'sb_secret_integration_test',
      BACKUP_FOLDER: folder,
      BACKUP_PASSWORD: 'synthetic-test-password-only',
      BACKUP_FILE: '',
    };

    // Synthetic records through the real website.
    expect((await request.post('/api/contact', { multipart: lead() })).status()).toBe(200);
    const application = await request.post('/api/careers/applications', {
      multipart: {
        idempotencyKey: randomUUID(),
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
    expect(application.status()).toBe(200);
    await expect.poll(async () => (await mockState(request)).deliveries.length).toBe(4);
    const before = await mockState(request);

    // An enquiry past its deletion date must not enter the backup.
    const expired = new Date();
    expired.setUTCMonth(expired.getUTCMonth() - 13);
    await request.post(MOCK + '/rest/v1/leads', {
      headers: { apikey: env.SUPABASE_SECRET_KEY },
      data: { id: 'expiredlead', created_at: expired.toISOString() },
    });
    await writeFile(path.join(folder, OLD_BACKUP), 'old');
    await writeFile(path.join(folder, 'notes.txt'), 'not a backup');

    const backup = await runScript(['scripts/backupData.mjs'], env);
    expect(backup.output).toContain('Enquiries: 1');
    expect(backup.output).toContain('Job applications: 1');
    expect(backup.output).toContain('Resumes: 1');
    expect(backup.output).not.toContain('example.com');
    expect(backup.ok).toBe(true);

    // The old backup is deleted; other files stay.
    const names = await readdir(folder);
    expect(names).toHaveLength(2);
    expect(names).toContain('notes.txt');
    expect(names).not.toContain(OLD_BACKUP);
    const file = path.join(folder, names.find((name) => name.endsWith('.backup')) ?? '');
    const raw = await readFile(file, 'latin1');
    expect(raw).not.toContain('Integration Tester');
    expect(raw).not.toContain('%PDF');

    // Everything is lost.
    await request.post(MOCK + '/__reset');
    const restoreArgs = (mode: string) => ['scripts/restoreData.mjs', mode];

    const wrong = await runScript(restoreArgs('write'), {
      ...env,
      BACKUP_PASSWORD: 'another-password-that-is-wrong',
    });
    expect(wrong.ok).toBe(false);
    expect(wrong.output).toContain('Wrong BACKUP_PASSWORD');

    const compare = await runScript(restoreArgs('compare'), env);
    expect(compare.output).toContain('Would be restored: 2');
    expect((await mockState(request)).tables.leads).toEqual([]);

    const restored = await runScript(restoreArgs('write'), env);
    expect(restored.output).toContain('Restored and checked: 2');
    const after = await mockState(request);
    expect(after.tables.leads).toEqual(before.tables.leads);
    expect(after.tables.applications).toEqual(before.tables.applications);
    expect(after.objects).toEqual(before.objects);
    expect(after.deliveries).toEqual([]);

    const again = await runScript(restoreArgs('write'), env);
    expect(again.output).toContain('Restored and checked: 0');
    expect(again.output).toContain('Already there: 2');

    // One changed byte is detected.
    const damaged = await readFile(file);
    const last = damaged.length - 1;
    damaged.writeUInt8(damaged.readUInt8(last) ^ 1, last);
    await writeFile(file, damaged);
    const check = await runScript(restoreArgs('check'), env);
    expect(check.ok).toBe(false);
    expect(check.output).toContain('damaged');
  });
});
