import 'server-only';
import { siteConfig } from '@/config/site';
import { readServerEnv } from '@/lib/server/serverEnv';

// Provider configuration (Sprint 34). Values come only from server-side
// environment variables; nothing here may be imported by client code.

export interface SupabaseConfig {
  url: string;
  key: string;
  resumeBucket: string;
}

export interface EmailConfig {
  apiKey: string;
  from: string;
}

/**
 * Supabase settings, or null to use the local .data/ store.
 * DATA_STORE_DRIVER: auto (default) | local | supabase.
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  const driver = readServerEnv('DATA_STORE_DRIVER') ?? 'auto';
  if (driver === 'local') return null;

  const url = readServerEnv('SUPABASE_URL');
  const key = readServerEnv('SUPABASE_SECRET_KEY');
  if (!url || !key) {
    if (driver === 'supabase') {
      throw new Error('DATA_STORE_DRIVER=supabase requires SUPABASE_URL and SUPABASE_SECRET_KEY.');
    }
    return null;
  }

  return {
    url: url.replace(/\/+$/, ''),
    key,
    resumeBucket: readServerEnv('SUPABASE_RESUME_BUCKET') ?? 'resumes',
  };
}

/**
 * Resend settings, or null when sending is disabled.
 * EMAIL_DRIVER: auto (default) | disabled | resend.
 */
export function getEmailConfig(): EmailConfig | null {
  const driver = readServerEnv('EMAIL_DRIVER') ?? 'auto';
  if (driver === 'disabled') return null;

  const apiKey = readServerEnv('RESEND_API_KEY');
  if (!apiKey) {
    if (driver === 'resend') throw new Error('EMAIL_DRIVER=resend requires RESEND_API_KEY.');
    return null;
  }

  return {
    apiKey,
    from: readServerEnv('CONTACT_FROM_EMAIL') ?? 'AjiX Technologies <onboarding@resend.dev>',
  };
}

/** Team inbox for enquiry and application notifications. */
export function getTeamRecipient(): string {
  return readServerEnv('CONTACT_TO_EMAIL') ?? siteConfig.contactEmail;
}
