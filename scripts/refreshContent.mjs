// Sends the website the same signed request Sanity's webhook sends, so
// published changes appear without waiting for a webhook (which cannot reach
// localhost). The site must be running. Usage: npm run cms:refresh
import { createHmac } from 'node:crypto';

const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
if (!secret) throw new Error('SANITY_REVALIDATE_SECRET is missing in .env.local.');

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const body = JSON.stringify({ _id: 'manual-refresh', _type: 'manual' });
const timestamp = Date.now();
const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('base64url');

const response = await fetch(`${site}/api/revalidate`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'sanity-webhook-signature': `t=${timestamp},v1=${signature}`,
  },
  body,
});

console.log(`${response.status} ${await response.text()}`);
if (!response.ok) process.exitCode = 1;
