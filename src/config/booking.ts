import { productSlugs } from '@/config/catalog';

// Booking (Sprint 35): one free Calendly event for consultations and
// product preview demos. The topic travels as a UTM tag so bookings can be
// told apart in Calendly.

export const BOOKING_TOPICS = ['consultation', 'crmDemo', 'hrmsDemo'] as const;
export type BookingTopic = (typeof BOOKING_TOPICS)[number];

/** Must match the Calendly event length configured by the owner. */
export const BOOKING_DURATION_MINUTES = 30;

const CALENDLY_LINK = /^https:\/\/calendly\.com\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)?\/?$/;

/** The configured public Calendly link, or null when missing/invalid. */
export function getBookingUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_BOOKING_URL?.trim();
  return value && CALENDLY_LINK.test(value) ? value.replace(/\/$/, '') : null;
}

export function isBookingTopic(value: unknown): value is BookingTopic {
  return typeof value === 'string' && (BOOKING_TOPICS as readonly string[]).includes(value);
}

const TOPIC_BY_PRODUCT: Record<string, BookingTopic> = {
  [productSlugs.crm]: 'crmDemo',
  [productSlugs.hrms]: 'hrmsDemo',
};

export function topicForProduct(slug: string | undefined): BookingTopic | undefined {
  return slug ? TOPIC_BY_PRODUCT[slug] : undefined;
}

/**
 * Calendly link with tracking tags. With embedDomain it is the inline embed
 * URL (Calendly's iframe format), otherwise the normal new-tab link.
 */
export function calendlyUrl(
  base: string,
  topic: BookingTopic,
  options: { embedDomain?: string } = {},
): string {
  const url = new URL(base);
  url.searchParams.set('utm_source', 'ajixtech.com');
  url.searchParams.set('utm_medium', 'website');
  url.searchParams.set('utm_campaign', 'booking');
  url.searchParams.set('utm_content', topic);
  if (options.embedDomain) {
    url.searchParams.set('embed_domain', options.embedDomain);
    url.searchParams.set('embed_type', 'Inline');
  }
  return url.toString();
}
