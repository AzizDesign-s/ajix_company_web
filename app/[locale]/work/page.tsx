import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { WorkExplorer, type WorkItem } from '@/components/sections/work/workExplorer';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { staticRoutes } from '@/config/routes';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getAllCaseStudies } from '@/lib/content/caseStudies';
import { buildPageMetadata } from '@/lib/seo/metadata';

type WorkPageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'WorkPage' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.work,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

// Work archive (Sprint 26): approved case studies with service and industry
// filters. Static page; filtering runs in the browser.
export default async function WorkPage({ params }: WorkPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('WorkPage');
  const n = await getTranslations('Navigation');
  const i = await getTranslations('Industries');
  const caseStudies = await getAllCaseStudies(locale);

  const items: WorkItem[] = caseStudies.map((item) => ({
    slug: item.slug,
    href: item.href,
    title: item.title,
    titleLang: item.titleLang,
    summary: item.summary,
    cover: item.cover,
    tags: [
      ...item.services.map((service) => service.title),
      ...item.industries.map((industry) => i(`items.${industry.key}.title`)),
    ],
    serviceSlugs: item.services.map((service) => service.slug),
    industryKeys: item.industries.map((industry) => industry.key),
  }));

  const serviceOptions = [
    ...new Map(
      caseStudies.flatMap((item) => item.services).map((service) => [service.slug, service.title]),
    ),
  ].map(([value, label]) => ({ value, label }));

  const industryOptions = [
    ...new Set(caseStudies.flatMap((item) => item.industries.map((industry) => industry.key))),
  ].map((key) => ({ value: key, label: i(`items.${key}.title`) }));

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('work') }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        englishOnly={caseStudies.some((item) => Boolean(item.lang))}
        description={t('description')}
      />

      <Section labelledBy="work-list-title" className="items-stretch pt-0">
        <h2 id="work-list-title" className="sr-only">
          {t('listTitle')}
        </h2>
        {items.length === 0 ? (
          <div className="border-border flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center">
            <p className="font-heading text-foreground text-xl font-semibold">{t('emptyAll')}</p>
            <p className="text-muted text-sm">{t('emptyAllText')}</p>
          </div>
        ) : (
          <WorkExplorer
            items={items}
            serviceOptions={serviceOptions}
            industryOptions={industryOptions}
          />
        )}
      </Section>

      <ContactCta />
    </main>
  );
}
