import { createHmac } from 'node:crypto';
import { expect, test } from '@playwright/test';

const API = '/api/revalidate';
// Same test-only value as playwright.config.ts.
const SECRET = 'playwright-test-only-revalidate';
const BODY = JSON.stringify({ _id: 'service-custom-software', _type: 'service' });

function signedHeaders(body: string, secret: string): Record<string, string> {
  const timestamp = Date.now();
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('base64url');
  return {
    'Content-Type': 'application/json',
    'sanity-webhook-signature': `t=${timestamp},v1=${signature}`,
  };
}

test.describe('Sanity content refresh (Sprint 37)', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== 'desktop', 'API checks run once.');
  });

  test('accepts a correctly signed request', async ({ request }) => {
    const response = await request.post(API, { data: BODY, headers: signedHeaders(BODY, SECRET) });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  test('rejects missing, wrong and tampered signatures', async ({ request }) => {
    const unsigned = await request.post(API, { data: BODY });
    expect(unsigned.status()).toBe(401);

    const wrongSecret = await request.post(API, {
      data: BODY,
      headers: signedHeaders(BODY, 'wrong-secret'),
    });
    expect(wrongSecret.status()).toBe(401);

    const tampered = await request.post(API, {
      data: JSON.stringify({ _id: 'changed', _type: 'service' }),
      headers: signedHeaders(BODY, SECRET),
    });
    expect(tampered.status()).toBe(401);
  });
});
