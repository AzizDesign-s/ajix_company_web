> **Manual delivery override:** Follow docs/MANUAL_WORKFLOW.md (relative to repository root). Claude provides code and commands in chat only; the user applies files, runs checks and approves each sprint. Any instructions below implying Claude executes or edits are superseded.

# 12 phases / 48 planned sprints

Each sprint is independently approved, implemented and verified. Foundation work defines contracts early; final integration and production activation occur later. Sprint sizes are provisional, not time estimates. Core launch after 44; AIRA separately after 48, subject to AI scope approval.

| Phase | Sprint | Scope / completion evidence |
|---|---|---|
| 01 Foundation | 01 | Source audit, repo isolation, baseline inventory, reuse map, risks; no feature code |
| | 02 | Safe target setup, npm lockfile, environment examples, baseline commands and preview strategy |
| | 03 | Routing, folder conventions, public/private boundaries, content contracts and migration plan |
| | 04 | Developer docs, baseline tests, dependency/security review and acceptance checkpoint |
| 02 Design | 05 | Preserve tokens, fonts, logo, spacing and theme-aware surfaces |
| | 06 | Reusable buttons, cards, forms, dialogs and accessibility primitives |
| | 07 | Global light/dark/system preference, no theme flash, persistence |
| | 08 | English/Arabic routing, messages, RTL, formatting, locale links |
| 03 Layout | 09 | Floating responsive navbar, header CTAs and language/theme controls |
| | 10 | Keyboard-accessible desktop mega menu and mobile drawer |
| | 11 | Corporate footer, breadcrumbs, legal links and global CTA conventions |
| | 12 | Search shell, back-to-top, transitions, reduced-motion verification |
| 04 Home | 13 | Corporate hero, orbit visual, responsive CTA |
| | 14 | Products and services cards with contextual links |
| | 15 | Industries, verified work, process and technology sections |
| | 16 | Trust, FAQ, insights teaser, final CTA and homepage tests |
| 05 Services | 17 | Service listing, content contracts and detail template |
| | 18 | Custom software and custom website pages |
| | 19 | Digital marketing and graphic design; UI/UX only if separately confirmed |
| | 20 | Contextual quotes, related work, FAQs, metadata and tests |
| 06 Products | 21 | Product listing, status logic and reusable detail template |
| | 22 | CRM showcase with verified features and status |
| | 23 | HRMS showcase with verified features and status |
| | 24 | Comparison, brochures, safe synthetic interactive demos and demo requests |
| 07 Company | 25 | About, story, leadership and approved company identity |
| | 26 | Work archive, filters, verified case study templates |
| | 27 | Industries listing and genuine sector pages |
| | 28 | Company profile download, testimonials, trust content and tests |
| 08 Growth | 29 | Careers listing and job detail, open/closed state |
| | 30 | Application workflow, private resume storage and confirmation |
| | 31 | Insights listing, article templates, news and updates |
| | 32 | Locale-aware search, published-only indexing and content discovery |
| 09 Conversion | 33 | Contact intents, quote forms, validation and accessible feedback |
| | 34 | Durable leads, idempotency, Resend notifications and acknowledgement |
| | 35 | Calendly page, event configuration, confirmation and fallback |
| | 36 | WhatsApp, shared rate limits, bot protection and integration tests |
| 10 CMS/SEO/Legal | 37 | Complete Sanity schemas, queries, fallback and revalidation |
| | 38 | Bilingual content, localization completeness, metadata and sharing assets |
| | 39 | Organization/service/product schema, sitemap, redirects and campaigns |
| | 40 | Privacy/terms review, cookie consent and editorial verification |
| 11 Launch | 41 | Production analytics and consent-aware conversion events |
| | 42 | Accessibility, keyboard, responsive, RTL and theme matrix testing |
| | 43 | Performance, security, error monitoring, backups and restore verification |
| | 44 | Launch checklist, preview approval, migration and rollback (explicit deployment approval) |
| 12 AIRA | 45 | Requirements, character, personality, visual identity and scope approval |
| | 46 | Conversation UX, knowledge sources, privacy and cost architecture |
| | 47 | Approved model integration, bilingual behavior and lead handoff |
| | 48 | Accuracy, abuse/security, accessibility, cost and release verification |

## Definition of done per sprint
Approved scope only; traceable changes; relevant tests executed; no new regressions or exposed secrets; accessible responsive behavior where applicable; both locales/themes checked where affected; docs/PROGRESS.md updated. Explain blockers, skipped checks and user setup. Stop for approval. Do not claim complete for missing content or integrations. Production changes require separate explicit authorization.
