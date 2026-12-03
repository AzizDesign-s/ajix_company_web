# Accessibility checks

Target: WCAG 2.2 AA. Automated tests (tests/e2e/matrix.spec.ts and the axe checks in other specs) find only part of the problems. Repeat the manual checks below before launch and after larger design changes.

## Covered automatically
- Every page type in English and Arabic, dark and light, desktop and mobile: axe WCAG rules, language, direction, theme, one main heading, no console errors.
- All text and controls stay on screen at 320, 640, 768, 1024 and 1440 pixels (320 = 400% zoom, 640 = 200% zoom of a 1280 pixel window).
- Keyboard: focus ring, focus never hidden behind the navbar, skip link, menus, dialogs, mobile menu, CRM illustration.
- Contact form errors in both languages and themes. Reduced motion.

## Accepted exceptions (owner decision, Sprint 42)
- Gradient buttons: white text on #60a5fa to #2563eb is about 2.5:1 at the light corner and 3.6:1 in the middle (AA needs 4.5:1).
- Solid blue buttons: the light blue hover colour #60a5fa gives white text about 2.5:1.
- Homepage fact cards in the light theme keep the cyan to blue gradient text (cyan on white is about 1.8:1; large text needs 3:1).
- Because of these, do not claim full WCAG 2.2 AA conformance in public text.

Automated tools cannot measure text on gradients or hover colours, so green tests do not cover these points.

## Manual checks
Record the date, browser and result for each line.

### Keyboard (no mouse)
- [ ] Tab through Home, CRM, Contact and one job page: the order follows the reading order and the focus ring is always visible.
- [ ] Services and Products menus: Enter opens, Tab moves inside, Escape closes and returns to the button.
- [ ] Theme menu: arrow keys, Enter, Escape. Search: Ctrl+K opens, Escape closes.
- [ ] Contact form: submit it empty. Focus goes to the first wrong field.
- [ ] Contact enquiry types and booking topics change with the arrow keys.

### Screen reader (Windows: NVDA, free; iPhone: VoiceOver; Android: TalkBack)
- [ ] Headings and landmarks describe the page.
- [ ] Contact form: each field says its name, "required" where needed, and its error.
- [ ] After sending an enquiry, the confirmation is read out.
- [ ] CRM illustration: moving a deal is announced.
- [ ] Arabic pages use an Arabic voice; English names inside them are read in English.

### Zoom and phones
- [ ] Browser zoom 200% and 400%: nothing is cut off or overlaps.
- [ ] A real phone in portrait and landscape, English and Arabic.
- [ ] Comparison table on a phone: scrolls sideways inside its own box.

### Arabic (right to left)
- [ ] Arrows point in the reading direction; the mobile menu opens from the left.
- [ ] Email addresses, phone numbers and prices read correctly inside Arabic text.

### Themes and motion
- [ ] Light, dark and system on Home, Contact and CRM.
- [ ] Windows Settings > Accessibility > Visual effects > Animation effects off: the page appears at once, without movement.