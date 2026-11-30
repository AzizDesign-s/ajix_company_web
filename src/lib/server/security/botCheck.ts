import 'server-only';
import { readServerEnv } from '@/lib/server/serverEnv';

// Cloudflare Turnstile server verification (Sprint 36).
const DEFAULT_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TIMEOUT_MS = 8_000;
const MAX_TOKEN_LENGTH = 2048;

export type BotCheckAction = 'contact' | 'application';

function secretKey(): string | undefined {
  if ((readServerEnv('BOT_CHECK_DRIVER') ?? 'auto') === 'disabled') return undefined;
  return readServerEnv('TURNSTILE_SECRET_KEY');
}

/**
 * Returns false only when Cloudflare clearly rejects the token (or it is
 * missing/oversized while verification is on). When Cloudflare cannot be
 * reached, the submission is allowed (rate limits and the honeypot still
 * apply) so real enquiries are not lost during an outage.
 */
export async function verifyBotCheck(
  token: string,
  remoteIp: string | undefined,
  action: BotCheckAction,
): Promise<boolean> {
  const secret = secretKey();
  if (!secret) return true;
  if (!token || token.length > MAX_TOKEN_LENGTH) return false;

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp && remoteIp !== 'local') body.set('remoteip', remoteIp);

  let response: Response;
  try {
    response = await fetch(readServerEnv('TURNSTILE_VERIFY_URL') ?? DEFAULT_VERIFY_URL, {
      method: 'POST',
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    console.error('[bot-check] verification unavailable; allowing submission');
    return true;
  }
  if (!response.ok) {
    console.error('[bot-check] verification unavailable; allowing submission');
    return true;
  }

  try {
    const result = (await response.json()) as { success?: unknown; action?: unknown };
    const actionMatches = !result.action || result.action === action;
    return result.success === true && actionMatches;
  } catch {
    return false;
  }
}
