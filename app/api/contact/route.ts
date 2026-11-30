import { NextResponse } from 'next/server';
import { submitLead } from '@/lib/server/leads/submit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Contact enquiry endpoint (Sprint 33).
export async function POST(request: Request) {
  const result = await submitLead(request);
  return NextResponse.json(result.body, {
    status: result.status,
    headers: { 'Cache-Control': 'no-store' },
  });
}
