// Saves enquiries, job applications and resumes from Supabase into one encrypted
// file outside the project, checks the file, then deletes backups older than 30
// days (Sprint 43). It changes nothing in Supabase and never prints personal data.
// Usage: npm run backup:data      Guide: docs/OPERATIONS.md
import { mkdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import {
  BACKUP_DAYS,
  backupFolder,
  backupName,
  backupPassword,
  connect,
  createBackup,
  inspectBackup,
  isExpired,
  listBackups,
  printCounts,
  resumeBucket,
  run,
  setting,
} from './lib/backupTools.mjs';

async function writeBackup(file, password, source) {
  const counts = { enquiries: 0, applications: 0, resumes: 0, missingResumes: 0 };
  const backup = await createBackup(file, password);
  try {
    await backup.add({
      type: 'start',
      version: 1,
      createdAt: new Date().toISOString(),
      source: source.host,
    });

    for await (const page of source.pages('leads')) {
      const rows = page.filter((row) => !isExpired('leads', row));
      if (rows.length === 0) continue;
      await backup.add({ type: 'enquiries', rows });
      counts.enquiries += rows.length;
    }

    for await (const page of source.pages('applications')) {
      for (const row of page.filter((item) => !isExpired('applications', item))) {
        const objectKey = row.resume?.objectKey;
        const resume = objectKey ? await source.download(objectKey) : null;
        const hasResume = resume !== null && resume.length > 0;
        await backup.add({ type: 'application', row, hasResume }, resume ?? undefined);
        counts.applications += 1;
        if (hasResume) counts.resumes += 1;
        else counts.missingResumes += 1;
      }
    }

    await backup.add({ type: 'end', counts });
  } finally {
    await backup.close();
  }
}

await run(async () => {
  const folder = backupFolder();
  const password = backupPassword();
  const source = connect(setting('SUPABASE_URL'), setting('SUPABASE_SECRET_KEY'), resumeBucket());
  await mkdir(folder, { recursive: true });

  const file = path.join(folder, backupName(new Date()));
  const partial = `${file}.partial`;
  let result;
  try {
    await writeBackup(partial, password, source);
    result = await inspectBackup(partial, password);
    await rename(partial, file);
  } catch (error) {
    await rm(partial, { force: true });
    throw error;
  }

  console.log(`Backup saved and checked: ${file}`);
  printCounts(result.counts);

  // Only after the new backup is safe.
  const old = (await listBackups(folder)).filter((backup) => backup.ageInDays > BACKUP_DAYS);
  for (const backup of old) await rm(backup.file, { force: true });
  if (old.length > 0)
    console.log(`Deleted ${old.length} backup(s) older than ${BACKUP_DAYS} days.`);
});
