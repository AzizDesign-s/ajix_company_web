// Rules for online versions of the site (Sprint 44). Used by next.config.ts, so
// imports here must be relative. Server code only: browsers do not know VERCEL.

type Environment = Readonly<Record<string, string | undefined>>;

const LIVE_URL = 'https://ajixtech.com';

/**
 * Samples, placeholders and preview pages exist only on a local computer and in
 * the automated tests. Every hosted or https version hides them.
 */
export function samplesAllowed(env: Environment): boolean {
  return !env.VERCEL && !(env.NEXT_PUBLIC_SITE_URL ?? '').trim().startsWith('https://');
}

// Written out, because Next.js fills in public values at build time.
export const samplesEnabled = samplesAllowed({
  VERCEL: process.env.VERCEL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

const REQUIRED = [
  'NEXT_PUBLIC_SITE_URL',
  'NEXT_PUBLIC_SANITY_PROJECT_ID',
  'SANITY_REVALIDATE_SECRET',
  'SUPABASE_URL',
  'SUPABASE_SECRET_KEY',
  'RESEND_API_KEY',
  'CONTACT_FROM_EMAIL',
  'CONTACT_TO_EMAIL',
  'OUTBOX_RETRY_SECRET',
  'CRON_SECRET',
  'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
  'TURNSTILE_SECRET_KEY',
];

// Only for your own computer.
const LOCAL_ONLY = [
  'SANITY_IMPORT_TOKEN',
  'BACKUP_FOLDER',
  'BACKUP_PASSWORD',
  'RESTORE_SUPABASE_URL',
  'RESTORE_SUPABASE_SECRET_KEY',
];

const UNSAFE_VALUES: readonly [name: string, value: string][] = [
  ['SHOW_ARABIC_DRAFTS', 'true'],
  ['CONTENT_SOURCE', 'local'],
  ['DATA_STORE_DRIVER', 'local'],
  ['EMAIL_DRIVER', 'disabled'],
  ['RATE_LIMIT_DRIVER', 'memory'],
  ['BOT_CHECK_DRIVER', 'disabled'],
  ['ALERT_EMAILS', 'disabled'],
];

// Cloudflare's public test keys accept or refuse everybody.
const TURNSTILE_TEST_KEY = /^[123]x0{5}/;

/** Problems that must stop an online build. Never contains secret values. */
export function deploymentProblems(env: Environment): string[] {
  const value = (name: string) => env[name]?.trim() ?? '';
  const problems: string[] = [];

  for (const name of REQUIRED) {
    if (!value(name)) problems.push(`${name} is missing.`);
  }
  for (const name of LOCAL_ONLY) {
    if (value(name)) problems.push(`${name} must not be set online. Delete it.`);
  }
  for (const [name, unsafe] of UNSAFE_VALUES) {
    if (value(name) === unsafe) problems.push(`${name} must not be "${unsafe}" online.`);
  }

  const siteUrl = value('NEXT_PUBLIC_SITE_URL');
  if (siteUrl && !siteUrl.startsWith('https://')) {
    problems.push('NEXT_PUBLIC_SITE_URL must start with https://.');
  }
  if (value('CRON_SECRET') && value('CRON_SECRET').length < 16) {
    problems.push('CRON_SECRET needs at least 16 characters.');
  }

  // Stricter rules once search engines are allowed (launch).
  if (value('SITE_INDEXING') === 'true') {
    if (siteUrl.replace(/\/+$/, '') !== LIVE_URL) {
      problems.push(`SITE_INDEXING may be true only when NEXT_PUBLIC_SITE_URL is ${LIVE_URL}.`);
    }
    if (value('CONTACT_FROM_EMAIL').includes('resend.dev')) {
      problems.push('CONTACT_FROM_EMAIL still uses the Resend test sender.');
    }
    for (const name of ['NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'TURNSTILE_SECRET_KEY']) {
      if (TURNSTILE_TEST_KEY.test(value(name))) problems.push(`${name} is still a test key.`);
    }
  }
  return problems;
}
