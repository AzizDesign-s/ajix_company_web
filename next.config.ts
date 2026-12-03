import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { deploymentProblems } from './src/config/deployment';
import { legacyRedirects } from './src/config/legacyRedirects';
import { securityHeaders } from './src/config/securityHeaders';

// Stops an online build with missing or unsafe settings (Sprint 44).
if (process.env.VERCEL) {
  const problems = deploymentProblems(process.env);
  if (problems.length > 0) {
    throw new Error(
      `This online version is not configured correctly (docs/LAUNCH.md, part 4):\n- ${problems.join('\n- ')}`,
    );
  }
}

// Locale messages are loaded by src/i18n/request.ts (found automatically).
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Company Sanity project images (Sprint 37).
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io', pathname: '/images/**' }],
  },
  // Security headers on every response (Sprint 43).
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // Old portfolio URLs (Sprint 39).
  async redirects() {
    return legacyRedirects.map((redirect) => ({ ...redirect, statusCode: 301 }));
  },
};

export default withNextIntl(nextConfig);
