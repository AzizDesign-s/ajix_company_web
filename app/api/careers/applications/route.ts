import { NextResponse } from 'next/server';
import { submitApplication } from '@/lib/server/applications/submit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Job application endpoint (Sprint 30): multipart form with a PDF resume.
export async function POST(request: Request) {
  const result = await submitApplication(request);
  return NextResponse.json(result.body, {
    status: result.status,
    headers: { 'Cache-Control': 'no-store' },
  });
}
