> **Manual delivery override:** Follow docs/MANUAL_WORKFLOW.md (relative to repository root). Claude provides code and commands in chat only; the user applies files, runs checks and approves each sprint. Any instructions below implying Claude executes or edits are superseded.

# Progress tracker

Status: 43/48 sprints completed (Phases 01–10 complete, Phase 11 in progress). Current authorized sprint: 44. The site is not launched. Design reference (read-only): https://github.com/AzizDesign-s/ajix_tech_web at f930ce20beeeb382d4269ecce0d900cfb79cbfb7. Target repo: https://github.com/AzizDesign-s/ajix_company_web. Local root: E:\Portfolio-Project\ajix-company-web.

## Confirmed decisions
- 2026-11-29: Do not clone or import the portfolio repository or its history. Build a new website from scratch; reuse the old design by delivering rewritten files per sprint from the pinned reference commit.
- Never reuse the portfolio Sanity project ID (w5fmyzqc) or its dataset, environment values, resume, Person schema or personal copy. (Exceptions approved by the owner: founder photo, Sprint 25; approved project covers, Sprint 26.)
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
- Sprint 12: Search = navbar icon + dialog (Ctrl/⌘+K) and drawer field; /search noindex; CSS page transition; section header reveals; reduced motion; back to top in footer.
- Sprint 13: Hero headline and copy approved; non-numeric stat cards; theme-aware orbit; component preview at hidden /design-system (since Sprint 44 hidden online instead of deleted).
- Sprint 14–16: Homepage sections (products, services, industries, work, process, technology, why AjiX, FAQ, CTA); Insights hidden until published.
- Sprint 17–20: Services listing/detail with approved content for five services; contextual quote contract (?service / ?product); buildPageMetadata(); full-page language switch.
- Sprint 21–24: Products (CRM, HRMS) in development with preview demos; verified modules; labelled screenshot and brochure placeholders (src/content/productMedia.ts); comparison page; labelled synthetic demos; booking contract /book-appointment?product=<slug>.
- Sprint 25: About content approved; "Serving businesses across the UAE"; founder card "Abdul Aziz — Founder & CEO" with the approved portfolio photo.
- Sprint 26: Four approved case studies (QR Ordering, Dubai Sky Taxi, Apex DriveOS, Albatographia) — summary, services, industry, cover; no outcomes or client names; /work archive with filters and /work/[slug] template.
- Sprint 27: Industry content approved for all five industries; /industries listing and /industries/[slug] pages.
- Sprint 28: Labelled placeholder company profile PDF, testimonials (3) and client logos (6); never invented quotes, people or brands. Approved items require consentConfirmed and replace the placeholders automatically.
- Sprint 29: Labelled SAMPLE vacancies (one open, one closed; src/content/careersPlaceholders.ts; always noindex). Closed/expired jobs keep their page with a closed notice and no form. Filters (department, type, location) in the URL, shown with 2+ open roles. Careers intro copy is a draft.
- Sprint 30: Application form (name, email, optional phone and profile URL, experience, location, notice period, optional cover note, PDF resume up to 5 MB, consent; since Sprint 44 up to 4 MB). Server validation, PDF signature check, honeypot, idempotency key. Retention 6 months, pending legal review. Sample jobs accept labelled test applications.
- Sprint 31: /insights and /insights/[slug] for articles, news and product updates; category filter in the URL; byline "AjiX Technologies team". Three labelled SAMPLE posts (src/content/insightsPlaceholders.ts; always noindex). Homepage shows only approved, non-sample posts.
- Sprint 32: Server-rendered search over published content only (no samples or closed jobs); every word must match; Arabic spelling variants folded; quick links in the dialog and empty states.
- Sprint 33: /contact with four enquiry types (quote, product, general, partnership); optional AED budget ranges; prefill via ?service=, ?product=, ?intent=; reply promise "within 1 business day" (owner choice).
- Sprint 34: Private storage = free Supabase project (RLS enabled, no policies, server-only key; private "resumes" bucket); local .data/ fallback. Email = Resend (account now, domain verification later): team notification and bilingual acknowledgement for enquiries and applications; resumes never attached. Store first, queue in an outbox, send after the response; up to 5 attempts; protected retry endpoint /api/internal/outbox.
- Sprint 35: /book-appointment with one free 30-minute Calendly event for consultations and demos; scheduler loads only on click; new-tab and contact-form fallbacks. Meetings in English or Arabic (owner choice). The on-page "booked" message is not a verified conversion.
- Sprint 36: Floating WhatsApp button on all pages (hidden until a number is set); shared rate limits in Supabase (10 per 10 minutes, hashed visitor keys, memory fallback); Cloudflare Turnstile on both forms (submissions allowed if Cloudflare is unreachable); integration tests against a local mock of the providers.
- Sprint 37: New company Sanity project d1n7i33u (dataset production, public); standalone studio/ package (Sanity v6); schemas for all public content, site settings, campaigns and legal pages. All public content is read through getContent(): Sanity when configured, otherwise src/content (CONTENT_SOURCE=auto|local|sanity). If Sanity is configured but fails, pages fail instead of showing sample content. One import script for approved content only; no samples or placeholders. No draft preview on the site yet. Signed webhook /api/revalidate clears the content cache. No Sanity packages in the website: plain HTTPS requests replace the planned @sanity/client, @sanity/image-url, @portabletext/react and @sanity/webhook. Tests always use local content (npm run build:test).
- Sprint 38: Approved Arabic only. Unapproved items show English on /ar with a note, are marked as English, and point search engines to the English page; interface text stays Arabic. SHOW_ARABIC_DRAFTS=true shows drafts for local previews and tests only. A fluent reviewer checks the file from npm run review:arabic. Default share images per language (npm run share:images), replaceable per item in Sanity. Sanity SEO fields apply to all content types.
- Sprint 39: Structured data with confirmed facts only (organization, website, breadcrumbs, services, products with their real status, articles, FAQs); no address, phone, social profiles, prices or ratings. Sitemap of published, indexable pages. SITE_INDEXING=true (launch only) allows search engines. Old portfolio links redirect individually (docs/MIGRATION_PLAN.md): old CV = 410 Gone; Showroom & Garage CRM → CRM Software. Campaign pages /campaigns/[slug] from Sanity with start/end dates and the enquiry form on the page, service or product preselected.
- Sprint 40: The company is not registered yet, so legal pages name only AjiX Technologies and hello@ajixtech.com. Privacy policy and terms are drafts written from what the website really does (English and Arabic); they show a draft notice, are noindex and stay out of the sitemap until a review date is recorded in Sanity. A legal page in Sanity replaces the local draft (src/content/legalPages.ts; npm run cms:legal copies the drafts to Sanity). Enquiries are deleted after 12 months, applications after 6; /api/internal/outbox now also runs both deletions. Cookie banner with equal accept and reject buttons, analytics and advertising as separate choices, asked again after 180 days; preview at hidden /design-system/cookie-consent. Calendly stays click-to-load. npm run content:check lists content that blocks launch.
- Sprint 41: Google Analytics 4, Microsoft Clarity and Meta Pixel (owner choice), without Google Tag Manager or packages. Each tool is off until its public ID is set on the live site, runs only with consent (analytics: Google Analytics and Clarity; advertising: Meta Pixel) and only on the live https domain. The cookie banner appears automatically with the first ID (NEXT_PUBLIC_COOKIE_CONSENT is no longer used). Withdrawing permission deletes the tools' cookies and reloads the page. A conversion (generate_lead, Meta Lead) is sent only after the server confirms that an enquiry is stored; attempts, errors, WhatsApp and email clicks, bookings, downloads and job applications are separate events. No personal data in events; sample vacancies are never counted; Meta receives page views and confirmed enquiries only. Both forms are fully hidden from Clarity recordings. With analytics consent, the campaign source, medium and name are saved with the enquiry (leads.source) and shown in the team email.
- Sprint 42: The owner keeps the gradient button colours and the light blue hover colour although white text on them is below WCAG AA (about 2.5:1 at the weakest point). Recorded as accepted exceptions in docs/ACCESSIBILITY_CHECKS.md; do not claim full WCAG 2.2 AA conformance in public text. Placeholder text uses the full muted colour, and the current link in the mobile menu uses the existing link colour (cyan on dark).
- Sprint 43: Error monitoring = email alerts through the existing Resend account (owner choice), at most one per problem and hour, without visitor data; no Sentry. Backups = one encrypted file on the owner's PC, copied to a USB drive (owner choice), made with npm run backup:data and kept for 30 days (owner choice, stated in the privacy policy draft). Emails in the outbox are not backed up. A restore writes only to the separate RESTORE_SUPABASE_URL project, adds missing records only, skips expired records and sends no emails. Website content is exported separately with the Sanity tool. Pages stay static, so the content security policy allows inline scripts but only known external services; analytics services are allowed only when their ID is set. The first page of a visit has no transition, and inner page titles rise without fading. Guide: docs/OPERATIONS.md.
- Sprint 44: Prepare now, launch later (owner choice). Hosting = Vercel, free plan for now (owner choice); it is for non-commercial use only, so a plan that allows business use is required before launch. The portfolio is removed from ajixtech.com at launch and gets no new address; its project is kept for 30 days for a rollback. Samples, placeholders and preview pages are hidden on every hosted or https version instead of being deleted (owner choice; src/config/deployment.ts). Online builds stop when settings are missing or unsafe. Vercel calls /api/internal/outbox daily with CRON_SECRET. Resumes up to 4 MB, because of Vercel's normal 4.5 MB upload limit. After launch, new versions go live only when the owner promotes them. Guide: docs/LAUNCH.md.

## Open decisions
- LAUNCH BLOCKER: explicit written launch approval by the owner (docs/LAUNCH.md, part 1).
- LAUNCH BLOCKER: hosting plan that allows business use (Vercel Pro or another host).
- LAUNCH BLOCKER: company registration, legal name, licence and address, then added to the legal pages and organization data.
- LAUNCH BLOCKER: a lawyer reviews the privacy policy and terms in both languages, then review and effective dates are entered in Sanity. Points to review: legal entity and contact address; legal basis (consent or other); the rights and the law quoted; transfers outside the UAE; retention periods, including backups; limit of responsibility; competent courts; which language version prevails; rules for job applicants' data; analytics, visit recordings, advertising and campaign tags (Sprint 41).
- LAUNCH BLOCKER: fluent review of all Arabic (interface, content and the Arabic share image), then approval of each item in Sanity.
- LAUNCH BLOCKER: the daily job must run once successfully on Vercel (docs/LAUNCH.md, part 3 or 6).
- LAUNCH BLOCKER: if the legal pages are already in Sanity, the privacy policy there must be updated with the Sprint 41 text (analytics) and the Sprint 43 line about backups.
- LAUNCH BLOCKER: one complete restore test with synthetic data, recorded in docs/OPERATIONS.md.
- LAUNCH BLOCKER: verify ajixtech.com in Resend (DNS by the owner), then use a company sender address. Error alerts also depend on this.
- LAUNCH BLOCKER: real Turnstile keys, and a production Supabase project without test data.
- The form limits rely on the visitor address. Vercel documents that visitors cannot fake it, as long as no other proxy (for example Cloudflare's) stands in front.
- Company-owned Google Analytics, Microsoft Clarity and Meta accounts; IDs entered only on the live site, then a real test of each tool, including the security headers.
- Current hosting project and DNS records of ajixtech.com to be written down before launch (docs/LAUNCH.md, part 5).
- Uptime check: service not chosen; its plan must allow business use.
- Copies of enquiries and application notifications in the hello@ajixtech.com inbox are not deleted by the website; decide who deletes them and when.
- Supabase data region and the hosting company to be named in the privacy policy.
- Verified outcomes and higher-resolution covers for the four case studies; owner to confirm the service/industry tagging.
- Arabic spelling of the founder's name; professional company photo (optional replacement).
- Real CRM and HRMS screenshots, final brochures and company profile PDF (owner to supply; private data removed). Until then these parts are hidden online. The placeholder PDF files themselves can still be opened by anybody who knows their address.
- Product pricing, login URLs and product brand names.
- Verified company figures (years, projects, clients) to replace the non-numeric hero cards.
- Approved testimonials and client logos (written permission). Until then this homepage section is hidden online.
- Real vacancies and articles; approval of the careers intro copy. Until then both pages show their empty message online.
- Verified company social links and WhatsApp Business number (then also added to the organization data).
- Job posting structured data: added when real vacancies exist and the legal employer name and work location are confirmed.
- Site settings document in Sanity is not used by the site yet (email, WhatsApp and booking link come from code and environment values).
- New services, products or industries added in Sanity get their own pages, but menus and icons still come from src/config.
- Company-owned access to Supabase, Sanity, Resend, Cloudflare, Calendly and Vercel (accounts currently use the owner's personal login).
- Careers empty state still offers "Email us your CV"; decide whether to replace it with a general application form.
- Target repository visibility (recommended private).
- GitHub Actions CI (free tier) — not yet answered.
- Homepage fact cards in the light theme: the gradient text starts with cyan (about 1.8:1 on white). Left unchanged with the other colours; the light heading gradient would fix it if the owner wants.
- Manual accessibility checks with a screen reader and a real phone (docs/ACCESSIBILITY_CHECKS.md) before launch.
- Homepage hero entrance animation is unchanged; if Lighthouse shows a mobile LCP above 2.5 s, decide whether to shorten it.
- npm audit output has never been shared; review it before launch.

## Phase 01 — COMPLETE (2026-11-29)
- Sprints 01–04: audit, fresh repository, Next.js foundation, locale routing, conventions, content contracts, docs, baseline tests.

## Phase 02 — COMPLETE (2026-11-29)
- Sprints 05–08: tokens, fonts, logo, primitives, global theme, i18n formatting and language switcher.

## Phase 03 — COMPLETE (2026-11-29)
- Sprints 09–12: navbar, mega menus, drawer, footer, breadcrumbs, CTA conventions, search shell, back to top, transitions, reduced motion.

## Phase 04 — COMPLETE (2026-11-29)
- Sprints 13–16: corporate homepage.

## Phase 05 — COMPLETE (2026-11-29)
- Sprints 17–20: services listing and detail template, five services' content, contextual quotes, related-work wiring, page metadata.

## Phase 06 — COMPLETE (2026-11-29)
- Sprints 21–24: products, CRM and HRMS showcases, comparison, brochures (placeholders), synthetic demos, demo booking links.

## Phase 07 — COMPLETE (2026-11-29)
- Sprints 25–28: About, work archive, industries, company profile and trust content. Evidence: user confirmation.

## Phase 08 — COMPLETE (2026-11-29)
- Sprints 29–31: careers, applications, insights. Evidence: user confirmation.
- Sprint 32: search, plus a stale-cache and a test typing fix. Evidence: user go-ahead for the next sprint; no command output shared.

## Phase 09 — COMPLETE (2026-12-01)
- Sprint 33: contact forms. Evidence: user confirmation.
- Sprints 34–36: private storage and email, booking, WhatsApp, rate limits, bot protection, integration tests. Evidence: user go-ahead for the next sprint; no command output shared.

## Phase 10 — COMPLETE (2026-12-03)
- Sprint 37: Sanity Studio, content source, import, refresh. Evidence: user confirmation.
- Sprint 38: approved-Arabic rule, page metadata, share images, Arabic review file. Evidence: user confirmation; no command output shared. Two missed edits were corrected in Sprint 39.
- Sprint 39: structured data, sitemap, robots, legacy redirects, campaign pages. Evidence: user go-ahead for the next sprint; no command output shared.
- Sprint 40: legal page drafts, retention, cookie consent, launch content check. Evidence: user confirmation; final command output not shared. A typecheck and build error (breadcrumbs.tsx overwritten by mistake) was reported and corrected.

## Phase 11 — IN PROGRESS
- Sprint 41: analytics and consent-aware conversion events. COMPLETE. Evidence: user go-ahead for the next sprint; no command output shared. Not confirmed: the Supabase column leads.source (migration 20261203000000_lead_source.sql) and the real tools, which can be tested only on the live domain.
  Known limits: visitors who refuse are not counted; Clarity receives full page addresses, including search words (stated in the policy); withdrawing permission reloads the page, so unsent form text is lost; Calendly bookings are reported by the browser and are not verified.
- Sprint 42: accessibility, keyboard, responsive, RTL and theme matrix testing. COMPLETE. Evidence: user go-ahead; its automated tests were part of the Sprint 43 run and none of them was among the failures. Manual checks in docs/ACCESSIBILITY_CHECKS.md are pending.
  Known limits: automated tests use Chromium only and cannot judge text on gradients, hover colours, reading order or screen reader quality; accepted colour exceptions above.
- Sprint 43: security headers, real upload limits, error alerts, error page, encrypted backups and restore, faster first loads. COMPLETE. Evidence: test output shared by the user (658 passed, 84 skipped, 2 failed), then user confirmation. Both failures were the cookie tests waiting for the network after a reload; tests/e2e/consent.spec.ts was corrected, and its new result was not shared. Not confirmed: a real test alert, a real backup, the restore test, Lighthouse results and the npm audit output.
  Known limits: inline scripts stay allowed; alerts cannot report a complete outage, a Resend failure or errors in the visitor's browser; backups depend on the owner running the command; a lost backup password cannot be recovered; the last-resort page (app/global-error.tsx) has no automated test.

## Sprint 44 — CODE DELIVERED / AWAITING USER VERIFICATION
Approved scope: launch checklist, preview approval, migration and rollback. No deployment is approved yet.
New files: src/config/deployment.ts, src/content/samples.ts, app/[locale]/design-system/layout.tsx, vercel.json, scripts/{launchPreview,checkSite}.mjs, tests/e2e/launch.spec.ts, docs/LAUNCH.md.
Changed files: next.config.ts, src/lib/server/security/maintenance.ts, app/api/internal/outbox/route.ts, src/lib/content/{source,trust,products}.ts, src/lib/careers/applicationRules.ts, messages/{en,ar}.json, src/content/{productMedia,trustPlaceholders,careersPlaceholders,insightsPlaceholders}.ts, app/[locale]/design-system (3 pages, comments only), scripts/{checkLaunchContent,buildForTests}.mjs, playwright.config.ts, package.json, package-lock.json, .env.example, README.md, docs/{OPERATIONS,DEPENDENCIES,MIGRATION_PLAN,PROGRESS}.md.
Commands and actual outcomes: pending.
Manual checks: pending (npm run launch:preview, npm run launch:check, npm run content:check; optional hidden test on Vercel).
Known limits: nothing was tested on Vercel itself; browsers remember permanent redirects after a rollback; placeholder PDF files stay reachable by their direct address.
Next sprint (not authorized until user approves): 45 — first AIRA sprint (Phase 12), subject to AI scope approval.

## Sprint record template
Sprint / status:
Approved scope:
Source/target revision:
Changed files:
Commands and actual outcomes:
Manual checks:
Decisions / blockers / skipped checks:
Next sprint (not authorized until user approves):