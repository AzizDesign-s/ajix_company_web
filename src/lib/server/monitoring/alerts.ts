import 'server-only';
import { randomUUID } from 'node:crypto';
import { after } from 'next/server';
import { siteConfig } from '@/config/site';
import { TIME_ZONE } from '@/i18n/formats';
import { escapeHtml } from '@/lib/server/email/escape';
import { sendEmail, type EmailMessage, type SendResult } from '@/lib/server/email/resend';
import { getTeamRecipient } from '@/lib/server/integrations';
import { readServerEnv } from '@/lib/server/serverEnv';

// Error monitoring (Sprint 43): a fixed log line plus an email to the team, at
// most once per problem and hour. Alerts contain only the fixed texts below and
// the route name, never visitor data, addresses or error messages.

interface Problem {
  log: string;
  title: string;
  effect: string;
  action: string;
}

const PROBLEMS = {
  enquiryNotSaved: {
    log: '[contact] enquiry storage failed',
    title: 'An enquiry could not be saved',
    effect: 'The visitor saw an error message. The enquiry is not stored.',
    action: 'Open Supabase and check that the project is running, then send a test enquiry.',
  },
  applicationNotSaved: {
    log: '[careers] application storage failed',
    title: 'A job application could not be saved',
    effect: 'The applicant saw an error message. The application is not stored.',
    action: 'Open Supabase and check that the project and its storage are running.',
  },
  emailsNotQueued: {
    log: '[outbox] email queue failed',
    title: 'Emails for a new enquiry or application were not created',
    effect: 'The record is saved, but nobody received an email about it.',
    action: 'Read the newest rows in the leads and applications tables in Supabase.',
  },
  emailNotDelivered: {
    log: '[outbox] email failed after all attempts',
    title: 'An email could not be delivered after 5 attempts',
    effect: 'The team or a visitor did not receive an email. The record is saved.',
    action: 'Check the email log in Resend and the failed rows in the email_outbox table.',
  },
  outboxFailed: {
    log: '[outbox] delivery failed',
    title: 'Waiting emails could not be processed',
    effect: 'Emails stay waiting until the next maintenance run.',
    action: 'Check that Supabase is running, then start the maintenance run again.',
  },
  retentionFailed: {
    log: '[retention] purge failed',
    title: 'Old personal data could not be deleted',
    effect: 'Enquiries or applications may be kept longer than the privacy policy says.',
    action: 'Check that Supabase is running, then start the maintenance run again.',
  },
  campaignSourceNotSaved: {
    log: '[contact] campaign source not stored',
    title: 'The campaign source of an enquiry could not be saved',
    effect: 'The enquiry itself is usually saved, without its campaign source.',
    action: 'Check that the SQL file 20261203000000_lead_source.sql was run in Supabase.',
  },
  rateLimitUnavailable: {
    log: '[rate-limit] shared limiter unavailable; using memory',
    title: 'The shared limit against repeated form submissions is not working',
    effect: 'Forms still work, with a weaker limit.',
    action: 'Check that Supabase is running and that the rate limit SQL file was run.',
  },
  botCheckUnavailable: {
    log: '[bot-check] verification unavailable; allowing submission',
    title: 'The security check on the forms is not available',
    effect: 'Forms still work, but more spam may arrive.',
    action: 'Check the Cloudflare status page and the Turnstile keys.',
  },
  pageFailed: {
    log: '[page] request failed',
    title: 'A page failed to load',
    effect: 'A visitor saw the error page.',
    action: 'Open the page. If it fails, check the server log and the Sanity status.',
  },
} satisfies Record<string, Problem>;

const TEST_PROBLEM: Problem = {
  log: '',
  title: 'Test alert',
  effect: 'This is only a test. Nothing is wrong.',
  action: 'No action is needed. Error alerts reach this inbox.',
};

export type ProblemCode = keyof typeof PROBLEMS;

const HOUR_MS = 60 * 60 * 1000;
// Protects the daily email allowance if many things fail together.
const MAX_ALERTS_PER_HOUR = 10;

interface AlertState {
  hour: number;
  sent: Set<string>;
}

// Pages and instrumentation.ts are separate bundles, so the state is global.
const store = globalThis as typeof globalThis & { ajixAlertState?: AlertState };

function alertState(hour: number): AlertState {
  if (store.ajixAlertState?.hour !== hour) store.ajixAlertState = { hour, sent: new Set() };
  return store.ajixAlertState;
}

const alertsDisabled = () => readServerEnv('ALERT_EMAILS') === 'disabled';

// The text is the same for the whole hour, so Resend ignores repeats that
// other servers send with the same key.
function buildMessage(problem: Problem, hour: number, route?: string): EmailMessage {
  const started = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(hour * HOUR_MS));
  const lines = [
    `What visitors notice: ${problem.effect}`,
    `What to do: ${problem.action}`,
    ...(route ? [`Page: ${route}`] : []),
    `Website: ${siteConfig.url}`,
    `First reported in the hour from ${started} (UAE time). The same problem is reported at most once per hour.`,
  ];
  return {
    to: getTeamRecipient(),
    subject: `[AjiX website] ${problem.title}`,
    text: [problem.title, '', ...lines].join('\n'),
    html: `<!doctype html><html lang="en"><body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a"><h1 style="font-size:20px">${escapeHtml(problem.title)}</h1>${lines
      .map((line) => `<p style="line-height:1.6">${escapeHtml(line)}</p>`)
      .join('')}</body></html>`,
  };
}

async function send(key: string, problem: Problem, hour: number, route?: string) {
  try {
    return await sendEmail(key, buildMessage(problem, hour, route));
  } catch {
    const failed: SendResult = { status: 'error', code: 'configuration' };
    return failed;
  }
}

// Never throws: monitoring must not break the request it reports.
async function notify(key: string, problem: Problem, route?: string): Promise<void> {
  if (process.env.NODE_ENV !== 'production' || alertsDisabled()) return;
  const hour = Math.floor(Date.now() / HOUR_MS);
  const state = alertState(hour);
  if (state.sent.has(key) || state.sent.size >= MAX_ALERTS_PER_HOUR) return;
  state.sent.add(key);

  const result = await send(`alert.${key}.${hour}`, problem, hour, route);
  if (result.status !== 'error') return;
  console.error('[alerts] alert email failed');
  // The next failure may try again.
  state.sent.delete(key);
}

/** Logs a known problem and emails the team after the response. */
export function reportProblem(code: ProblemCode): void {
  const problem = PROBLEMS[code];
  console.error(problem.log);
  const delivery = notify(code, problem);
  try {
    after(delivery);
  } catch {
    // Not inside a request: the email is sent anyway.
  }
}

/** Unexpected server errors (instrumentation.ts). Next.js logs the details. */
export async function reportRequestError(route: string): Promise<void> {
  await notify(`page:${route}`, PROBLEMS.pageFailed, route);
}

/** Sends a test alert at once (npm run alerts:test). */
export async function sendTestAlert(): Promise<SendResult> {
  if (alertsDisabled()) return { status: 'disabled' };
  return send(`alert.test.${randomUUID()}`, TEST_PROBLEM, Math.floor(Date.now() / HOUR_MS));
}
