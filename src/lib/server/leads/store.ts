import 'server-only';
import { randomBytes } from 'node:crypto';
import { link, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { LeadIntent } from '@/lib/contact/leadRules';
import { getSupabaseConfig, type SupabaseConfig } from '@/lib/server/integrations';
import { insertRow } from '@/lib/server/supabase/rest';

export interface StoredLead {
  id: string;
  reference: string;
  intent: LeadIntent;
  locale: 'en' | 'ar';
  status: 'new';
  createdAt: string;
  contact: { fullName: string; email: string; phone?: string; company?: string };
  details: {
    service?: string;
    budget?: string;
    timeline?: string;
    product?: string;
    teamSize?: string;
    partnershipType?: string;
    website?: string;
  };
  message: string;
  consent: { given: true; version: string; at: string };
}

export type LeadSaveOutcome = 'created' | 'duplicate';

/** Storage boundary: local files or the private Supabase store. */
export interface LeadStore {
  save(record: StoredLead): Promise<LeadSaveOutcome>;
}

// ---------------------------------------------------------------------------
// Local adapter (Sprint 33): .data/leads/<id>.json (git-ignored). Written to
// a temporary file and hard-linked into place, so a record appears only when
// complete and a retry can never overwrite it.

const LOCAL_ROOT = path.join(process.cwd(), '.data', 'leads');

export const localLeadStore: LeadStore = {
  async save(record) {
    await mkdir(LOCAL_ROOT, { recursive: true });
    const finalPath = path.join(LOCAL_ROOT, `${record.id}.json`);
    const tempPath = path.join(
      LOCAL_ROOT,
      `${record.id}.json.tmp-${randomBytes(6).toString('hex')}`,
    );
    await writeFile(tempPath, JSON.stringify(record, null, 2), { flag: 'wx' });
    try {
      await link(tempPath, finalPath);
      return 'created';
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') return 'duplicate';
      throw error;
    } finally {
      await rm(tempPath, { force: true });
    }
  },
};

// ---------------------------------------------------------------------------
// Supabase adapter (Sprint 34): one row in public.leads; the primary key
// (derived from the idempotency key) makes retries duplicates.

function supabaseLeadStore(config: SupabaseConfig): LeadStore {
  return {
    async save(record) {
      return insertRow(config, 'leads', {
        id: record.id,
        reference: record.reference,
        intent: record.intent,
        locale: record.locale,
        status: record.status,
        contact: record.contact,
        details: record.details,
        message: record.message,
        consent: record.consent,
        created_at: record.createdAt,
      });
    },
  };
}

/** Supabase when configured, otherwise the local store. */
export function getLeadStore(): LeadStore {
  const config = getSupabaseConfig();
  return config ? supabaseLeadStore(config) : localLeadStore;
}
