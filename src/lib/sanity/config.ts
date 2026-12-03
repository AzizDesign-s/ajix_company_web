import 'server-only';
import { readServerEnv } from '@/lib/server/serverEnv';

/** Fixed API version so query behaviour never changes underneath us. */
export const SANITY_API_VERSION = '2025-02-19';

/** Next.js cache tag for all Sanity content; cleared by the webhook. */
export const SANITY_CONTENT_TAG = 'sanity-content';

export interface SanityConfig {
  projectId: string;
  dataset: string;
}

/**
 * Sanity settings, or null to use the local files in src/content.
 * CONTENT_SOURCE: auto (default) | local | sanity.
 */
export function getSanityConfig(): SanityConfig | null {
  const source = readServerEnv('CONTENT_SOURCE') ?? 'auto';
  if (source === 'local') return null;

  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production';
  const valid =
    Boolean(projectId) && /^[a-z0-9]+$/.test(projectId ?? '') && /^[a-z0-9_-]+$/.test(dataset);

  if (!valid || !projectId) {
    if (source === 'sanity') {
      throw new Error('CONTENT_SOURCE=sanity requires a valid NEXT_PUBLIC_SANITY_PROJECT_ID.');
    }
    return null;
  }
  return { projectId, dataset };
}
