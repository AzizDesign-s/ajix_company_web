// Checks or restores a backup made by scripts/backupData.mjs (Sprint 43).
//
//   npm run backup:check           opens the newest backup and shows its totals
//   npm run backup:restore:check   shows what a restore would add; changes nothing
//   npm run backup:restore         adds the missing records and compares them
//
// A restore writes only to the project in RESTORE_SUPABASE_URL, never to
// SUPABASE_URL. It adds missing records only and never changes existing ones.
// Records past their deletion date are left out, and no emails are sent.
// To use an older file, set BACKUP_FILE to its full path.
import path from 'node:path';
import {
  BACKUP_DAYS,
  backupFolder,
  backupPassword,
  connect,
  inspectBackup,
  isExpired,
  listBackups,
  printCounts,
  readBackup,
  resumeBucket,
  run,
  setting,
} from './lib/backupTools.mjs';

const MODES = ['check', 'compare', 'write'];

async function chooseFile() {
  const chosen = process.env.BACKUP_FILE?.trim();
  if (chosen) return path.resolve(chosen);

  const backups = (await listBackups(backupFolder())).filter((backup) => !backup.partial);
  const newest = backups.at(-1);
  if (!newest) throw new Error('No backup found. Run: npm run backup:data');
  if (newest.ageInDays > 7) {
    console.warn(`Warning: the newest backup is ${Math.floor(newest.ageInDays)} days old.`);
  }
  if (backups.some((backup) => backup.ageInDays > BACKUP_DAYS)) {
    console.warn(`Warning: some backups are older than ${BACKUP_DAYS} days. Make a new one.`);
  }
  return newest.file;
}

await run(async () => {
  const mode = process.argv[2];
  if (!MODES.includes(mode)) throw new Error('Use one of the npm commands in docs/OPERATIONS.md.');

  const password = backupPassword();
  const file = await chooseFile();
  // The whole file is checked before anything is restored.
  const { createdAt, source, counts } = await inspectBackup(file, password);
  console.log(`Backup is readable and complete: ${file}`);
  console.log(`Made on ${createdAt} from ${source}`);
  printCounts(counts);
  if (mode === 'check') return;

  const target = connect(
    setting('RESTORE_SUPABASE_URL'),
    setting('RESTORE_SUPABASE_SECRET_KEY'),
    resumeBucket(),
  );
  const write = mode === 'write';
  const totals = { added: 0, existing: 0, expired: 0, withoutResume: 0 };
  console.log(`\nRestore into ${target.host}${write ? '' : ' (check only)'}`);

  async function restore(table, row, resume) {
    if (isExpired(table, row)) {
      totals.expired += 1;
      return;
    }
    if (await target.hasRow(table, row.id)) {
      totals.existing += 1;
      return;
    }
    if (table === 'applications' && !resume) totals.withoutResume += 1;
    totals.added += 1;
    if (!write) return;

    if (resume) {
      await target.upload(row.resume.objectKey, resume);
      const saved = await target.download(row.resume.objectKey);
      if (!saved?.equals(resume)) throw new Error('A restored resume differs from the backup.');
    }
    await target.insert(table, row);
    if (!(await target.hasRow(table, row.id))) throw new Error('A restored record is missing.');
  }

  for await (const { meta, data } of readBackup(file, password)) {
    if (meta.type === 'enquiries') {
      for (const row of meta.rows) await restore('leads', row);
    }
    if (meta.type === 'application') {
      await restore('applications', meta.row, meta.hasResume ? data : undefined);
    }
  }

  console.log(`${write ? 'Restored and checked' : 'Would be restored'}: ${totals.added}`);
  console.log(`Already there: ${totals.existing}`);
  console.log(`Past their deletion date, left out: ${totals.expired}`);
  if (totals.withoutResume > 0) console.warn(`Without a resume file: ${totals.withoutResume}`);
});
