import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { ProcessSection } from '@/components/sections/home/processSection';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { Reveal } from '@/components/shared/reveal';
import { staticRoutes } from '@/config/routes';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getAllServices } from '@/lib/content/services';
import { buildPageMetadata } from '@/lib/seo/metadata';

type ServicesPageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: ServicesPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'ServicesPage' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.services,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function ServicesPage({ params }: ServicesPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('ServicesPage');
  const n = await getTranslations('Navigation');
  const services = await getAllServices(locale);

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('services') }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        englishOnly={services.some((item) => Boolean(item.lang))}
      />

      <Section labelledBy="services-list-title" className="pt-0">
        <h2 id="services-list-title" className="sr-only">
          {t('listTitle')}
        </h2>
        <Reveal className="reveal-stagger grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <div key={service.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
              <OfferingCard
                index={index}
                icon={service.icon}
                title={service.title}
                description={service.summary}
                href={service.href}
                linkLabel={t('explore')}
              />
            </div>
          ))}
        </Reveal>
      </Section>

      <ProcessSection />
      <ContactCta />
    </main>
  );
}
