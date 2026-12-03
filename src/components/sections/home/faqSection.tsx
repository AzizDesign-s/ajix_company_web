import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { FaqList } from '@/components/shared/faqList';
import { JsonLd } from '@/components/shared/jsonLd';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { serviceSlugs } from '@/config/catalog';
import { ctaLinks } from '@/config/cta';
import { dynamicRoutes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { faqData } from '@/lib/seo/structuredData';

const TITLE_ID = 'home-faq-title';

// Confirmed homepage FAQ (Sprint 16).
const FAQ_KEYS = ['whatWeDo', 'quote', 'appointment', 'languages', 'customSoftware'] as const;

const linkClasses =
  'text-eyebrow focus-visible:ring-ring rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none';

const keepText = (chunks: string) => chunks;

export function FaqSection() {
  const t = useTranslations('Home.faq');

  // Tags used inside answers (messages/*.json). Unused tags are ignored.
  const richValues = {
    email: siteConfig.contactEmail,
    quote: (chunks: ReactNode) => (
      <Link href={ctaLinks.getQuote} className={linkClasses}>
        {chunks}
      </Link>
    ),
    mail: (chunks: ReactNode) => (
      <a href={`mailto:${siteConfig.contactEmail}`} dir="ltr" className={linkClasses}>
        {chunks}
      </a>
    ),
    booking: (chunks: ReactNode) => (
      <Link href={ctaLinks.bookAppointment} className={linkClasses}>
        {chunks}
      </Link>
    ),
    service: (chunks: ReactNode) => (
      <Link href={dynamicRoutes.service(serviceSlugs.customSoftware)} className={linkClasses}>
        {chunks}
      </Link>
    ),
  };

  // The same answers without links, for structured data.
  const plainValues = {
    email: siteConfig.contactEmail,
    quote: keepText,
    mail: keepText,
    booking: keepText,
    service: keepText,
  };

  const items = FAQ_KEYS.map((key) => ({
    id: key,
    question: t(`items.${key}.question`),
    answer: t.rich(`items.${key}.answer`, richValues),
  }));
  const plainItems = FAQ_KEYS.map((key) => ({
    question: t(`items.${key}.question`),
    answer: t.markup(`items.${key}.answer`, plainValues),
  }));

  return (
    <Section labelledBy={TITLE_ID}>
      <JsonLd data={faqData(plainItems)} />
      <SectionHeader
        titleId={TITLE_ID}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        align="center"
      />
      <FaqList items={items} className="mt-12" />
    </Section>
  );
}
