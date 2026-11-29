# Project conventions

## Folders
- app/[locale]/ — public pages (every URL is /en/... or /ar/...). app/layout.tsx and app/not-found.tsx are pass-through/fallback only.
- app/api/ — webhooks and protected server endpoints (added when needed).
- app/globals.css — design tokens and themes; app/locale.css — locale typography; app/chrome.css — layout chrome animations (drawer, rings, reveals).
- proxy.ts — locale prefixing and root language negotiation (next-intl).
- messages/{en,ar}.json — UI strings. English is the source; Arabic must have identical keys, placeholders and tags (tests/e2e/messages.spec.ts). CMS content does not go here.
- src/content/ — local content in the CMS contract shape (until Sanity, Sprint 37). Only src/lib/content/* may import it.
- src/lib/content/ — content repositories (getAllServices, getServiceBySlug …) and helpers (localize, publish checks). Pages read content only through these.
- src/i18n/ — routing, navigation, request config, formats, params, text direction.
- src/config/ — site identity, fonts, route map, catalog slugs, navigation, CTA links, industries, technologies.
- src/components/{ui,shared,layout,sections,theme,search}/ — primitives, shared pieces, layout chrome, page sections, theme and search controls.
- src/lib/server/ — private, server-only code (secrets, private data, email). Every file starts with `import 'server-only';`.
- src/lib/theme/ — theme model and inline init script.
- src/types/ — shared types; content.ts is the CMS contract; next-intl.d.ts types messages, locales and formats.
- tests/e2e/ — Playwright tests. docs/ — project documents. references/ — approved assets.

## Rules
- Server Components by default; add 'use client' only for interactivity.
- Pages read the locale with resolveLocale(params) from '@/i18n/params' and call setRequestLocale(locale).
- Internal links: Link/redirect/usePathname/useRouter from '@/i18n/navigation', never next/link, inside app/[locale].
- Formatting: only through next-intl presets. All locales use Western digits; time zone Asia/Dubai.
- File names camelCase, component exports PascalCase. Route folders lowercase kebab-case.
- One English slug per item, shared by both locales. Slugs live in src/config/catalog.ts; reserved slugs in src/config/routes.ts.
- Detail routes use generateStaticParams with dynamicParams = false, so unknown slugs 404.
- Optional page sections render only when they have content; never show empty headings or placeholder claims.
- Styling: semantic Tailwind tokens, logical properties (ms/me/ps/pe, start/end). Directional icons use rtlMirror. Never letter-space Arabic text.
- Tests must scope link/button queries to a landmark (header, main, footer, dialog) because navigation labels repeat.

## Calls to action (Sprint 11)
- Primary (gradient button): "Get a Quote" → /contact (src/config/cta.ts).
- Secondary (surface button): "Book Appointment" or "Request a Demo" → /book-appointment.
- At most one gradient button per section. Use ContactCta as the last section of a page, above the footer.
- Contextual quote links (preselected service/product) are added in Sprints 20 and 33.

## Page chrome
- Every page: SkipLink → Navbar → main#main-content → Footer (from the locale layout).
- Inner pages start with PageHeader (breadcrumbs, h1, optional actions).

## Public vs private
- Public: CMS content (src/types/content.ts) and NEXT_PUBLIC_ variables only.
- Private: secrets, enquiries, applications, resumes and attachments. Server-only code, never in Sanity, the browser bundle, analytics or logs. Private storage provider is decided in Sprint 34 with your approval.
- Env variables are read through src/lib/server/serverEnv.ts on the server.

## Browser storage (functional, list in privacy policy)
- localStorage "ajix-theme" — theme preference.
- Cookie "NEXT_LOCALE" — chosen language (next-intl).