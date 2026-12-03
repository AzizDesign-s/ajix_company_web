# Dependency inventory and review

Reviewed 2026-11-29. Add a dependency only in the sprint that needs it, record it here, and prefer reuse over new packages.

## Runtime
| Package | Version | Purpose | Added |
|---|---|---|---|
| next | 16.4.6 (pinned) | Framework (npm latest on 2026-11-29; matches reference) | 02 |
| react, react-dom | 19.2.4 (pinned) | UI runtime; 19.3.1 exists, upgrade only with a reason | 02 |
| next-intl | ^4.16.2 | Locale routing and messages (peer supports next ^16) | 03 |
| server-only | ^0.0.1 | Build-time guard for private server code | 03 |
| clsx | ^2.1.1 | Conditional class names (cn helper) | 05 |
| tailwind-merge | ^3.6.0 | Tailwind class conflict resolution (cn helper) | 05 |
| class-variance-authority | ^0.7.1 | Button variants | 06 |
| lucide-react | ^1.24.0 | Icons (canonical names only, e.g. CircleCheck) | 06 |

Fonts (next/font/google, self-hosted at build): Amiri (latin + arabic), Public Sans (latin), IBM Plex Sans Arabic (arabic). Arabic faces are not preloaded.

## Development
| Package | Version | Purpose |
|---|---|---|
| typescript | ^5 | Type checking (strict) |
| tailwindcss, @tailwindcss/postcss | ^4 | Styling |
| eslint, eslint-config-next (16.4.6), eslint-config-prettier | ^9 / pinned / ^10 | Linting |
| prettier, prettier-plugin-tailwindcss | ^3.9 / ^0.8 | Formatting |
| @playwright/test, @axe-core/playwright | ^1.65 / ^4.14 | E2E and accessibility tests |
| husky, lint-staged | ^9 / ^16 | Pre-commit checks |
| @types/node (^22), @types/react, @types/react-dom (^19) | — | Types |

## Planned (added only in their sprint, versions verified then)
- 07: theme provider (next-themes or a small custom provider; compatibility checked then).
- 12 or 13: framer-motion (section reveals, page transitions) if CSS is insufficient.
- 33–34: zod, resend; private data store (provider approval required).
- 36: bot protection and persistent rate limiting (provider approval required).
- 37: @sanity/client, @sanity/image-url, @portabletext/react, groq, @sanity/webhook; standalone studio/ package and a new company Sanity project.
- 41: no packages added. Google Analytics, Microsoft Clarity and Meta Pixel load from their own servers after consent (src/lib/analytics/runtime.ts). Hosting monitoring waits for the hosting decision.
- 43: no packages added. Error alerts use the existing Resend account; backups use Node.js encryption (AES-256-GCM, scrypt). Sentry was not chosen.
- 44: no packages added. Node.js fixed to version 22 for local use and Vercel.

## Not carried over from the reference
react-icons (Lucide plus inline brand SVGs, decided in Sprint 11), three, @react-three/fiber, @react-three/drei, three-globe.

## Security review
- Sprint 04: npm audit reviewed by the user (output not shared in chat).
- Only .env.example is tracked; .env and .env*.local verified not served (tests/e2e/quality.spec.ts).
- X-Powered-By disabled. Security headers: src/config/securityHeaders.ts (Sprint 43). A new external service must be added there.
- Sprint 43: npm audit --omit=dev to be run by the user; output pending.
- Never run npm audit fix --force; review each advisory and upgrade deliberately.