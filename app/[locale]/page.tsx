import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FaqSection } from '@/components/sections/home/faqSection';
import { Hero } from '@/components/sections/home/hero';
import { IndustriesSection } from '@/components/sections/home/industriesSection';
import { InsightsSection } from '@/components/sections/home/insightsSection';
import { ProcessSection } from '@/components/sections/home/processSection';
import { ProductsSection } from '@/components/sections/home/productsSection';
import { ServicesSection } from '@/components/sections/home/servicesSection';
import { TechnologySection } from '@/components/sections/home/technologySection';
import { TrustSection } from '@/components/sections/home/trustSection';
import { WhySection } from '@/components/sections/home/whySection';
import { WorkSection } from '@/components/sections/home/workSection';
import { ContactCta } from '@/components/shared/contactCta';
import { JsonLd } from '@/components/shared/jsonLd';
import { staticRoutes } from '@/config/routes';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getAllCaseStudies } from '@/lib/content/caseStudies';
import { getFeaturedInsights } from '@/lib/content/insights';
import { getAllProducts } from '@/lib/content/products';
import { getTrustContent } from '@/lib/content/trust';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { organizationData, websiteData } from '@/lib/seo/structuredData';

type HomePageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  const metadata = buildPageMetadata({
    locale,
    path: staticRoutes.home,
    title: t('title'),
    description: t('description'),
  });
  // Without the "| AjiX Technologies" suffix.
  return { ...metadata, title: { absolute: t('title') } };
}

// Corporate homepage. Order follows the master plan: hero, products,
// services, industries, work, process (+ technology), trust (why AjiX +
// testimonials/logos), insights, FAQ, final CTA. Content comes from the
// content source (Sanity or local files).
export default async function HomePage({ params }: HomePageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const [t, caseStudies, products, trust, insights] = await Promise.all([
    getTranslations('Metadata'),
    getAllCaseStudies(locale),
    getAllProducts(locale),
    getTrustContent(locale),
    getFeaturedInsights(locale),
  ]);
  const featuredWork = caseStudies
    .slice(0, 3)
    .map(({ slug, href, title, summary }) => ({ slug, href, title, summary }));

  return (
    <main id="main-content">
      <JsonLd data={organizationData(t('description'))} />
      <JsonLd data={websiteData()} />
      <Hero />
      <ProductsSection products={products} />
      <ServicesSection />
      <IndustriesSection />
      <WorkSection items={featuredWork} />
      <ProcessSection />
      <TechnologySection />
      <WhySection />
      <TrustSection trust={trust} />
      <InsightsSection items={insights} />
      <FaqSection />
      <ContactCta />
    </main>
  );
}
