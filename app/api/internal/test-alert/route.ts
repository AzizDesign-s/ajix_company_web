import { NextResponse } from 'next/server';
import { sendTestAlert } from '@/lib/server/monitoring/alerts';
import { NO_STORE, refuseMaintenance } from '@/lib/server/security/maintenance';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Sends one test alert to the team inbox (Sprint 43): npm run alerts:test.
export async function POST(request: Request) {
  const refusal = refuseMaintenance(request);
  if (refusal) return refusal;

  const result = await sendTestAlert();
  const ok = result.status === 'sent';
  return NextResponse.json(
    { ok, result: result.status === 'error' ? result.code : result.status },
    { status: ok ? 200 : 502, headers: NO_STORE },
  );
}
