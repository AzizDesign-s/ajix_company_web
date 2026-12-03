import 'server-only';
import { SANITY_API_VERSION, type SanityConfig } from '@/lib/sanity/config';

const TIMEOUT_MS = 15_000;

/**
 * Runs a GROQ query against the published content of a public dataset (no
 * token needed). Responses are cached by Next.js under the given tags until
 * the Sanity webhook revalidates them. The live API (not the CDN) is used so
 * a webhook-triggered refresh never reads a stale CDN copy.
 */
export async function sanityQuery<T>(
  config: SanityConfig,
  query: string,
  tags: string[],
): Promise<T> {
  const url = new URL(
    `https://${config.projectId}.api.sanity.io/v${SANITY_API_VERSION}/data/query/${config.dataset}`,
  );
  url.searchParams.set('query', query);
  url.searchParams.set('perspective', 'published');

  const response = await fetch(url, {
    cache: 'force-cache',
    next: { tags },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Sanity query failed (${response.status}).`);
  }
  const body = (await response.json()) as { result?: T };
  if (body.result === undefined) throw new Error('Sanity query returned no result.');
  return body.result;
}
