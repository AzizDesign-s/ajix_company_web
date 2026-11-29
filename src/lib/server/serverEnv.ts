import 'server-only';

// Private boundary: anything under src/lib/server may read secrets and must
// never be imported by a Client Component. The 'server-only' import makes the
// build fail if that ever happens.

/** Reads a server-only environment variable. Returns undefined when unset. */
export function readServerEnv(name: string): string | undefined {
  if (name.startsWith('NEXT_PUBLIC_')) {
    throw new Error(`readServerEnv is for private variables only; ${name} is public.`);
  }
  const value = process.env[name];
  return value && value.trim() !== '' ? value : undefined;
}

/** Same as readServerEnv, but throws a clear error when the variable is unset. */
export function requireServerEnv(name: string): string {
  const value = readServerEnv(name);
  if (!value) {
    throw new Error(`Missing required server environment variable: ${name}`);
  }
  return value;
}
