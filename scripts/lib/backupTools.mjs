// Shared code for scripts/backupData.mjs and scripts/restoreData.mjs (Sprint 43):
// settings, the encrypted backup file and the Supabase connection.
//
// File format: "AJIXBAK1", a 16-byte salt, then encrypted entries. Each entry is
// its length (4 bytes), an IV (12), a check code (16) and the encrypted data
// (AES-256-GCM). The key comes from the password (scrypt). Entries are numbered,
// so a changed, reordered or incomplete file is always detected.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { open, readdir } from 'node:fs/promises';
import path from 'node:path';

const MAGIC = Buffer.from('AJIXBAK1');
const SALT_BYTES = 16;
const FRAME_BYTES = 32;
const MAX_ENTRY_BYTES = 64 * 1024 * 1024;
const DAY_MS = 24 * 60 * 60 * 1000;
const PAGE_SIZE = 200;
const TIMEOUT_MS = 60_000;
const MIN_PASSWORD_LENGTH = 20;
const FILE_NAME = /^ajix-data-(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})Z\.backup(\.partial)?$/;

/** Backups older than this are deleted (privacy policy: up to 30 days). */
export const BACKUP_DAYS = 30;
/** Same period as LEAD_RETENTION_MONTHS in src/lib/contact/leadRules.ts. */
const LEAD_RETENTION_MONTHS = 12;

// ── Settings ──────────────────────────────────────────────────────────────

export function setting(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is missing in .env.local.`);
  return value;
}

export function backupPassword() {
  const password = setting('BACKUP_PASSWORD');
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`BACKUP_PASSWORD needs at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  return password;
}

export function backupFolder() {
  const folder = path.resolve(setting('BACKUP_FOLDER'));
  const relative = path.relative(process.cwd(), folder);
  if (!relative.startsWith('..') && !path.isAbsolute(relative)) {
    throw new Error('BACKUP_FOLDER must be outside the project folder.');
  }
  return folder;
}

export const resumeBucket = () => process.env.SUPABASE_RESUME_BUCKET?.trim() || 'resumes';

/** Shows only the message: technical details could contain private data. */
export async function run(task) {
  try {
    await task();
  } catch (error) {
    console.error(`Stopped: ${error instanceof Error ? error.message : 'unknown error'}`);
    process.exitCode = 1;
  }
}

// ── File names and dates ──────────────────────────────────────────────────

export function backupName(date) {
  const stamp = date.toISOString().slice(0, 19).replaceAll(':', '-');
  return `ajix-data-${stamp}Z.backup`;
}

/** Backup files in the folder, oldest first. Other files are never listed. */
export async function listBackups(folder) {
  const found = [];
  for (const name of await readdir(folder)) {
    const match = FILE_NAME.exec(name);
    if (!match) continue;
    const [, day, hours, minutes, seconds, partial] = match;
    const date = new Date(`${day}T${hours}:${minutes}:${seconds}Z`);
    found.push({
      name,
      file: path.join(folder, name),
      ageInDays: (Date.now() - date.getTime()) / DAY_MS,
      partial: Boolean(partial),
    });
  }
  return found.sort((a, b) => b.ageInDays - a.ageInDays);
}

/** True when the website would already have deleted this record. */
export function isExpired(table, row) {
  if (table === 'applications') return new Date(row.delete_after).getTime() <= Date.now();
  const cutoff = new Date();
  cutoff.setUTCMonth(cutoff.getUTCMonth() - LEAD_RETENTION_MONTHS);
  return new Date(row.created_at).getTime() < cutoff.getTime();
}

// ── Encrypted file ────────────────────────────────────────────────────────

function deriveKey(password, salt) {
  return scryptSync(password, salt, 32, { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });
}

function entryNumber(index) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32BE(index);
  return buffer;
}

export async function createBackup(file, password) {
  const salt = randomBytes(SALT_BYTES);
  const key = deriveKey(password, salt);
  // 'wx' never overwrites an existing file.
  const handle = await open(file, 'wx', 0o600);
  await handle.appendFile(Buffer.concat([MAGIC, salt]));
  let index = 0;

  return {
    /** Adds one entry: a JSON description and optional file content. */
    async add(meta, data = Buffer.alloc(0)) {
      const json = Buffer.from(JSON.stringify(meta));
      const plain = Buffer.concat([entryNumber(json.length), json, data]);
      if (plain.length > MAX_ENTRY_BYTES) throw new Error('One record is too large to back up.');
      const iv = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', key, iv);
      cipher.setAAD(entryNumber(index));
      const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
      await handle.appendFile(
        Buffer.concat([entryNumber(encrypted.length), iv, cipher.getAuthTag(), encrypted]),
      );
      index += 1;
    },
    close: () => handle.close(),
  };
}

async function readExactly(handle, length) {
  const buffer = Buffer.alloc(length);
  let offset = 0;
  while (offset < length) {
    const { bytesRead } = await handle.read(buffer, offset, length - offset, null);
    if (bytesRead === 0) throw new Error('The backup file is incomplete.');
    offset += bytesRead;
  }
  return buffer;
}

/** Reads the entries one by one, so large backups need little memory. */
export async function* readBackup(file, password) {
  const handle = await open(file, 'r');
  try {
    const header = await readExactly(handle, MAGIC.length + SALT_BYTES);
    if (!header.subarray(0, MAGIC.length).equals(MAGIC)) {
      throw new Error('This is not an AjiX backup file.');
    }
    const key = deriveKey(password, header.subarray(MAGIC.length));

    for (let index = 0; ; index += 1) {
      const frame = await readExactly(handle, FRAME_BYTES);
      const length = frame.readUInt32BE(0);
      if (length > MAX_ENTRY_BYTES) throw new Error('The backup file is damaged.');
      const encrypted = await readExactly(handle, length);

      let plain;
      try {
        const decipher = createDecipheriv('aes-256-gcm', key, frame.subarray(4, 16));
        decipher.setAAD(entryNumber(index));
        decipher.setAuthTag(frame.subarray(16, FRAME_BYTES));
        plain = Buffer.concat([decipher.update(encrypted), decipher.final()]);
      } catch {
        throw new Error('Wrong BACKUP_PASSWORD, or the backup file is damaged.');
      }

      const metaLength = plain.readUInt32BE(0);
      const meta = JSON.parse(plain.subarray(4, 4 + metaLength).toString());
      yield { meta, data: plain.subarray(4 + metaLength) };
      if (meta.type === 'end') return;
    }
  } finally {
    await handle.close();
  }
}

/** Decrypts the whole file and compares it with its own totals. */
export async function inspectBackup(file, password) {
  const counts = { enquiries: 0, applications: 0, resumes: 0, missingResumes: 0 };
  let start;
  let end;
  for await (const { meta, data } of readBackup(file, password)) {
    if (meta.type === 'start') start = meta;
    if (meta.type === 'enquiries') counts.enquiries += meta.rows.length;
    if (meta.type === 'application') {
      counts.applications += 1;
      if (meta.hasResume && data.length > 0) counts.resumes += 1;
      else counts.missingResumes += 1;
    }
    if (meta.type === 'end') end = meta;
  }
  if (!start || JSON.stringify(end?.counts) !== JSON.stringify(counts)) {
    throw new Error('The backup file does not match its own totals.');
  }
  return { createdAt: start.createdAt, source: start.source, counts };
}

export function printCounts(counts) {
  console.log(`Enquiries: ${counts.enquiries}`);
  console.log(`Job applications: ${counts.applications}`);
  console.log(`Resumes: ${counts.resumes}`);
  if (counts.missingResumes > 0) {
    console.warn(`Warning: ${counts.missingResumes} application(s) without a resume file.`);
  }
}

// ── Supabase ──────────────────────────────────────────────────────────────

export function connect(url, key, bucket) {
  const base = url.replace(/\/+$/, '');
  const auth = key.startsWith('sb_')
    ? { apikey: key }
    : { apikey: key, Authorization: `Bearer ${key}` };

  const call = (pathname, init = {}) =>
    fetch(`${base}${pathname}`, {
      ...init,
      headers: { ...auth, ...init.headers },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

  const ensure = (response, task) => {
    if (response.ok) return;
    const hint = response.status === 404 ? ' Were the SQL files run in this project?' : '';
    throw new Error(`Supabase could not ${task} (HTTP ${response.status}).${hint}`);
  };

  // Storage reports some errors as HTTP 400 with the real code in the body.
  const storageCode = async (response) => {
    const body = await response.json().catch(() => ({}));
    return String(body.statusCode ?? response.status);
  };

  return {
    host: new URL(base).host,

    async *pages(table) {
      let lastId = '';
      for (;;) {
        const next = lastId ? `&id=gt.${encodeURIComponent(lastId)}` : '';
        const response = await call(
          `/rest/v1/${table}?select=*&order=id.asc&limit=${PAGE_SIZE}${next}`,
        );
        ensure(response, `read the ${table} table`);
        const rows = await response.json();
        if (rows.length === 0) return;
        yield rows;
        lastId = rows.at(-1).id;
      }
    },

    async hasRow(table, id) {
      const response = await call(`/rest/v1/${table}?select=id&id=eq.${encodeURIComponent(id)}`);
      ensure(response, `read the ${table} table`);
      return (await response.json()).length > 0;
    },

    async insert(table, row) {
      const response = await call(`/rest/v1/${table}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(row),
      });
      ensure(response, `add a record to the ${table} table`);
    },

    /** Returns the file, or null when it does not exist. */
    async download(objectPath) {
      const response = await call(`/storage/v1/object/${bucket}/${objectPath}`);
      if (response.ok) return Buffer.from(await response.arrayBuffer());
      if ((await storageCode(response)) === '404') return null;
      throw new Error(`Supabase could not read a resume (HTTP ${response.status}).`);
    },

    async upload(objectPath, data) {
      const response = await call(`/storage/v1/object/${bucket}/${objectPath}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/pdf', 'x-upsert': 'false' },
        body: data,
      });
      // An existing file is compared with the backup afterwards.
      if (response.ok || (await storageCode(response)) === '409') return;
      throw new Error(`Supabase could not save a resume (HTTP ${response.status}).`);
    },
  };
}
