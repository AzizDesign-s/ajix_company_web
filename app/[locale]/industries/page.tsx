import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { Reveal } from '@/components/shared/reveal';
import { staticRoutes } from '@/config/routes';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getAllIndustries } from '@/lib/content/industries';
import { buildPageMetadata } from '@/lib/seo/metadata';

type IndustriesPageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: IndustriesPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'IndustriesPage' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.industries,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function IndustriesPage({ params }: IndustriesPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('IndustriesPage');
  const n = await getTranslations('Navigation');
  const industries = await getAllIndustries(locale);

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('industries') }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        englishOnly={industries.some((item) => Boolean(item.lang))}
        description={t('description')}
      />

      <Section labelledBy="industries-list-title" className="pt-0">
        <h2 id="industries-list-title" className="sr-only">
          {t('listTitle')}
        </h2>
        <Reveal className="reveal-stagger grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((industry, index) => (
            <div key={industry.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
              <OfferingCard
                index={index}
                icon={industry.icon}
                title={industry.title}
                description={industry.summary}
                href={industry.href}
                linkLabel={t('explore')}
              />
            </div>
          ))}
        </Reveal>
      </Section>

      <ContactCta />
    </main>
  );
}
