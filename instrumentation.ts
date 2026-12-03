import type { Instrumentation } from 'next';

// Next.js calls this for every unexpected server error (Sprint 43). Only the
// route name is passed on, never the address, headers or error message.
export const onRequestError: Instrumentation.onRequestError = async (_error, _request, context) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { reportRequestError } = await import('@/lib/server/monitoring/alerts');
  await reportRequestError(context.routePath);
};
