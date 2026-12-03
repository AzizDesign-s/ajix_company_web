import 'server-only';
import { createHmac } from 'node:crypto';
import { getSupabaseConfig, type SupabaseConfig } from '@/lib/server/integrations';
import { reportProblem } from '@/lib/server/monitoring/alerts';
import { readServerEnv } from '@/lib/server/serverEnv';
import { callRpc } from '@/lib/server/supabase/rest';

// Rate limits for form submissions (Sprints 30, 36): 10 per 10 minutes per
// form type and visitor. Shared across servers through the Supabase
// hit_rate_limit() function when configured; otherwise (or when Supabase is
// unreachable) an in-memory window. Visitor addresses are stored only as
// keyed hashes.

export type RateLimitScope = 'lead' | 'application';

const WINDOW_SECONDS = 600;
const MAX_REQUESTS = 10;
const hits = new Map<string, number[]>();

function memoryLimited(key: string, now: number = Date.now()): boolean {
  const windowMs = WINDOW_SECONDS * 1000;
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);

  if (hits.size > 5000) {
    for (const [entryKey, times] of hits) {
      if (times.every((time) => now - time >= windowMs)) hits.delete(entryKey);
    }
  }
  return false;
}

function sharedConfig(): SupabaseConfig | null {
  if ((readServerEnv('RATE_LIMIT_DRIVER') ?? 'auto') === 'memory') return null;
  try {
    return getSupabaseConfig();
  } catch {
    return null;
  }
}

function limiterKey(scope: RateLimitScope, client: string, secret: string): string {
  const digest = createHmac('sha256', secret).update(client).digest('hex').slice(0, 32);
  return `${scope}:${digest}`;
}

/** Counts one submission and returns true when the visitor is over the limit. */
export async function isRateLimited(scope: RateLimitScope, client: string): Promise<boolean> {
  const config = sharedConfig();
  const key = limiterKey(scope, client, config?.key ?? 'ajix-memory-rate-limit');

  if (config) {
    try {
      return await callRpc<boolean>(config, 'hit_rate_limit', {
        p_key: key,
        p_window_seconds: WINDOW_SECONDS,
        p_max: MAX_REQUESTS,
      });
    } catch {
      reportProblem('rateLimitUnavailable');
    }
  }
  return memoryLimited(key);
}
