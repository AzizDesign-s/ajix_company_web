# Domain migration plan (ajixtech.com)

Fact (confirmed 2026-11-29): ajixtech.com currently serves the personal portfolio (reference repo ajix_tech_web). The company site replaces it at launch, with the owner's explicit approval. Redirects were written in Sprint 39; nothing changes on the live domain before launch.

Owner decisions (Sprint 44, 2026-12-03): prepare now, launch later. The portfolio is removed from ajixtech.com at launch and gets no new address. Its hosting project is kept for 30 days after launch, so that going back stays possible.

The steps for the hidden test, launch day and going back are in docs/LAUNCH.md.

## Legacy URL map
Source: src/data/project.ts and src/data/product.ts in the reference repo at f930ce2 (23 projects, 1 product). Implemented in src/config/legacyRedirects.ts and checked by npm run launch:check.

| Old URL | New behaviour | How |
|---|---|---|
| / | /en or /ar by browser language | proxy.ts (automatic) |
| /about | /en/about or /ar/about | proxy.ts (automatic) |
| /contact | /en/contact or /ar/contact | proxy.ts (automatic) |
| /projects | /en/work | 301 |
| /projects/qr-ordering-digital-system | /en/work/qr-ordering-digital-system | 301 |
| /projects/dubai-sky-taxi | /en/work/dubai-sky-taxi | 301 |
| /projects/apex-driveos | /en/work/apex-driveos | 301 |
| /projects/albatographia | /en/work/albatographia | 301 |
| The other 19 /projects/[slug] pages | /en/work | 301, each listed individually |
| /products/showroom-garage-crm | /en/products/crm | 301 (owner decision, Sprint 39) |
| /resume/resume.pdf | 410 Gone | app/resume/resume.pdf/route.ts (owner decision, Sprint 39) |
| /api/revalidate | replaced by the company Sanity webhook | docs/LAUNCH.md, part 6 |

If another project becomes an approved case study, move its slug to PROJECTS_WITH_CASE_STUDY. If a published slug changes later, add a redirect from the old slug.

## Search engine settings
- SITE_INDEXING=false (default): every page is noindex and robots.txt does not announce the sitemap.
- SITE_INDEXING=true: set only on the live site at launch, together with NEXT_PUBLIC_SITE_URL=https://ajixtech.com. Both are read at build time, so a new deployment is needed. Online builds with another address stop (src/config/deployment.ts).
- /sitemap.xml lists published, indexable pages only.

## Still to do before the domain moves
- Compare the URL map with the pages Google knows (Search Console) and with projects that existed only in the old portfolio's Sanity; add missing redirects.
- Write down the current DNS records and the hosting project of the portfolio (docs/LAUNCH.md, part 5).
- Keep the Search Console domain property. Do not mix the new analytics with portfolio data.