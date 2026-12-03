import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowDown } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { ContactForm } from '@/components/sections/contact/contactForm';
import { PageHeader } from '@/components/shared/pageHeader';
import { RichText } from '@/components/shared/richText';
import { Button } from '@/components/ui/button';
import { bookingLinkFor } from '@/config/cta';
import { dynamicRoutes } from '@/config/routes';
import { resolveLocale } from '@/i18n/params';
import { getCampaignBySlug, getCampaignSlugs } from '@/lib/content/campaigns';
import { getAllProducts } from '@/lib/content/products';
import { getAllServices } from '@/lib/content/services';
import { buildPageMetadata } from '@/lib/seo/metadata';

// Rebuilt at most hourly, so campaigns start and end on time.
export const revalidate = 3600;

type CampaignPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

// Only running campaigns exist; any other slug is a 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getCampaignSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CampaignPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const campaign = await getCampaignBySlug(slug, locale);
  if (!campaign) return {};
  return buildPageMetadata({
    locale,
    path: dynamicRoutes.campaign(campaign.slug),
    title: campaign.title,
    description: campaign.summary,
    seo: campaign.seo,
  });
}

// Campaign landing page (Sprint 39): the offer plus the enquiry form with the
// campaign's service or product preselected. Not linked from the menus.
export default async function CampaignPage({ params }: CampaignPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const { slug } = await params;
  const campaign = await getCampaignBySlug(slug, locale);
  if (!campaign) notFound();

  const [n, services, products] = await Promise.all([
    getTranslations('Navigation'),
    getAllServices(locale),
    getAllProducts(locale),
  ]);

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: campaign.title }]}
        title={campaign.title}
        englishOnly={Boolean(campaign.lang)}
        description={campaign.summary}
        actions={
          <>
            <Button
              variant="gradient"
              size="md"
              href="#enquiry"
              icon={<ArrowDown size={16} aria-hidden="true" />}
            >
              {n('getQuote')}
            </Button>
            <Button
              variant="surface"
              size="md"
              href={bookingLinkFor({ product: campaign.productSlug })}
            >
              {n('bookAppointment')}
            </Button>
          </>
        }
      />

      {campaign.body.length > 0 && (
        <Section labelledBy="page-title" className="items-stretch pt-0">
          <RichText blocks={campaign.body} className="max-w-3xl" />
        </Section>
      )}

      <Section id="enquiry" labelledBy="contact-form-title" className="items-stretch pt-0">
        <div className="w-full max-w-4xl">
          <ContactForm
            initialIntent={campaign.productSlug ? 'product' : 'quote'}
            initialService={campaign.serviceSlug}
            initialProduct={campaign.productSlug}
            serviceOptions={services.map((service) => ({
              value: service.slug,
              label: service.title,
            }))}
            productOptions={products.map((product) => ({
              value: product.slug,
              label: product.name,
            }))}
          />
        </div>
      </Section>
    </main>
  );
}
