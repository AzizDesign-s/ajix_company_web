import 'server-only';
import type { SupabaseConfig } from '@/lib/server/integrations';

// Minimal server-only Supabase client over HTTPS (PostgREST + Storage), so
// no SDK is needed. Errors carry status/code only, never request data.

const TIMEOUT_MS = 10_000;

export class SupabaseError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`Supabase request failed (${status} ${code})`);
    this.name = 'SupabaseError';
  }
}

export type InsertOutcome = 'created' | 'duplicate';

// New secret keys (sb_secret_…) are not JWTs and go in the apikey header
// only; legacy service_role JWTs are also sent as a bearer token.
function authHeaders(config: SupabaseConfig): Record<string, string> {
  const headers: Record<string, string> = { apikey: config.key };
  if (!config.key.startsWith('sb_')) headers.Authorization = `Bearer ${config.key}`;
  return headers;
}

async function errorCode(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as {
      code?: unknown;
      error?: unknown;
      statusCode?: unknown;
    };
    return String(body.code ?? body.error ?? body.statusCode ?? 'unknown');
  } catch {
    return 'unknown';
  }
}

async function request(config: SupabaseConfig, path: string, init: RequestInit): Promise<Response> {
  return fetch(`${config.url}${path}`, {
    ...init,
    headers: { ...authHeaders(config), ...(init.headers as Record<string, string> | undefined) },
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

/** Inserts one row. A primary-key conflict returns 'duplicate'. */
export async function insertRow(
  config: SupabaseConfig,
  table: string,
  row: Record<string, unknown>,
  options: { ignoreDuplicates?: boolean } = {},
): Promise<InsertOutcome> {
  const query = options.ignoreDuplicates ? '?on_conflict=id' : '';
  const response = await request(config, `/rest/v1/${table}${query}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Prefer: options.ignoreDuplicates
        ? 'resolution=ignore-duplicates,return=minimal'
        : 'return=minimal',
    },
    body: JSON.stringify(row),
  });
  if (response.ok) return 'created';
  const code = await errorCode(response);
  if (response.status === 409 || code === '23505') return 'duplicate';
  throw new SupabaseError(response.status, code);
}

/** Selects rows with a PostgREST query string (e.g. "select=id&status=eq.pending"). */
export async function selectRows<T>(
  config: SupabaseConfig,
  table: string,
  query: string,
): Promise<T[]> {
  const response = await request(config, `/rest/v1/${table}?${query}`, { method: 'GET' });
  if (!response.ok) throw new SupabaseError(response.status, await errorCode(response));
  return (await response.json()) as T[];
}

/** Updates rows matching a PostgREST filter (e.g. "id=eq.abc"). */
export async function updateRows(
  config: SupabaseConfig,
  table: string,
  filter: string,
  patch: Record<string, unknown>,
): Promise<void> {
  const response = await request(config, `/rest/v1/${table}?${filter}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(patch),
  });
  if (!response.ok) throw new SupabaseError(response.status, await errorCode(response));
}

/** Deletes rows matching a PostgREST filter. */
export async function deleteRows(
  config: SupabaseConfig,
  table: string,
  filter: string,
): Promise<void> {
  const response = await request(config, `/rest/v1/${table}?${filter}`, {
    method: 'DELETE',
    headers: { Prefer: 'return=minimal' },
  });
  if (!response.ok) throw new SupabaseError(response.status, await errorCode(response));
}

/** Calls a database function (POST /rest/v1/rpc/<name>). */
export async function callRpc<T>(
  config: SupabaseConfig,
  name: string,
  args: Record<string, unknown>,
): Promise<T> {
  const response = await request(config, `/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!response.ok) throw new SupabaseError(response.status, await errorCode(response));
  return (await response.json()) as T;
}

/** Uploads a private object (never overwrites). */
export async function uploadObject(
  config: SupabaseConfig,
  objectPath: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<void> {
  const response = await request(
    config,
    `/storage/v1/object/${config.resumeBucket}/${objectPath}`,
    {
      method: 'POST',
      headers: { 'Content-Type': contentType, 'x-upsert': 'false' },
      body: bytes.slice(),
    },
  );
  if (!response.ok) throw new SupabaseError(response.status, await errorCode(response));
}

/** Removes private objects by path. */
export async function removeObjects(config: SupabaseConfig, objectPaths: string[]): Promise<void> {
  if (objectPaths.length === 0) return;
  const response = await request(config, `/storage/v1/object/${config.resumeBucket}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefixes: objectPaths }),
  });
  if (!response.ok) throw new SupabaseError(response.status, await errorCode(response));
}
