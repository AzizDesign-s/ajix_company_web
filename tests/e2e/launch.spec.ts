import { expect, test } from '@playwright/test';
import { deploymentProblems, samplesAllowed } from '../../src/config/deployment';
import { isSampleId } from '../../src/content/samples';
import { RESUME_MAX_BYTES } from '../../src/lib/careers/applicationRules';

// Sprint 44: rules for online versions and the daily maintenance call.
const CRON_SECRET = 'playwright-test-only-cron-secret';

// Invented values only.
const HIDDEN_TEST = {
  NEXT_PUBLIC_SITE_URL: 'https://example.vercel.app',
  NEXT_PUBLIC_SANITY_PROJECT_ID: 'example1',
  SANITY_REVALIDATE_SECRET: 'example',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SECRET_KEY: 'example',
  RESEND_API_KEY: 'example',
  CONTACT_FROM_EMAIL: 'AjiX Technologies <onboarding@resend.dev>',
  CONTACT_TO_EMAIL: 'team@example.com',
  OUTBOX_RETRY_SECRET: 'example',
  CRON_SECRET: 'example-with-enough-characters',
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
  TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
};

const LIVE = {
  ...HIDDEN_TEST,
  NEXT_PUBLIC_SITE_URL: 'https://ajixtech.com',
  SITE_INDEXING: 'true',
  CONTACT_FROM_EMAIL: 'AjiX Technologies <hello@ajixtech.com>',
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: '0x4example',
  TURNSTILE_SECRET_KEY: '0x4example',
};

test.describe('launch rules (Sprint 44)', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== 'desktop', 'Server rules are the same on mobile.');
  });

  test('samples exist only on a local computer', () => {
    expect(samplesAllowed({ NEXT_PUBLIC_SITE_URL: 'http://localhost:3000' })).toBe(true);
    expect(samplesAllowed({})).toBe(true);
    expect(samplesAllowed({ NEXT_PUBLIC_SITE_URL: 'https://ajixtech.com' })).toBe(false);
    // A forgotten site address must not bring the samples back.
    expect(samplesAllowed({ VERCEL: '1' })).toBe(false);
  });

  test('samples and placeholder files are recognised, real content is not', () => {
    for (const id of [
      'job-sample-ui-ux-designer',
      'insight-sample-company-news',
      'campaign-sample',
      'campaign-sample-ended',
    ]) {
      expect(isSampleId(id), id).toBe(true);
    }
    expect(isSampleId('service-digital-marketing')).toBe(false);
  });

  test('complete settings are accepted', () => {
    expect(deploymentProblems(HIDDEN_TEST)).toEqual([]);
    expect(deploymentProblems(LIVE)).toEqual([]);
  });

  test('missing and unsafe settings stop the build without showing secrets', () => {
    expect(deploymentProblems({ ...HIDDEN_TEST, SUPABASE_SECRET_KEY: ' ' })).toEqual([
      'SUPABASE_SECRET_KEY is missing.',
    ]);
    const problems = deploymentProblems({
      ...HIDDEN_TEST,
      SHOW_ARABIC_DRAFTS: 'true',
      BACKUP_PASSWORD: 'private-value',
      CRON_SECRET: 'short',
    });
    expect(problems).toHaveLength(3);
    expect(problems.join(' ')).not.toContain('private-value');
  });

  test('search engines are allowed only with the real domain, sender and keys', () => {
    expect(deploymentProblems({ ...HIDDEN_TEST, SITE_INDEXING: 'true' })).toHaveLength(4);
  });

  test('a resume fits into the upload limit of the hosting company', () => {
    expect(RESUME_MAX_BYTES + 64 * 1024).toBeLessThan(4.5 * 1000 * 1000);
  });

  test('the daily maintenance call needs its secret', async ({ request }) => {
    const call = (headers?: Record<string, string>) =>
      request.get('/api/internal/outbox', { headers });
    expect((await call()).status()).toBe(401);
    expect((await call({ Authorization: 'Bearer wrong' })).status()).toBe(401);
    expect((await call({ Authorization: 'Bearer ' })).status()).toBe(401);

    const ok = await call({ Authorization: `Bearer ${CRON_SECRET}` });
    expect(ok.status()).toBe(200);
    expect(await ok.json()).toMatchObject({ ok: true, retention: 'ok' });
  });
});
