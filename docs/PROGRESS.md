> **Manual delivery override:** Follow docs/MANUAL_WORKFLOW.md (relative to repository root). Claude provides code and commands in chat only; the user applies files, runs checks and approves each sprint. Any instructions below implying Claude executes or edits are superseded.

# Progress tracker

Status: 20/48 sprints completed (Phases 01–05 complete). Current authorized sprint: 21. Design reference (read-only): https://github.com/AzizDesign-s/ajix_tech_web at f930ce20beeeb382d4269ecce0d900cfb79cbfb7. Target repo: https://github.com/AzizDesign-s/ajix_company_web. Local root: E:\Portfolio-Project\ajix-company-web.

## Confirmed decisions
- 2026-11-29: Do not clone or import the portfolio repository or its history. Build a new website from scratch; reuse the old design by delivering rewritten files per sprint from the pinned reference commit.
- Never reuse the portfolio Sanity project ID (w5fmyzqc) or its dataset, environment values, resume, avatar, Person schema or personal copy.
- Sprint 02: next 16.4.6 and react/react-dom 19.2.4 pinned; Playwright bundled Chromium; LF line endings; Markdown docs excluded from Prettier; site noindex until launch approval.
- Sprint 02: Preview strategy = local production preview only; no hosting account or paid plan. Hosted preview decided before first needed, at the latest Sprint 44.
- Sprint 03: next-intl 4.16.2; every URL prefixed /en or /ar; root negotiates browser language with English fallback; Arabic uses English slugs; one CMS document with en/ar fields and an Arabic translation state; ajixtech.com currently serves the portfolio, so legacy redirects are required.
- Sprint 04: @axe-core/playwright for automated WCAG 2.2 AA checks; react-icons and Three.js packages not carried over.
- Sprint 05: Fonts — Amiri headings, Public Sans English body, IBM Plex Sans Arabic Arabic body. Design tokens ported unchanged; original logo SVGs and favicon reused.
- Sprint 06: Primitives with logical properties; locale-aware links; light-theme status colours darkened.
- Sprint 07: Theme default = system; icon button + menu in navbar, segmented row in drawer; custom theme store; localStorage "ajix-theme".
- Sprint 08: Western digits; Asia/Dubai; format presets; "عربي"/"EN" switcher; typed messages; Arabic typography rules; cookie NEXT_LOCALE.
- Sprint 09: Navbar = Services, Products, Our Work, Industries, Insights, About; header CTA Get a Quote → /contact; navbar max-w-6xl.
- Sprint 10: Products = CRM Software, HRMS Software, Compare; menus open on click/keyboard only; native-dialog mobile drawer.
- Sprint 11: hello@ajixtech.com confirmed operational; tagline "A Journey Into Experience"; four-column footer with original grid + wordmark; social links hidden until verified; CTA convention.
- Sprint 12: Search = navbar icon + dialog (Ctrl/⌘+K) and drawer field; /search shell noindex; CSS page transition; section header reveals; reduced motion verified; back to top in footer.
- Sprint 13: Hero headline and copy approved; non-numeric stat cards; theme-aware orbit; component preview at hidden /design-system (removed in Sprint 44).
- Sprint 14: Homepage products and services cards linking to detail pages.
- Sprint 15: Industries = Automotive, Real Estate & Property, Hospitality, Retail, Interior Design; Our Work hidden until approved case studies; process Discover → Design → Build → Launch & support; technology badges (text only).
- Sprint 16: "Why AjiX" pillars; 5 approved homepage FAQs; Insights teaser hidden until published; final ContactCta.
- Sprint 17: Content repositories over local CMS-shaped content (src/content → src/lib/content); /services listing and /services/[slug] template; dynamicParams = false. INTERIM: missing Arabic falls back to English with lang="en" until Sprint 38.
- Sprint 18–19: Approved English content for all five services; UI/UX & Product Design confirmed as standalone (slug ui-ux-product-design).
- Sprint 20: Contextual quote contract /contact?service=<slug> and ?product=<slug> via quoteLinkFor(); case studies render only when publicationApproved; buildPageMetadata() (canonical, hreflang en/ar/x-default, Open Graph en_AE/ar_AE, Twitter). Language switcher uses a full page load (plain <a> via getPathname) to avoid client re-render of the theme script.
- Sprint 21: Product release status confirmed: CRM = development, HRMS = development; both demo-eligible. Status logic: concept → no demo; development → "Request a Preview Demo" with a work-in-progress note; beta/live → "Request a Demo". Status badges on homepage, /products and detail pages. Products content in src/content/products.ts, read through src/lib/content/products.ts. /products listing and /products/[slug] template (header with status, Get a Quote → ?product=<slug>, preview demo → /book-appointment, optional overview, other products, CTA).

## Open decisions
- Actual legal company name, UAE registration/location.
- Product feature/module inventory (verified only), real screenshots, pricing, login URLs and product brand names — Sprints 22–23.
- Verified company figures (years, projects, clients) to replace the non-numeric hero cards.
- Approved case studies, testimonials and client logos.
- Verified company social links, WhatsApp number and Calendly event URLs (incl. a preview-demo event type).
- Approved portfolio migration assets and ownership/permissions; preserve original portfolio.
- Arabic translations (all current Arabic strings are unapproved drafts); company profile/brochures; legal review.
- Social sharing image (Open Graph) — Sprint 38.
- Provider plans and budget; separate company Sanity and private data environments (private store decided in Sprint 34).
- Target repository visibility (recommended private).
- Future hosting provider for previews and production (Vercel Hobby likely not permitted for commercial use).
- GitHub Actions CI (free tier) — not yet answered.
- Untranslated Arabic content: hide on /ar or show English (Sprint 38).
- Where the personal portfolio lives after launch; fate of /resume/resume.pdf (before Sprint 39).
- Gradient text contrast (gradient buttons; StatCard gradient values in light theme) — review in Sprint 42.
- Page transition also plays on first load (may slightly delay LCP) — measure in Sprint 43.

## Phase 01 — COMPLETE (2026-11-29)
- Sprints 01–04: audit, fresh repository, Next.js foundation, locale routing, conventions, content contracts, docs, baseline tests.

## Phase 02 — COMPLETE (2026-11-29)
- Sprints 05–08: tokens, fonts, logo, primitives, global theme, i18n formatting and language switcher.

## Phase 03 — COMPLETE (2026-11-29)
- Sprints 09–12: navbar, mega menus, drawer, footer, breadcrumbs, CTA conventions, search shell, back to top, transitions, reduced motion.

## Phase 04 — COMPLETE (2026-11-29)
- Sprints 13–16: corporate homepage.

## Phase 05 — COMPLETE (2026-11-29)
- Sprints 17–20: services listing and detail template, approved content for five services (UI/UX added), contextual quotes, related-work wiring, page metadata. Sprint 20 fixes: caseStudies type guard; full-page language switch. Evidence: user confirmation ("all good"); no local test-results file present at check time.

## Phase 06 — in progress
## Sprint 21 — CODE DELIVERED / AWAITING USER VERIFICATION
Approved scope: product listing, status logic and reusable detail template.
Changed files: src/content/products.ts; src/lib/content/{productStatus,products}.ts; src/components/shared/productStatusBadge.tsx; src/components/sections/home/{offeringCard,productsSection}.tsx; src/components/shared/pageHeader.tsx; app/[locale]/products/page.tsx; app/[locale]/products/[slug]/page.tsx; messages/en.json and messages/ar.json (ProductsPage, ProductDetail, ProductStatus, ProductCta); tests/e2e/products.spec.ts; docs/PROGRESS.md.
Commands and actual outcomes: pending.
Manual checks: pending (badges on home/listing/detail, preview-demo button and note, EN/AR, both themes, phone width).
Next sprint (not authorized until user approves): 22 — CRM showcase with verified features and status.

## Sprint record template
Sprint / status:
Approved scope:
Source/target revision:
Changed files:
Commands and actual outcomes:
Manual checks:
Decisions / blockers / skipped checks:
Next sprint (not authorized until user approves):