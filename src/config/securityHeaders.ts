import { analyticsIds, type AnalyticsIds } from './analytics';

// Security headers for every response (Sprint 43), used by next.config.ts, so
// imports here must be relative. Values are fixed at build time.
//
// 'unsafe-inline' is needed because the pages are static: Next.js writes small
// inline scripts into them, and a per-visit code would make every page slower.

type SourceKind = 'script' | 'img' | 'connect' | 'frame';

const TURNSTILE = 'https://challenges.cloudflare.com';
const CALENDLY = 'https://calendly.com';

// Allowed only when the tool has an ID, so an unused tool stays blocked.
const TOOL_SOURCES: Record<keyof AnalyticsIds, Record<SourceKind, readonly string[]>> = {
  ga4: {
    script: ['https://*.googletagmanager.com'],
    img: ['https://*.google-analytics.com', 'https://*.googletagmanager.com'],
    connect: [
      'https://*.google-analytics.com',
      'https://*.analytics.google.com',
      'https://*.googletagmanager.com',
    ],
    frame: [],
  },
  clarity: {
    script: ['https://*.clarity.ms'],
    img: ['https://*.clarity.ms', 'https://c.bing.com'],
    connect: ['https://*.clarity.ms', 'https://c.bing.com'],
    frame: [],
  },
  metaPixel: {
    script: ['https://connect.facebook.net'],
    img: ['https://www.facebook.com'],
    connect: ['https://www.facebook.com', 'https://connect.facebook.net'],
    frame: ['https://www.facebook.com'],
  },
};

const enabledTools = (Object.keys(TOOL_SOURCES) as (keyof AnalyticsIds)[]).filter((tool) =>
  Boolean(analyticsIds[tool]),
);

function toolSources(kind: SourceKind): string[] {
  return enabledTools.flatMap((tool) => [...TOOL_SOURCES[tool][kind]]);
}

function contentSecurityPolicy(): string {
  // React needs eval and a websocket in development only.
  const isDev = process.env.NODE_ENV === 'development';
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
      TURNSTILE,
      ...toolSources('script'),
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', 'https://cdn.sanity.io', ...toolSources('img')],
    'font-src': ["'self'"],
    'connect-src': ["'self'", ...(isDev ? ['ws:'] : []), TURNSTILE, ...toolSources('connect')],
    'frame-src': [CALENDLY, TURNSTILE, ...toolSources('frame')],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'", ...(analyticsIds.metaPixel ? ['https://www.facebook.com'] : [])],
    'frame-ancestors': ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ');
}

// Tells browsers to use https only. Sent by the live (https) build only.
const isHttpsSite = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim().startsWith('https://');

export const securityHeaders: { key: string; value: string }[] = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy() },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  ...(isHttpsSite ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }] : []),
];
