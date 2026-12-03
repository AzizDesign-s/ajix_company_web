import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { SANITY_CONTENT_TAG } from '@/lib/sanity/config';
import { SANITY_SIGNATURE_HEADER, isValidSanitySignature } from '@/lib/sanity/webhook';
import { readBody } from '@/lib/server/security/requestGuards';
import { readServerEnv } from '@/lib/server/serverEnv';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store' };
const MAX_BODY_BYTES = 1024 * 1024;

// Sanity publish webhook (Sprint 37): clears the cached content, so the next
// visit to each page shows the new version. Disabled (404) without a secret.
export async function POST(request: Request) {
  const secret = readServerEnv('SANITY_REVALIDATE_SECRET');
  if (!secret) {
    return NextResponse.json({ ok: false, error: 'disabled' }, { status: 404, headers: NO_STORE });
  }

  // The signature covers the exact body text, so it is read before parsing.
  const bytes = await readBody(request, MAX_BODY_BYTES);
  if (!bytes) {
    return NextResponse.json({ ok: false, error: 'tooLarge' }, { status: 413, headers: NO_STORE });
  }
  const body = new TextDecoder().decode(bytes);
  const header = request.headers.get(SANITY_SIGNATURE_HEADER);
  if (!isValidSanitySignature(body, header, secret)) {
    return NextResponse.json(
      { ok: false, error: 'unauthorized' },
      { status: 401, headers: NO_STORE },
    );
  }

  // expire: 0 = do not serve the old content once more while refreshing.
  revalidateTag(SANITY_CONTENT_TAG, { expire: 0 });
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
