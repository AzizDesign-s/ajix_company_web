# AjiX Technologies — Figma-to-production redesign protocol

Status: planned; activate only after all original development phases and sprints are explicitly approved. This addendum does not replace the original project scope.

## Authority and scope
The owner is the sole design authority. Approved Figma frames and supplied assets govern visual implementation; the existing repository governs working functionality and architecture. Preserve existing design tokens, colors, fonts, reusable components, routes, CMS schemas, APIs, lead capture, quote/demo forms, downloads, analytics, SEO, accessibility and English/Arabic RTL. Raise conflicts before coding. Never invent assets or silently alter designs.

## Proposed sprint sequence
- RD-00: baseline audit, route inventory, Figma access, clean build and backup branch.
- RD-01: Home (including shared header/footer where approved).
- RD-02: About.
- RD-03–04: Services listing and detail template.
- RD-05–06: Products listing and detail template.
- RD-07–08: Case studies listing and detail template.
- RD-09–10: Careers listing, detail and application.
- RD-11–12: Blog listing and article template.
- RD-13: Contact.
- RD-14: Quote and demo requests.
- RD-15: Company profile and brochure downloads.
- RD-16: Legal, FAQ and system states.
- RD-17: AI character and advanced interactions.
- RD-18: English/Arabic and responsive verification.
- RD-19: Final regression, visual QA and release readiness.
Reconcile this proposed sequence with actual routes and obtain owner approval. Dynamic routes use reusable templates.

## Page handoff
Request only the current page's Figma node link, approved desktop/mobile frames, tablet behavior if needed, interaction references, original image/SVG assets, fonts and licensing, and missing loading/error/empty states. Inspect using authorized Figma integration if available. If inaccessible, request exported frames, assets and Dev Mode measurements. Never claim to have inspected inaccessible designs. Keep private files private; never request credentials in chat.

## Implementation loop
1. Verify current branch, relevant source files, package scripts and existing functionality. If repository access fails, ask for relevant files.
2. Analyze Figma dimensions, typography, colors, grids, spacing, assets, effects, responsive behavior and component mapping. Identify shared-component impact and ask questions before implementation.
3. Deliver complete contents of every changed/new text source file in chat, exact paths, asset placement instructions, dependency commands only if necessary, and beginner-friendly VS Code steps. No ellipses, partial snippets, automated file edits, commits or pushes. Binary assets are supplied by owner or exported from authorized Figma access; do not pretend code can recreate them exactly. If output is long, split into numbered batches for the same page.
4. Preserve existing stack and package manager; follow current TypeScript, Tailwind, ESLint and Prettier configuration. Avoid unrelated refactors and new dependencies without approval.
5. Provide actual repository-specific lint, typecheck, build and test commands; distinguish executed checks from checks the owner must run. Compare screenshots at supplied viewport sizes; check typography, cropping, spacing, interactions, keyboard navigation, contrast, reduced motion, RTL, forms and CMS data. No claims of pixel perfection or passing tests without evidence.
6. Wait for owner feedback and explicit approval. Fix only the current page until approved. Request the next page's Figma link only after approval. Never begin the next page automatically.

## AI character handoff
Request the approved character reference and original assets (PNG/WebP/SVG, video, Lottie/Rive or 3D model as appropriate), dimensions, placement, animation states, pointer/touch behavior and mobile fallback. Preserve character identity and appearance. Ask before choosing animation technology or generating replacements. Use lazy loading and reduced-motion fallback. Character visuals do not authorize a functional AI chatbot, voice or backend integration; those require separate approval. If character appears in an earlier page, use approved assets or an explicitly approved temporary slot.

## Completion record
For each sprint record page, route, Figma node/version, files changed, assets, checks performed, outstanding issues, owner approval and next page. Statuses: Not started / Awaiting design / Clarification / Code delivered / Testing / Revision / Approved. Code delivered is not completion. Owner performs git commits and pushes. Final release requires explicit approval, successful production build, regression checks, visual signoff and rollback plan.
