import 'server-only';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { sendEmail, type EmailMessage } from '@/lib/server/email/resend';
import { getSupabaseConfig, type SupabaseConfig } from '@/lib/server/integrations';
import { reportProblem } from '@/lib/server/monitoring/alerts';
import { deleteRows, insertRow, selectRows, updateRows } from '@/lib/server/supabase/rest';

export type EmailKind =
  | 'leadNotification'
  | 'leadAcknowledgement'
  | 'applicationNotification'
  | 'applicationAcknowledgement';
export type RecordType = 'lead' | 'application';
export type OutboxStatus = 'pending' | 'sent' | 'failed';

export interface OutboxEntry {
  /** Deterministic: "<recordId>.<kind>" (also the Resend idempotency key). */
  id: string;
  kind: EmailKind;
  recordType: RecordType;
  recordId: string;
  status: OutboxStatus;
  attempts: number;
  lastError?: string;
  providerId?: string;
  message: EmailMessage;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
}

export interface QueuedEmail {
  kind: EmailKind;
  message: EmailMessage;
}

export interface DeliveryReport {
  processed: number;
  sent: number;
  failed: number;
  pending: number;
}

type OutboxPatch = Partial<
  Pick<OutboxEntry, 'status' | 'attempts' | 'lastError' | 'providerId' | 'sentAt' | 'updatedAt'>
>;

interface OutboxStore {
  enqueue(entries: OutboxEntry[]): Promise<void>;
  listPending(limit: number, recordId?: string): Promise<OutboxEntry[]>;
  update(id: string, patch: OutboxPatch): Promise<void>;
}

export const MAX_ATTEMPTS = 5;

// ---------------------------------------------------------------------------
// Local adapter: .data/outbox/<id>.json (git-ignored)

const LOCAL_ROOT = path.join(process.cwd(), '.data', 'outbox');
const localFile = (id: string) => path.join(LOCAL_ROOT, `${id}.json`);

const localOutbox: OutboxStore = {
  async enqueue(entries) {
    await mkdir(LOCAL_ROOT, { recursive: true });
    for (const entry of entries) {
      try {
        await writeFile(localFile(entry.id), JSON.stringify(entry, null, 2), { flag: 'wx' });
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      }
    }
  },

  async listPending(limit, recordId) {
    let names: string[];
    try {
      names = await readdir(LOCAL_ROOT);
    } catch {
      return [];
    }
    const pending: OutboxEntry[] = [];
    for (const name of names) {
      if (!name.endsWith('.json')) continue;
      if (recordId && !name.startsWith(`${recordId}.`)) continue;
      try {
        const entry = JSON.parse(
          await readFile(path.join(LOCAL_ROOT, name), 'utf8'),
        ) as OutboxEntry;
        if (entry.status === 'pending' && entry.attempts < MAX_ATTEMPTS) pending.push(entry);
      } catch {
        // Unreadable entries are left for manual review.
      }
    }
    return pending.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(0, limit);
  },

  async update(id, patch) {
    const file = localFile(id);
    const entry = JSON.parse(await readFile(file, 'utf8')) as OutboxEntry;
    await writeFile(file, JSON.stringify({ ...entry, ...patch }, null, 2));
  },
};

// ---------------------------------------------------------------------------
// Supabase adapter: public.email_outbox (private, RLS deny-all)

interface OutboxRow {
  id: string;
  kind: EmailKind;
  record_type: RecordType;
  record_id: string;
  status: OutboxStatus;
  attempts: number;
  last_error: string | null;
  provider_id: string | null;
  message: EmailMessage;
  created_at: string;
  updated_at: string;
  sent_at: string | null;
}

function toRow(entry: OutboxEntry): Record<string, unknown> {
  return {
    id: entry.id,
    kind: entry.kind,
    record_type: entry.recordType,
    record_id: entry.recordId,
    status: entry.status,
    attempts: entry.attempts,
    message: entry.message,
    created_at: entry.createdAt,
    updated_at: entry.updatedAt,
  };
}

function fromRow(row: OutboxRow): OutboxEntry {
  return {
    id: row.id,
    kind: row.kind,
    recordType: row.record_type,
    recordId: row.record_id,
    status: row.status,
    attempts: row.attempts,
    lastError: row.last_error ?? undefined,
    providerId: row.provider_id ?? undefined,
    message: row.message,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    sentAt: row.sent_at ?? undefined,
  };
}

function supabaseOutbox(config: SupabaseConfig): OutboxStore {
  return {
    async enqueue(entries) {
      for (const entry of entries) {
        await insertRow(config, 'email_outbox', toRow(entry), { ignoreDuplicates: true });
      }
    },

    async listPending(limit, recordId) {
      const forRecord = recordId ? `&record_id=eq.${encodeURIComponent(recordId)}` : '';
      const rows = await selectRows<OutboxRow>(
        config,
        'email_outbox',
        `select=*&status=eq.pending&attempts=lt.${MAX_ATTEMPTS}&order=created_at.asc&limit=${limit}${forRecord}`,
      );
      return rows.map(fromRow);
    },

    async update(id, patch) {
      const row: Record<string, unknown> = {};
      if (patch.status !== undefined) row.status = patch.status;
      if (patch.attempts !== undefined) row.attempts = patch.attempts;
      if ('lastError' in patch) row.last_error = patch.lastError ?? null;
      if (patch.providerId !== undefined) row.provider_id = patch.providerId;
      if (patch.sentAt !== undefined) row.sent_at = patch.sentAt;
      if (patch.updatedAt !== undefined) row.updated_at = patch.updatedAt;
      await updateRows(config, 'email_outbox', `id=eq.${encodeURIComponent(id)}`, row);
    },
  };
}

function getOutboxStore(): OutboxStore {
  const config = getSupabaseConfig();
  return config ? supabaseOutbox(config) : localOutbox;
}

// ---------------------------------------------------------------------------

/** Queues emails for a stored record. Repeats are ignored (fixed ids). */
export async function queueEmails(
  recordType: RecordType,
  recordId: string,
  emails: readonly QueuedEmail[],
): Promise<void> {
  const now = new Date().toISOString();
  await getOutboxStore().enqueue(
    emails.map((email) => ({
      id: `${recordId}.${email.kind}`,
      kind: email.kind,
      recordType,
      recordId,
      status: 'pending',
      attempts: 0,
      message: email.message,
      createdAt: now,
      updatedAt: now,
    })),
  );
}

/** Deletes all queued and sent emails of the given records (retention). */
export async function deleteEmails(recordIds: readonly string[]): Promise<void> {
  if (recordIds.length === 0) return;
  const config = getSupabaseConfig();
  if (config) {
    await deleteRows(config, 'email_outbox', `record_id=in.(${recordIds.join(',')})`);
    return;
  }
  let names: string[];
  try {
    names = await readdir(LOCAL_ROOT);
  } catch {
    return;
  }
  const expired = names.filter((name) => recordIds.some((id) => name.startsWith(`${id}.`)));
  await Promise.all(expired.map((name) => rm(path.join(LOCAL_ROOT, name), { force: true })));
}

/** Sends pending emails (optionally for one record). Never throws per email. */
export async function deliverPending(
  options: { recordId?: string; limit?: number } = {},
): Promise<DeliveryReport> {
  const store = getOutboxStore();
  const entries = await store.listPending(options.limit ?? 20, options.recordId);
  const report: DeliveryReport = { processed: entries.length, sent: 0, failed: 0, pending: 0 };

  for (const entry of entries) {
    const result = await sendEmail(entry.id, entry.message);
    const now = new Date().toISOString();

    if (result.status === 'sent') {
      await store.update(entry.id, {
        status: 'sent',
        attempts: entry.attempts + 1,
        providerId: result.providerId,
        sentAt: now,
        updatedAt: now,
        lastError: undefined,
      });
      report.sent += 1;
      continue;
    }

    if (result.status === 'disabled') {
      await store.update(entry.id, { lastError: 'email_disabled', updatedAt: now });
      report.pending += 1;
      continue;
    }

    const attempts = entry.attempts + 1;
    const status: OutboxStatus = attempts >= MAX_ATTEMPTS ? 'failed' : 'pending';
    await store.update(entry.id, { status, attempts, lastError: result.code, updatedAt: now });
    if (status === 'failed') report.failed += 1;
    else report.pending += 1;
  }

  if (report.failed > 0) reportProblem('emailNotDelivered');
  return report;
}
