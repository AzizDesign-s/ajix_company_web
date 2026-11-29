// Shared by the search form (client) and the search page (server).
export const SEARCH_QUERY_MAX = 100;

/** Normalises a ?q= value: first value only, trimmed, length-capped. */
export function normalizeSearchQuery(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? '').trim().slice(0, SEARCH_QUERY_MAX);
}
