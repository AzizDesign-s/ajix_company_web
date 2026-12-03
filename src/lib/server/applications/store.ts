import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { RETENTION_MONTHS } from '@/lib/careers/applicationRules';
import { getSupabaseConfig, type SupabaseConfig } from '@/lib/server/integrations';
import { reportProblem } from '@/lib/server/monitoring/alerts';
import {
  deleteRows,
  insertRow,
  removeObjects,
  selectRows,
  uploadObject,
} from '@/lib/server/supabase/rest';

export interface StoredApplication {
  id: string;
  reference: string;
  /** True for submissions to labelled sample vacancies. */
  test: boolean;
  jobSlug: string;
  jobTitle: string;
  locale: 'en' | 'ar';
  status: 'received';
  createdAt: string;
  deleteAfter: string;
  applicant: {
    fullName: string;
    email: string;
    phone?: string;
    profileUrl?: string;
    experience: string;
    location: string;
    noticePeriod: string;
    coverNote?: string;
  };
  consent: { given: true; version: string; at: string };
  resume: { objectKey: string; sizeBytes: number; contentType: 'application/pdf' };
}

export type SaveOutcome = 'created' | 'duplicate';

/** Storage boundary: local files or the private Supabase store. */
export interface ApplicationStore {
  save(record: StoredApplication, resume: Uint8Array): Promise<SaveOutcome>;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function applicationDeleteAfter(from: Date): Date {
  const date = new Date(from);
  date.setUTCMonth(date.getUTCMonth() + RETENTION_MONTHS);
  return date;
}

// ---------------------------------------------------------------------------
// Local adapter (Sprint 30): .data/applications/<id>/ (git-ignored)

const LOCAL_ROOT = path.join(process.cwd(), '.data', 'applications');

async function exists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

// Deletes local records past their retention date and abandoned temp folders.
async function purgeExpiredLocal(now: Date): Promise<void> {
  let entries: string[];
  try {
    entries = await readdir(LOCAL_ROOT);
  } catch {
    return;
  }

  await Promise.all(
    entries.map(async (name) => {
      const dir = path.join(LOCAL_ROOT, name);
      try {
        if (name.includes('.tmp-')) {
          const info = await stat(dir);
          if (now.getTime() - info.mtimeMs > DAY_MS)
            await rm(dir, { recursive: true, force: true });
          return;
        }
        const raw = await readFile(path.join(dir, 'application.json'), 'utf8');
        const { deleteAfter } = JSON.parse(raw) as Pick<StoredApplication, 'deleteAfter'>;
        if (new Date(deleteAfter).getTime() <= now.getTime()) {
          await rm(dir, { recursive: true, force: true });
        }
      } catch {
        // Unreadable entries are left for manual review.
      }
    }),
  );
}

export const localApplicationStore: ApplicationStore = {
  async save(record, resume) {
    await mkdir(LOCAL_ROOT, { recursive: true });
    await purgeExpiredLocal(new Date());

    const finalDir = path.join(LOCAL_ROOT, record.id);
    if (await exists(finalDir)) return 'duplicate';

    const tempDir = path.join(LOCAL_ROOT, `${record.id}.tmp-${randomBytes(6).toString('hex')}`);
    await mkdir(tempDir);
    try {
      await writeFile(path.join(tempDir, record.resume.objectKey), resume);
      await writeFile(path.join(tempDir, 'application.json'), JSON.stringify(record, null, 2));
      try {
        await rename(tempDir, finalDir);
      } catch (error) {
        if (await exists(path.join(finalDir, 'application.json'))) return 'duplicate';
        throw error;
      }
      return 'created';
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  },
};

// ---------------------------------------------------------------------------
// Supabase adapter (Sprint 34): row in public.applications, resume in the
// private bucket. Upload first, then insert; the object is removed again if
// the insert fails or the submission is a duplicate.

interface ExpiredRow {
  id: string;
  resume: { objectKey?: string } | null;
}

// Retention: deletes expired applications, their resumes and their emails.
async function purgeExpiredRemote(config: SupabaseConfig): Promise<void> {
  const now = encodeURIComponent(new Date().toISOString());
  const rows = await selectRows<ExpiredRow>(
    config,
    'applications',
    `select=id,resume&delete_after=lt.${now}&limit=100`,
  );
  if (rows.length === 0) return;

  const objectPaths = rows
    .map((row) => row.resume?.objectKey)
    .filter((key): key is string => typeof key === 'string');
  await removeObjects(config, objectPaths);
  const ids = rows.map((row) => row.id).join(',');
  await deleteRows(config, 'email_outbox', `record_id=in.(${ids})`);
  await deleteRows(config, 'applications', `id=in.(${ids})`);
}

function toRow(record: StoredApplication, objectPath: string): Record<string, unknown> {
  return {
    id: record.id,
    reference: record.reference,
    test: record.test,
    job_slug: record.jobSlug,
    job_title: record.jobTitle,
    locale: record.locale,
    status: record.status,
    applicant: record.applicant,
    consent: record.consent,
    resume: { ...record.resume, objectKey: objectPath },
    created_at: record.createdAt,
    delete_after: record.deleteAfter,
  };
}

function supabaseApplicationStore(config: SupabaseConfig): ApplicationStore {
  return {
    async save(record, resume) {
      try {
        await purgeExpiredRemote(config);
      } catch {
        reportProblem('retentionFailed');
      }

      const objectPath = `applications/${record.id}/${record.resume.objectKey}`;
      await uploadObject(config, objectPath, resume, 'application/pdf');

      let outcome: SaveOutcome;
      try {
        outcome = await insertRow(config, 'applications', toRow(record, objectPath));
      } catch (error) {
        await removeObjects(config, [objectPath]).catch(() => undefined);
        throw error;
      }
      if (outcome === 'duplicate') {
        await removeObjects(config, [objectPath]).catch(() => undefined);
      }
      return outcome;
    },
  };
}

/** Deletes applications past their retention date (also from /api/internal/outbox). */
export async function purgeExpiredApplications(): Promise<void> {
  const config = getSupabaseConfig();
  await (config ? purgeExpiredRemote(config) : purgeExpiredLocal(new Date()));
}

/** Supabase when configured, otherwise the local store. */
export function getApplicationStore(): ApplicationStore {
  const config = getSupabaseConfig();
  return config ? supabaseApplicationStore(config) : localApplicationStore;
}
