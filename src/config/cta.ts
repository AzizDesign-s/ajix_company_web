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

interface QuoteContext {
  /** Service slug to preselect in the contact form (Sprint 33). */
  service?: string;
  /** Product slug to preselect in the contact form (Sprint 33). */
  product?: string;
}

// Contextual quote link (Sprint 20). Query contract read by the contact
// form: ?service=<service-slug> or ?product=<product-slug>.
export function quoteLinkFor(context: QuoteContext = {}): string {
  const params = new URLSearchParams();
  if (context.service) params.set('service', context.service);
  if (context.product) params.set('product', context.product);
  const query = params.toString();
  return query ? `${ctaLinks.getQuote}?${query}` : ctaLinks.getQuote;
}
