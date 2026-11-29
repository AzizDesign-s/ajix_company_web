// Central site identity. Every canonical URL, metadata base and (later)
// sitemap/JSON-LD entry reads from here.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export const siteConfig = {
  name: 'AjiX Technologies',
  shortName: 'AJIX',
  url: siteUrl,
  /** Confirmed operational by the owner (Sprint 11). */
  contactEmail: 'hello@ajixtech.com',
  /** Brand tagline (spells A-J-I-X); always rendered in English. */
  tagline: 'A Journey Into Experience',
} as const;
