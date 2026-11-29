// Central site identity. Every canonical URL, metadata base and (later)
// sitemap/JSON-LD entry reads from here.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export const siteConfig = {
  name: 'AjiX Technologies',
  shortName: 'AJIX',
  url: siteUrl,
} as const;
