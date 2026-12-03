import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { CaseStudyCard } from '@/components/sections/work/caseStudyCard';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { Reveal } from '@/components/shared/reveal';
import { RichText } from '@/components/shared/richText';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { SpotlightCard } from '@/components/shared/spotlightCard';
import { Button } from '@/components/ui/button';
import { ctaLinks } from '@/config/cta';
import { dynamicRoutes, staticRoutes } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/params';
import { getAllIndustries, getIndustryBySlug, getIndustrySlugs } from '@/lib/content/industries';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { rtlMirror } from '@/lib/utils/direction';
import { ContentText } from '@/components/shared/contentText';

type IndustryPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

// Only the confirmed industries exist; any other slug is a 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getIndustrySlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: IndustryPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const industry = await getIndustryBySlug(slug, locale);
  if (!industry) return {};
  return buildPageMetadata({
    locale,
    path: dynamicRoutes.industry(industry.slug),
    title: industry.title,
    description: industry.summary,
    seo: industry.seo,
  });
}

// Industry page (Sprint 27): approved overview, related offerings, case
// studies tagged with the industry (if any) and the other industries.
export default async function IndustryPage({ params }: IndustryPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const { slug } = await params;
  const industry = await getIndustryBySlug(slug, locale);
  if (!industry) notFound();

  const t = await getTranslations('IndustryDetail');
  const w = await getTranslations('WorkPage');
  const n = await getTranslations('Navigation');
  const others = (await getAllIndustries(locale)).filter((item) => item.slug !== industry.slug);

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[
          { label: n('industries'), href: staticRoutes.industries },
          { label: industry.title },
        ]}
        eyebrow={t('eyebrow')}
        title={industry.title}
        englishOnly={Boolean(industry.lang)}
        description={industry.summary}
        icon={industry.icon}
        actions={
          <>
            <Button
              variant="gradient"
              size="md"
              href={ctaLinks.getQuote}
              icon={<ArrowUpRight size={16} aria-hidden="true" className={rtlMirror} />}
            >
              {n('getQuote')}
            </Button>
            <Button variant="surface" size="md" href={ctaLinks.bookAppointment}>
              {n('bookAppointment')}
            </Button>
          </>
        }
      />

      {industry.body.length > 0 && (
        <Section labelledBy="industry-overview-title" className="items-stretch pt-0">
          <SectionHeader titleId="industry-overview-title" title={t('overview')} />
          <RichText blocks={industry.body} className="mt-8 max-w-3xl" />
        </Section>
      )}

      {industry.offerings.length > 0 && (
        <Section labelledBy="industry-help-title">
          <SectionHeader titleId="industry-help-title" title={t('help')} />
          <Reveal className="reveal-stagger mt-10 grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {industry.offerings.map((offering, index) => (
              <div key={offering.id} className="h-full" style={{ '--i': index } as CSSProperties}>
                <OfferingCard
                  index={index}
                  icon={offering.icon}
                  title={offering.title}
                  description={offering.summary}
                  href={offering.href}
                  linkLabel={t('explore')}
                />
              </div>
            ))}
          </Reveal>
        </Section>
      )}

      {industry.caseStudies.length > 0 && (
        <Section labelledBy="industry-work-title">
          <SectionHeader titleId="industry-work-title" title={t('work')} />
          <ul className="mt-10 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
            {industry.caseStudies.map((item) => (
              <li key={item.slug} className="h-full">
                <CaseStudyCard
                  readLabel={w('read')}
                  item={{
                    slug: item.slug,
                    href: item.href,
                    title: item.title,
                    titleLang: item.titleLang,
                    summary: item.summary,
                    cover: item.cover,
                    tags: item.services.map((service) => service.title),
                  }}
                />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section labelledBy="industry-others-title">
        <SectionHeader titleId="industry-others-title" title={t('others')} />
        <ul className="mt-10 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((other) => {
            const Icon = other.icon;
            return (
              <li key={other.slug} className="h-full">
                <Link
                  href={other.href}
                  className="focus-visible:ring-ring block h-full rounded-2xl focus-visible:ring-2 focus-visible:outline-none"
                >
                  <SpotlightCard className="p-6">
                    <span className="border-border bg-background text-eyebrow mb-4 flex h-11 w-11 items-center justify-center rounded-xl border">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <h3 className="font-heading text-foreground text-lg font-semibold">
                      <ContentText>{other.title}</ContentText>
                    </h3>
                    <p className="text-foreground/70 mt-2 text-sm leading-relaxed">
                      <ContentText>{other.summary}</ContentText>
                    </p>
                  </SpotlightCard>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      <ContactCta />
    </main>
  );
}
