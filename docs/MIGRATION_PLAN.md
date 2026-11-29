# Domain migration plan (ajixtech.com)

Fact (confirmed 2026-11-29): ajixtech.com currently serves the personal portfolio (reference repo ajix_tech_web). The company site replaces it at launch (Sprint 44, explicit approval required). Redirects are implemented and tested in Sprint 39; nothing changes on the live domain before then.

## Legacy URL map
| Old URL | New behaviour | How |
|---|---|---|
| / | /en or /ar by browser language | proxy.ts (automatic) |
| /about | /en/about (company About) | proxy.ts (automatic) |
| /contact | /en/contact | proxy.ts (automatic) |
| /projects | /en/work | 301 in next.config redirects |
| /projects/[slug] | /en/work/[slug] only if that case study is approved and published; otherwise /en/work | individual 301s, no blanket rule |
| /products/[slug] | /en/products/[slug] if the same product exists; otherwise /en/products | individual 301s |
| /resume/resume.pdf | 410 Gone or moved to the portfolio's new home | decide before Sprint 39 |
| /api/revalidate | replaced by the company Sanity webhook | see below |

Slug inventory: taken from the reference repo's src/data/project.ts and src/data/product.ts at f930ce2 during Sprint 39.

## Launch-day checklist items
- Disable or repoint the old portfolio Sanity webhook that targets ajixtech.com/api/revalidate.
- Keep the Search Console domain property; submit the new sitemap.
- New analytics configuration in Sprint 41; do not mix with portfolio data.
- Decide where the personal portfolio lives after launch (separate domain/subdomain) so old links have a destination.
- Test every redirect (status code and target) before DNS/project switch; prepare rollback.