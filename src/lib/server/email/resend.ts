import 'server-only';
import { getEmailConfig } from '@/lib/server/integrations';
import { readServerEnv } from '@/lib/server/serverEnv';

export interface EmailMessage {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}

export type SendResult =
  | { status: 'sent'; providerId: string }
  | { status: 'disabled' }
  | { status: 'error'; code: string };

const DEFAULT_RESEND_URL = 'https://api.resend.com/emails';
const TIMEOUT_MS = 10_000;

/**
 * Sends one email through the Resend HTTPS API (no SDK). The idempotency key
 * (the outbox id) makes Resend ignore repeats of the same email. Errors are
 * reported as codes only, never with message content. RESEND_API_URL may
 * point to a local mock in integration tests.
 */
export async function sendEmail(
  idempotencyKey: string,
  message: EmailMessage,
): Promise<SendResult> {
  const config = getEmailConfig();
  if (!config) return { status: 'disabled' };

  try {
    const response = await fetch(readServerEnv('RESEND_API_URL') ?? DEFAULT_RESEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({
        from: config.from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return { status: 'error', code: `http_${response.status}` };
    const body = (await response.json()) as { id?: unknown };
    return { status: 'sent', providerId: typeof body.id === 'string' ? body.id : '' };
  } catch {
    return { status: 'error', code: 'network' };
  }
}
