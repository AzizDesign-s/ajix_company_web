import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { indexingEnabled } from '@/lib/seo/indexing';

// Pages stay crawlable before launch so that search engines can read their
// noindex tag. The sitemap is announced only once indexing is allowed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/'] },
    ...(indexingEnabled ? { sitemap: `${siteConfig.url}/sitemap.xml` } : {}),
  };
}
