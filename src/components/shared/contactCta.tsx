import { useTranslations } from 'next-intl';
import { CTASection } from '@/components/shared/ctaSection';
import { ctaLinks } from '@/config/cta';

interface ContactCtaProps {
  className?: string;
  /** Contextual quote link, e.g. quoteLinkFor({ service: slug }). */
  quoteHref?: string;
}

// Standard site-wide CTA band: Get a Quote (primary) + Book Appointment
// (secondary). Place it as the last section of a page, above the footer.
export function ContactCta({ className, quoteHref = ctaLinks.getQuote }: ContactCtaProps) {
  const t = useTranslations('Cta');
  const n = useTranslations('Navigation');

  return (
    <CTASection
      className={className}
      eyebrow={t('eyebrow')}
      title={t('title')}
      description={t('description')}
      primary={{ label: n('getQuote'), href: quoteHref }}
      secondary={{ label: n('bookAppointment'), href: ctaLinks.bookAppointment }}
    />
  );
}
