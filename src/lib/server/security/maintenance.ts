import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { readServerEnv } from '@/lib/server/serverEnv';

export const NO_STORE = { 'Cache-Control': 'no-store' };

// Constant-time comparison of equal-length digests.
function matches(provided: string, expected: string): boolean {
  const a = createHash('sha256').update(provided).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

/**
 * Protects the internal endpoints. Accepts OUTBOX_RETRY_SECRET in the
 * x-outbox-secret header, or CRON_SECRET as a bearer token (sent by Vercel's
 * daily job, Sprint 44). Returns the refusal, or null when access is allowed.
 * Without a configured secret the endpoints are disabled (404).
 */
export function refuseMaintenance(request: Request): NextResponse | null {
  const manualSecret = readServerEnv('OUTBOX_RETRY_SECRET');
  const cronSecret = readServerEnv('CRON_SECRET');
  if (!manualSecret && !cronSecret) {
    return NextResponse.json({ ok: false, error: 'disabled' }, { status: 404, headers: NO_STORE });
  }

  const allowed =
    (manualSecret && matches(request.headers.get('x-outbox-secret') ?? '', manualSecret)) ||
    (cronSecret && matches(request.headers.get('authorization') ?? '', `Bearer ${cronSecret}`));
  if (allowed) return null;

  return NextResponse.json(
    { ok: false, error: 'unauthorized' },
    { status: 401, headers: NO_STORE },
  );
}
