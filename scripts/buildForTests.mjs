// Builds the site with the local content files, visible Arabic drafts,
// indexing off, no analytics tools (so no cookie banner) and a test booking
// link, so the automated tests always see the same site, whatever .env.local
// says. NEXT_PUBLIC_ values are fixed at build time, so they must be set here.
// Usage (project root): npm run build:test
import { spawnSync } from 'node:child_process';

const result = spawnSync('npx', ['next', 'build'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: {
    ...process.env,
    // An https address would hide the samples that the tests use.
    NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
    CONTENT_SOURCE: 'local',
    SHOW_ARABIC_DRAFTS: 'true',
    SITE_INDEXING: 'false',
    // "off" is not a valid ID or number, so the tool stays off.
    NEXT_PUBLIC_GA_MEASUREMENT_ID: 'off',
    NEXT_PUBLIC_CLARITY_PROJECT_ID: 'off',
    NEXT_PUBLIC_META_PIXEL_ID: 'off',
    NEXT_PUBLIC_WHATSAPP_NUMBER: 'off',
    // Any text counts as a Turnstile key; a space is trimmed to "no key".
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: ' ',
    // Not a real calendar. The tests never contact Calendly.
    NEXT_PUBLIC_BOOKING_URL: 'https://calendly.com/ajix-test/30min',
  },
});

process.exit(result.status ?? 1);
