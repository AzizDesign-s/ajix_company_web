import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { CaseStudyCard } from '@/components/sections/work/caseStudyCard';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { Reveal } from '@/components/shared/reveal';
import { RichText } from '@/components/shared/richText';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { quoteLinkFor } from '@/config/cta';
import { dynamicRoutes, staticRoutes } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/params';
import {
  getAllCaseStudies,
  getCaseStudyBySlug,
  getCaseStudySlugs,
} from '@/lib/content/caseStudies';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { rtlMirror } from '@/lib/utils/direction';
import { ContentText } from '@/components/shared/contentText';

type CaseStudyPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

// Only approved case studies exist; any other slug is a 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getCaseStudySlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const item = await getCaseStudyBySlug(slug, locale);
  if (!item) return {};
  return buildPageMetadata({
    locale,
    path: dynamicRoutes.caseStudy(item.slug),
    title: item.title,
    description: item.summary,
    seo: item.seo,
  });
}

const linkClasses =
  'text-eyebrow focus-visible:ring-ring rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none';

// Verified case study template (Sprint 26). Overview and outcomes render
// only with approved/verified content.
export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const { slug } = await params;
  const item = await getCaseStudyBySlug(slug, locale);
  if (!item) notFound();

  const t = await getTranslations('CaseStudy');
  const w = await getTranslations('WorkPage');
  const n = await getTranslations('Navigation');
  const i = await getTranslations('Industries');
  const others = (await getAllCaseStudies(locale))
    .filter((entry) => entry.slug !== item.slug)
    .slice(0, 3);
  const quoteHref = quoteLinkFor({ service: item.services[0]?.slug });

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('work'), href: staticRoutes.work }, { label: item.title }]}
        eyebrow={t('eyebrow')}
        title={item.title}
        englishOnly={Boolean(item.lang)}
        description={item.summary}
        actions={
          <Button
            variant="gradient"
            size="md"
            href={quoteHref}
            icon={<ArrowUpRight size={16} aria-hidden="true" className={rtlMirror} />}
          >
            {n('getQuote')}
          </Button>
        }
      />

      <Section labelledBy="case-details-title" className="items-stretch pt-0">
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-start">
          <Image
            src={item.cover.src}
            alt={item.cover.alt}
            width={item.cover.width}
            height={item.cover.height}
            sizes="(min-width: 1024px) 66vw, 100vw"
            preload
            className="border-border aspect-520/213 h-auto w-full rounded-2xl border object-cover"
          />
          <aside
            aria-labelledby="case-details-title"
            className="border-border bg-card shadow-card flex flex-col gap-5 rounded-2xl border p-6"
          >
            <h2
              id="case-details-title"
              className="font-heading text-foreground text-xl font-semibold"
            >
              {t('details')}
            </h2>
            <div>
              <h3 className="text-muted text-xs font-semibold tracking-widest uppercase">
                {t('services')}
              </h3>
              <ul className="mt-2 flex flex-col gap-1 text-sm">
                {item.services.map((service) => (
                  <li key={service.id}>
                    <Link href={service.href} className={linkClasses}>
                      <ContentText>{service.title}</ContentText>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {item.industries.length > 0 && (
              <div>
                <h3 className="text-muted text-xs font-semibold tracking-widest uppercase">
                  {t('industry')}
                </h3>
                <ul className="mt-2 flex flex-col gap-1 text-sm">
                  {item.industries.map((industry) => (
                    <li key={industry.key}>
                      <Link href={industry.href} className={linkClasses}>
                        {i(`items.${industry.key}.title`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </Section>

      {item.body.length > 0 && (
        <Section labelledBy="case-overview-title" className="items-stretch">
          <SectionHeader titleId="case-overview-title" title={t('overview')} />
          <RichText blocks={item.body} className="mt-8 max-w-3xl" />
        </Section>
      )}

      {item.outcomes.length > 0 && (
        <Section labelledBy="case-outcomes-title" className="items-stretch">
          <SectionHeader titleId="case-outcomes-title" title={t('outcomes')} />
          <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {item.outcomes.map((outcome) => (
              <div key={outcome.key} className="border-border bg-card rounded-2xl border p-6">
                <dt className="text-muted text-sm">
                  <ContentText>{outcome.label}</ContentText>
                </dt>
                <dd className="font-heading text-foreground mt-1 text-2xl font-bold">
                  {outcome.value}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {others.length > 0 && (
        <Section labelledBy="case-more-title">
          <SectionHeader titleId="case-more-title" title={t('more')} />
          <Reveal className="reveal-stagger mt-10 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
            {others.map((other, index) => (
              <div key={other.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
                <CaseStudyCard
                  readLabel={w('read')}
                  item={{
                    slug: other.slug,
                    href: other.href,
                    title: other.title,
                    titleLang: other.titleLang,
                    summary: other.summary,
                    cover: other.cover,
                    tags: other.services.map((service) => service.title),
                  }}
                />
              </div>
            ))}
          </Reveal>
        </Section>
      )}

      <ContactCta quoteHref={quoteHref} />
    </main>
  );
}
