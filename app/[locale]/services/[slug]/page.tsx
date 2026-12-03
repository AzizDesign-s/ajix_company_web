import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight, BriefcaseBusiness } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { ServiceDeliverables } from '@/components/sections/services/serviceDeliverables';
import { ServiceSteps } from '@/components/sections/services/serviceSteps';
import { ContactCta } from '@/components/shared/contactCta';
import { FaqList } from '@/components/shared/faqList';
import { JsonLd } from '@/components/shared/jsonLd';
import { PageHeader } from '@/components/shared/pageHeader';
import { Reveal } from '@/components/shared/reveal';
import { RichText } from '@/components/shared/richText';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { ctaLinks, quoteLinkFor } from '@/config/cta';
import { dynamicRoutes, staticRoutes } from '@/config/routes';
import { resolveLocale } from '@/i18n/params';
import { plainText } from '@/lib/content/plainText';
import { getAllServices, getServiceBySlug, getServiceSlugs } from '@/lib/content/services';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqData, serviceData } from '@/lib/seo/structuredData';
import { rtlMirror } from '@/lib/utils/direction';

type ServicePageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

// Only the confirmed services exist; any other slug is a 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getServiceSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const service = await getServiceBySlug(slug, locale);
  if (!service) return {};
  return buildPageMetadata({
    locale,
    path: dynamicRoutes.service(service.slug),
    title: service.title,
    description: service.summary,
    seo: service.seo,
  });
}

// Service detail template. Optional sections render only when the service
// has that content; quote links carry the service (?service=<slug>).
export default async function ServicePage({ params }: ServicePageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const { slug } = await params;
  const service = await getServiceBySlug(slug, locale);
  if (!service) notFound();

  const t = await getTranslations('ServiceDetail');
  const n = await getTranslations('Navigation');
  const related = (await getAllServices(locale)).filter((item) => item.slug !== service.slug);
  const quoteHref = quoteLinkFor({ service: service.slug });

  return (
    <main id="main-content">
      <JsonLd data={serviceData(service, locale)} />
      <PageHeader
        breadcrumbs={[
          { label: n('services'), href: staticRoutes.services },
          { label: service.title },
        ]}
        eyebrow={t('eyebrow')}
        title={service.title}
        englishOnly={Boolean(service.lang)}
        description={service.summary}
        icon={service.icon}
        actions={
          <>
            <Button
              variant="gradient"
              size="md"
              href={quoteHref}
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

      {service.body.length > 0 && (
        <Section labelledBy="service-overview-title" className="items-stretch">
          <SectionHeader titleId="service-overview-title" title={t('overview')} />
          <RichText blocks={service.body} className="mt-8 max-w-3xl" />
        </Section>
      )}

      {service.deliverables.length > 0 && (
        <ServiceDeliverables title={t('deliverables')} items={service.deliverables} />
      )}

      {service.processSteps.length > 0 && (
        <ServiceSteps title={t('process')} steps={service.processSteps} />
      )}

      {service.relatedWork.length > 0 && (
        <Section labelledBy="service-work-title">
          <SectionHeader titleId="service-work-title" title={t('relatedWork')} />
          <Reveal className="reveal-stagger mt-10 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
            {service.relatedWork.map((item, index) => (
              <div key={item.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
                <OfferingCard
                  index={index}
                  icon={BriefcaseBusiness}
                  title={item.title}
                  description={item.summary}
                  href={item.href}
                  linkLabel={t('readCaseStudy')}
                />
              </div>
            ))}
          </Reveal>
        </Section>
      )}

      {service.faqs.length > 0 && (
        <Section labelledBy="service-faq-title">
          <JsonLd
            data={faqData(
              service.faqs.map((faq) => ({
                question: faq.question,
                answer: plainText(faq.answer),
              })),
            )}
          />
          <SectionHeader
            titleId="service-faq-title"
            title={t('faq', { service: service.title })}
            align="center"
          />
          <FaqList
            className="mt-12"
            items={service.faqs.map((faq) => ({
              id: faq.id,
              question: faq.question,
              answer: <RichText blocks={faq.answer} />,
            }))}
          />
        </Section>
      )}

      <Section labelledBy="service-related-title">
        <SectionHeader titleId="service-related-title" title={t('related')} />
        <Reveal className="reveal-stagger mt-10 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-4">
          {related.map((item, index) => (
            <div key={item.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
              <OfferingCard
                index={index}
                icon={item.icon}
                title={item.title}
                description={item.summary}
                href={item.href}
                linkLabel={t('explore')}
              />
            </div>
          ))}
        </Reveal>
      </Section>

      <ContactCta quoteHref={quoteHref} />
    </main>
  );
}
