/**
 * Search engines may index the site only when SITE_INDEXING=true. It is set on
 * the live site at launch (Sprint 44) and read at build time.
 */
export const indexingEnabled = process.env.SITE_INDEXING === 'true';
