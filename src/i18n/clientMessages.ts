import type { Messages } from 'next-intl';

// Texts used by components that run in the browser (Sprint 43). All other
// texts stay on the server, so pages are smaller. Add a namespace here when a
// 'use client' component, or a component it imports, starts using it;
// tests/e2e/launchQuality.spec.ts checks this list.
export const CLIENT_NAMESPACES = [
  'Common',
  'Navigation',
  'MegaMenu',
  'Search',
  'Language',
  'Theme',
  'Footer',
  'Consent',
  'Forms',
  'Legal',
  'ErrorPage',
  'WorkPage',
  'CareersPage',
  'InsightsPage',
  'ProductCta',
  'ProductDemo',
  'BookingPage',
  'ContactForm',
  'ApplicationForm',
] as const satisfies readonly (keyof Messages)[];

export function pickClientMessages(messages: Messages): Partial<Messages> {
  const picked: Partial<Messages> = {};
  for (const name of CLIENT_NAMESPACES) Object.assign(picked, { [name]: messages[name] });
  return picked;
}
