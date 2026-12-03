// Builds and starts the site on this computer exactly as visitors will see it
// after launch: real Sanity content, no samples, search engines allowed and
// ajixtech.com as its address (Sprint 44). Forms save to .data/ and no emails
// are sent. Stop it with Ctrl+C.
// Usage: npm run launch:preview, then npm run launch:check in a second window.
// Run "npm run build:test" again before the automated tests.
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';

const env = {
  ...process.env,
  NEXT_PUBLIC_SITE_URL: 'https://ajixtech.com',
  SITE_INDEXING: 'true',
  SHOW_ARABIC_DRAFTS: 'false',
  CONTENT_SOURCE: 'sanity',
  DATA_STORE_DRIVER: 'local',
  EMAIL_DRIVER: 'disabled',
  ALERT_EMAILS: 'disabled',
  RATE_LIMIT_DRIVER: 'memory',
  BOT_CHECK_DRIVER: 'disabled',
  // Not secrets: they only switch on the protected addresses for the check.
  OUTBOX_RETRY_SECRET: 'launch-preview-only',
  CRON_SECRET: 'launch-preview-only',
  SANITY_REVALIDATE_SECRET: 'launch-preview-only',
};

function next(...args) {
  const result = spawnSync('npx', ['next', ...args], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env,
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Always start with the latest published content.
rmSync('.next/cache/fetch-cache', { recursive: true, force: true });
next('build');
next('start', '-p', '3000');
