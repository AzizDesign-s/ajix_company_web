import type { NextConfig } from 'next';

// Foundation config. Remote image hosts (company Sanity CDN) and security
// headers are added in their own sprints (37 and 43).
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;
