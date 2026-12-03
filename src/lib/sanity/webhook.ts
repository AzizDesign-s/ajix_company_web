import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const SANITY_SIGNATURE_HEADER = 'sanity-webhook-signature';

// Same format as @sanity/webhook: "t=<milliseconds>,v1=<base64url HMAC-SHA256>".
const SIGNATURE = /^t=(\d+)[, ]+v1=([^, ]+)$/;

/** Checks that a webhook body was signed by Sanity with our shared secret. */
export function isValidSanitySignature(
  body: string,
  header: string | null,
  secret: string,
): boolean {
  const [, timestamp, received] = header?.trim().match(SIGNATURE) ?? [];
  if (!timestamp || !received) return false;

  const expected = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('base64url');
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
