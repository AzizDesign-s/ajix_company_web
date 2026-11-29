# AjiX Technologies — local setup (Windows PowerShell)

This is a fresh repository. The old portfolio (https://github.com/AzizDesign-s/ajix_tech_web, commit f930ce2) is a read-only design reference only. Never clone it into this folder, copy its .env files, or reuse its Sanity project.

Requirements: Node 20.9+ (22 LTS used), npm 10+, Git.

Working directory: E:\Portfolio-Project\ajix-company-web

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Checks: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run test:e2e` (after build), or everything with `npm run verify`.

Local production preview: `npm run build` then `npm run start`.

Hosted preview: not configured yet (decision recorded in docs/PROGRESS.md).

Rules: placeholders only in .env.example; .env.local is never committed; Claude delivers code in chat and you apply and run everything (see docs/MANUAL_WORKFLOW.md).