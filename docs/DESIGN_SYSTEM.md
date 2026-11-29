# Design system — preserve source visual identity
Source: app/globals.css, app/layout.tsx and src/components in original main branch. Confirm exact current values after cloning; do not redesign.

| Token | Dark | Light |
|---|---|---|
| background | #01040e | #fbfbfd |
| card | #050d24 | #ffffff |
| border | #0f1d3d | #e4e7ef |
| foreground | #ffffff | #000614 |
| muted | #94a3b8 | #5a6478 |
| primary | #2563eb | #2563eb |
| cyan | #22d3ee | #22d3ee |
| violet | #4f46e5 | #4f46e5 |
| purple | #a855f7 | #a855f7 |
| ring | #22d3ee | #2563eb |
| eyebrow | #22d3ee | #2563eb |

Primary gradient: linear-gradient(226deg,#22d3ee 4.46%,#2563eb 54.55%,#4f46e5 95.54%). Radius: 8/12/20/28px. Current English fonts: Amiri heading, Public Sans body. Arabic: Amiri heading, IBM Plex Sans Arabic proposed body; check glyph coverage and loading. Do not silently change fonts. Reuse current logo assets, glass floating navbar, orbit, glow, spotlight, grid, gradient cards, bento, footer wordmark and section rhythm. Adapt content and layout density for B2B. No generated visual assets presented as real product screenshots.

Existing reusable candidates: Button, Input, Field, Select, Textarea, Dialog, StatCard, Section, SectionHeader, CTASection, SpotlightCard, GradientText, GridBackground, MotionProvider, ConsentProvider, ProjectCard, case-study renderer, product template, responsive Navbar/Footer. Audit dependencies before extraction. Prefer semantic tokens rather than inline hex. Theme must be global (existing route-group theme lock must be replaced), default system with explicit switch. Preserve focus, contrast, target sizes, keyboard, reduced motion and mobile performance. Use logical direction properties and selectively mirror directional icons; logos/numbers/product screenshots do not mirror. Avoid motion-only communication. Test EN/AR x light/dark x mobile/desktop.
