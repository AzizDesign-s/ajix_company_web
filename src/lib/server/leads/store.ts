import 'server-only';
import { randomBytes } from 'node:crypto';
import { link, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { LeadSource } from '@/lib/analytics/leadSource';
import { LEAD_RETENTION_MONTHS, type LeadIntent } from '@/lib/contact/leadRules';
import { getSupabaseConfig, type SupabaseConfig } from '@/lib/server/integrations';
import { reportProblem } from '@/lib/server/monitoring/alerts';
import { deleteEmails } from '@/lib/server/outbox/outbox';
import { deleteRows, insertRow, selectRows } from '@/lib/server/supabase/rest';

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
  /** Campaign tags, only with analytics consent (Sprint 41). */
  source?: LeadSource;
  consent: { given: true; version: string; at: string };
}

export type LeadSaveOutcome = 'created' | 'duplicate';

/** Storage boundary: local files or the private Supabase store. */
export interface LeadStore {
  save(record: StoredLead): Promise<LeadSaveOutcome>;
}

/** Enquiries created before this moment are past their retention period. */
function retentionCutoff(now: Date): Date {
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - LEAD_RETENTION_MONTHS);
  return cutoff;
}

// ---------------------------------------------------------------------------
// Local adapter (Sprint 33): .data/leads/<id>.json (git-ignored). Written to
// a temporary file and hard-linked into place, so a record appears only when
// complete and a retry can never overwrite it.

const LOCAL_ROOT = path.join(process.cwd(), '.data', 'leads');

async function purgeExpiredLocal(): Promise<void> {
  let names: string[];
  try {
    names = await readdir(LOCAL_ROOT);
  } catch {
    return;
  }
  const cutoff = retentionCutoff(new Date()).getTime();
  const expired: string[] = [];
  for (const name of names) {
    if (!name.endsWith('.json')) continue;
    try {
      const raw = await readFile(path.join(LOCAL_ROOT, name), 'utf8');
      const { id, createdAt } = JSON.parse(raw) as Pick<StoredLead, 'id' | 'createdAt'>;
      if (new Date(createdAt).getTime() < cutoff) expired.push(id);
    } catch {
      // Unreadable entries are left for manual review.
    }
  }
  await deleteEmails(expired);
  await Promise.all(expired.map((id) => rm(path.join(LOCAL_ROOT, `${id}.json`), { force: true })));
}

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

async function purgeExpiredRemote(config: SupabaseConfig): Promise<void> {
  const cutoff = encodeURIComponent(retentionCutoff(new Date()).toISOString());
  const rows = await selectRows<{ id: string }>(
    config,
    'leads',
    `select=id&created_at=lt.${cutoff}&limit=100`,
  );
  if (rows.length === 0) return;
  const ids = rows.map((row) => row.id);
  await deleteEmails(ids);
  await deleteRows(config, 'leads', `id=in.(${ids.join(',')})`);
}

function supabaseLeadStore(config: SupabaseConfig): LeadStore {
  return {
    async save(record) {
      const row = {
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
      };
      if (!record.source) return insertRow(config, 'leads', row);
      try {
        return await insertRow(config, 'leads', { ...row, source: record.source });
      } catch {
        // An enquiry must never be lost because of its campaign source.
        reportProblem('campaignSourceNotSaved');
        return insertRow(config, 'leads', row);
      }
    },
  };
}

// ---------------------------------------------------------------------------

/**
 * Deletes enquiries past their retention period, with their queued emails
 * (Sprint 40). Runs with every new enquiry and from /api/internal/outbox.
 */
export async function purgeExpiredLeads(): Promise<void> {
  const config = getSupabaseConfig();
  await (config ? purgeExpiredRemote(config) : purgeExpiredLocal());
}

/** Supabase when configured, otherwise the local store. */
export function getLeadStore(): LeadStore {
  const config = getSupabaseConfig();
  const store = config ? supabaseLeadStore(config) : localLeadStore;
  return {
    async save(record) {
      // A failed clean-up must never block a new enquiry.
      try {
        await purgeExpiredLeads();
      } catch {
        reportProblem('retentionFailed');
      }
      return store.save(record);
    },
  };
}
