# AjiX Technologies — company website

B2B corporate website for AjiX Technologies (UAE): products (CRM, HRMS), services, careers, insights and lead generation. English and Arabic (RTL), light/dark/system themes, WCAG 2.2 AA target.

Visual identity is preserved from the reference design repository https://github.com/AzizDesign-s/ajix_tech_web (read-only, commit f930ce2). That repository is never cloned, modified or deployed from here.

## Stack
Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · next-intl · Playwright + axe · ESLint 9 · Prettier · husky + lint-staged. Later sprints add Framer Motion, Lucide, Zod, Sanity, Resend and Calendly (see docs/DEPENDENCIES.md).

## Requirements
Windows + PowerShell, Node 22 LTS, npm 10+, Git.

## Setup
Working directory: E:\Portfolio-Project\ajix-company-web

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000 (redirects to /en or /ar).

## Scripts
| Script | Purpose |
|---|---|
| npm run dev | Development server |
| npm run build | Production build |
| npm run start | Serve the production build (local preview) |
| npm run typecheck | TypeScript check |
| npm run lint | ESLint |
| npm run format / format:check | Prettier write / check |
| npm run test:e2e | Playwright tests (run build first) |
| npm run verify | typecheck, lint, format:check, build, test:e2e |

## Structure
See docs/CONVENTIONS.md. Public pages live in app/[locale]; locale routing is in proxy.ts and src/i18n; content contracts in src/types/content.ts; server-only code in src/lib/server.

## Environment
Only .env.example (placeholders) is committed. .env.local is private and gitignored. Never paste secret values into chat, issues or commits.

## Preview
Local preview with samples: npm run build, then npm run start. As visitors will see it after launch: npm run launch:preview, then npm run launch:check in a second window. Online versions and launch: docs/LAUNCH.md.

## Workflow
Delivery follows docs/MANUAL_WORKFLOW.md: one approved sprint at a time; code is supplied in chat and applied, run and committed by the project owner. Status lives in docs/PROGRESS.md.

## Troubleshooting
- "No tests found": tests must be in tests/e2e.
- Format check fails after pasting: run npm run format (converts to LF line endings).
- Port 3100 busy during tests: stop the other process or set $env:PLAYWRIGHT_PORT = '3200'.
- Stale build: Remove-Item -Recurse -Force .next, then npm run build.