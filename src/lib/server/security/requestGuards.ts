import 'server-only';

// Checks shared by the public API routes (Sprint 43).

/** Visitor address for abuse limits only; stored as a keyed hash. */
export function clientAddress(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || 'local';
}

// Browsers always send Origin on cross-site POSTs; reject other origins.
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

/**
 * Reads the request body and stops as soon as it is larger than allowed
 * (returns null). The Content-Length header alone can be missing or wrong.
 */
export async function readBody(request: Request, maxBytes: number) {
  const chunks: Uint8Array[] = [];
  let total = 0;
  const reader = request.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }

  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

/** Reads submitted form data with a real size limit. */
export async function readForm(
  request: Request,
  maxBytes: number,
): Promise<FormData | 'tooLarge' | 'invalid'> {
  try {
    const body = await readBody(request, maxBytes);
    if (!body) return 'tooLarge';
    const contentType = request.headers.get('content-type') ?? '';
    return await new Response(body, { headers: { 'Content-Type': contentType } }).formData();
  } catch {
    return 'invalid';
  }
}
