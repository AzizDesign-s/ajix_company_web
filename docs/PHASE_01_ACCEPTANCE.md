# Phase 01 acceptance checklist (Foundation)

Tick each item yourself; Phase 01 is accepted only when all are true.

## Repository
- [y] Fresh repository; no portfolio history, files or .env values imported.
- [y] origin points to https://github.com/AzizDesign-s/ajix_company_web; visibility decision made.
- [y] git ls-files shows .env.example as the only env file.

## Tooling
- [y] npm install completes; package-lock.json committed.
- [y] npm run typecheck, lint, format:check and build pass.
- [y] npm run test:e2e passes on desktop and mobile projects (smoke, accessibility, quality).
- [y] Pre-commit hook runs lint-staged on commit.

## Routing and boundaries
- [y] / redirects to /en (English browser) and /ar (Arabic browser).
- [y] /ar renders with lang="ar" and dir="rtl".
- [y] Unknown routes show the localized 404 with status 404.
- [y] Pages carry noindex until launch approval.
- [y] Server-only code lives in src/lib/server with import 'server-only'.

## Documentation
- [y] README.md, docs/CONVENTIONS.md, docs/MIGRATION_PLAN.md, docs/DEPENDENCIES.md present.
- [y] npm audit results reviewed and recorded in docs/PROGRESS.md.
- [y] Open decisions list in docs/PROGRESS.md is current.