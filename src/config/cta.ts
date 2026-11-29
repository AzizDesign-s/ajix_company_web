import { siteConfig } from '@/config/site';
import { staticRoutes } from '@/config/routes';

// Global CTA conventions (Sprint 11):
// - Primary (gradient button): "Get a Quote" → contact page.
// - Secondary (surface button): "Book Appointment" or "Request a Demo" →
//   appointment page.
// - At most one gradient button per section.
export const ctaLinks = {
  getQuote: staticRoutes.contact,
  bookAppointment: staticRoutes.bookAppointment,
  requestDemo: staticRoutes.bookAppointment,
} as const;

interface CtaContext {
  /** Service slug to preselect. */
  service?: string;
  /** Product slug to preselect. */
  product?: string;
}

function withContext(base: string, context: CtaContext): string {
  const params = new URLSearchParams();
  if (context.service) params.set('service', context.service);
  if (context.product) params.set('product', context.product);
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

// Contextual quote link (Sprint 20). Read by the contact form (Sprint 33):
// ?service=<service-slug> or ?product=<product-slug>.
export function quoteLinkFor(context: CtaContext = {}): string {
  return withContext(ctaLinks.getQuote, context);
}

// Contextual booking / demo link (Sprint 24). Read by the appointment page
// (Sprint 35) to choose the event type: ?product=<product-slug>.
export function bookingLinkFor(context: CtaContext = {}): string {
  return withContext(ctaLinks.bookAppointment, context);
}

// Interim job application by email (owner decision, Sprint 29). Replaced by
// the secure application form with private resume storage in Sprint 30.
export function jobApplicationEmailLink(subject: string): string {
  return `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(subject)}`;
}
