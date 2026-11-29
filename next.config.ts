import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// Locale messages are loaded by src/i18n/request.ts (found automatically).
const withNextIntl = createNextIntlPlugin();

// Remote image hosts (company Sanity CDN), legacy redirects and security
// headers are added in their own sprints (37, 39 and 43).
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
};

export default withNextIntl(nextConfig);
