import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PLAYWRIGHT_PORT ?? 3100);
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${PORT}`;
const INTEGRATION_PORT = 3101;
const MOCK_PORT = 3199;
const MOCK_URL = `http://127.0.0.1:${MOCK_PORT}`;

// Uses Playwright's bundled Chromium (install once with:
// npx playwright install chromium). Tests run against a build made with
// local content: run `npm run build:test` before `npm run test:e2e`.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
    // Deterministic default: emulate a dark-mode device (the brand default).
    // Theme tests override this per describe block.
    colorScheme: 'dark',
  },
  projects: [
    { name: 'desktop', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testDir: './tests/e2e', use: { ...devices['Pixel 7'] } },
    // Same build, second server wired to the local provider mock.
    {
      name: 'integration',
      testDir: './tests/integration',
      use: { ...devices['Desktop Chrome'], baseURL: `http://127.0.0.1:${INTEGRATION_PORT}` },
    },
  ],
  webServer: [
    {
      // E2E server: never touches real providers (local content, local .data/
      // store, no email, memory limits, bot check off, stubbed Calendly),
      // whatever .env.local contains (Next never replaces set variables).
      command: `npx next start -p ${PORT}`,
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        CONTENT_SOURCE: 'local',
        SHOW_ARABIC_DRAFTS: 'true',
        SITE_INDEXING: 'false',
        DATA_STORE_DRIVER: 'local',
        EMAIL_DRIVER: 'disabled',
        RATE_LIMIT_DRIVER: 'memory',
        BOT_CHECK_DRIVER: 'disabled',
        OUTBOX_RETRY_SECRET: 'playwright-test-only-not-a-secret',
        CRON_SECRET: 'playwright-test-only-cron-secret',
        SANITY_REVALIDATE_SECRET: 'playwright-test-only-revalidate',
      },
    },
    {
      // Local mock of Supabase, Resend and Turnstile (fake keys only).
      command: 'node tests/mocks/providerMock.mjs',
      url: `${MOCK_URL}/__health`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: { PROVIDER_MOCK_PORT: String(MOCK_PORT) },
    },
    {
      // Integration server: real server code paths against the mock.
      command: `npx next start -p ${INTEGRATION_PORT}`,
      url: `http://127.0.0.1:${INTEGRATION_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        CONTENT_SOURCE: 'local',
        SHOW_ARABIC_DRAFTS: 'false',
        SITE_INDEXING: 'false',
        DATA_STORE_DRIVER: 'supabase',
        SUPABASE_URL: MOCK_URL,
        SUPABASE_SECRET_KEY: 'sb_secret_integration_test',
        SUPABASE_RESUME_BUCKET: 'resumes',
        EMAIL_DRIVER: 'resend',
        RESEND_API_KEY: 're_integration_test',
        RESEND_API_URL: `${MOCK_URL}/emails`,
        CONTACT_FROM_EMAIL: 'AjiX Integration <noreply@example.com>',
        CONTACT_TO_EMAIL: 'team@example.com',
        RATE_LIMIT_DRIVER: 'auto',
        BOT_CHECK_DRIVER: 'auto',
        TURNSTILE_SECRET_KEY: 'turnstile-integration-test',
        TURNSTILE_VERIFY_URL: `${MOCK_URL}/turnstile/siteverify`,
        OUTBOX_RETRY_SECRET: 'integration-test-only',
      },
    },
  ],
});
