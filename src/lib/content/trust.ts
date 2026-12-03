import { samplesEnabled } from '@/config/deployment';
import { trustPlaceholders } from '@/content/trustPlaceholders';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import { getContent } from '@/lib/content/source';

export interface TestimonialView {
  id: string;
  quote: string;
  personName: string;
  personRole?: string;
  companyName?: string;
}

export interface ClientLogoView {
  id: string;
  companyName: string;
  src: string;
  width: number;
  height: number;
}

export interface TrustContent {
  testimonials: TestimonialView[];
  logos: ClientLogoView[];
  /** Labelled placeholders, only while no approved items exist. */
  testimonialPlaceholders: number;
  logoPlaceholders: number;
}

export async function getTrustContent(locale: Locale): Promise<TrustContent> {
  const { testimonials, clientLogos } = await getContent();

  const approvedTestimonials = testimonials
    .filter((item) => item.consentConfirmed)
    .map((item) => ({
      id: item._id,
      quote: localize(item.quote, locale) ?? item.quote.en,
      personName: item.personName,
      personRole: item.personRole
        ? (localize(item.personRole, locale) ?? item.personRole.en)
        : undefined,
      companyName: item.companyName ?? undefined,
    }));

  const approvedLogos = [...clientLogos]
    .filter((item) => item.consentConfirmed && Boolean(item.logoRef))
    .sort((a, b) => a.order - b.order)
    .map((item) => ({
      id: item._id,
      companyName: item.companyName,
      src: item.logoRef,
      width: item.width,
      height: item.height,
    }));

  return {
    testimonials: approvedTestimonials,
    logos: approvedLogos,
    testimonialPlaceholders:
      approvedTestimonials.length > 0 || !samplesEnabled ? 0 : trustPlaceholders.testimonials,
    logoPlaceholders: approvedLogos.length > 0 || !samplesEnabled ? 0 : trustPlaceholders.logos,
  };
}
