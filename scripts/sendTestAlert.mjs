// Asks the running website to send one test alert to the team inbox (Sprint 43).
// Usage: npm run alerts:test (the site must be running)
const secret = process.env.OUTBOX_RETRY_SECRET?.trim();
if (!secret) throw new Error('OUTBOX_RETRY_SECRET is missing in .env.local.');

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const response = await fetch(`${site}/api/internal/test-alert`, {
  method: 'POST',
  headers: { 'x-outbox-secret': secret },
});

console.log(`${response.status} ${await response.text()}`);
if (!response.ok) process.exitCode = 1;
