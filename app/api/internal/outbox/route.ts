import { NextResponse } from 'next/server';
import { purgeExpiredApplications } from '@/lib/server/applications/store';
import { purgeExpiredLeads } from '@/lib/server/leads/store';
import { reportProblem } from '@/lib/server/monitoring/alerts';
import { deliverPending } from '@/lib/server/outbox/outbox';
import { NO_STORE, refuseMaintenance } from '@/lib/server/security/maintenance';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Seconds. Sending up to 50 waiting emails takes longer than a normal request.
export const maxDuration = 60;

// Deletes enquiries and applications past their retention period. Expired
// data goes first, so its emails are never retried.
async function runRetention(): Promise<'ok' | 'failed'> {
  const results = await Promise.allSettled([purgeExpiredLeads(), purgeExpiredApplications()]);
  if (results.every((result) => result.status === 'fulfilled')) return 'ok';
  reportProblem('retentionFailed');
  return 'failed';
}

// Maintenance run (Sprints 34, 40, 44): deletes expired personal data and
// retries pending emails. Protected by a secret; disabled (404) without one.
async function runMaintenance(request: Request) {
  const refusal = refuseMaintenance(request);
  if (refusal) return refusal;

  const retention = await runRetention();
  try {
    const report = await deliverPending({ limit: 50 });
    return NextResponse.json({ ok: true, ...report, retention }, { headers: NO_STORE });
  } catch {
    reportProblem('outboxFailed');
    return NextResponse.json(
      { ok: false, error: 'server', retention },
      { status: 500, headers: NO_STORE },
    );
  }
}

// GET: Vercel's daily job (vercel.json). POST: started by hand.
export { runMaintenance as GET, runMaintenance as POST };
