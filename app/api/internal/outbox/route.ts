import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { deliverPending } from '@/lib/server/outbox/outbox';
import { readServerEnv } from '@/lib/server/serverEnv';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store' };

// Constant-time comparison of equal-length digests.
function matches(provided: string, expected: string): boolean {
  const a = createHash('sha256').update(provided).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

// Retries pending outbox emails (Sprint 34). Protected by a shared secret in
// the x-outbox-secret header; disabled (404) when no secret is configured.
// A scheduled job will call this once hosting is chosen.
export async function POST(request: Request) {
  const secret = readServerEnv('OUTBOX_RETRY_SECRET');
  if (!secret) {
    return NextResponse.json({ ok: false, error: 'disabled' }, { status: 404, headers: NO_STORE });
  }
  if (!matches(request.headers.get('x-outbox-secret') ?? '', secret)) {
    return NextResponse.json(
      { ok: false, error: 'unauthorized' },
      { status: 401, headers: NO_STORE },
    );
  }

  try {
    const report = await deliverPending({ limit: 50 });
    return NextResponse.json({ ok: true, ...report }, { headers: NO_STORE });
  } catch {
    console.error('[outbox] retry run failed');
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500, headers: NO_STORE });
  }
}
