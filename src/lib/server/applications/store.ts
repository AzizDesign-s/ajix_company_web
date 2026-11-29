import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { RETENTION_MONTHS } from '@/lib/careers/applicationRules';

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

/** Storage boundary: a hosted private provider replaces the local adapter later. */
export interface ApplicationStore {
  save(record: StoredApplication, resume: Uint8Array): Promise<SaveOutcome>;
}

// Private, git-ignored and outside public/, so nothing here is ever served.
const ROOT = path.join(process.cwd(), '.data', 'applications');
const DAY_MS = 24 * 60 * 60 * 1000;

export function applicationDeleteAfter(from: Date): Date {
  const date = new Date(from);
  date.setUTCMonth(date.getUTCMonth() + RETENTION_MONTHS);
  return date;
}

async function exists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

// Deletes records past their retention date and abandoned temporary folders.
async function purgeExpired(now: Date): Promise<void> {
  let entries: string[];
  try {
    entries = await readdir(ROOT);
  } catch {
    return;
  }

  await Promise.all(
    entries.map(async (name) => {
      const dir = path.join(ROOT, name);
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

// Local adapter (Sprint 30): one folder per application, written to a
// temporary folder first and renamed into place, so a record exists only
// when it is complete. An existing folder means a duplicate submission.
export const localApplicationStore: ApplicationStore = {
  async save(record, resume) {
    await mkdir(ROOT, { recursive: true });
    await purgeExpired(new Date());

    const finalDir = path.join(ROOT, record.id);
    if (await exists(finalDir)) return 'duplicate';

    const tempDir = path.join(ROOT, `${record.id}.tmp-${randomBytes(6).toString('hex')}`);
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
