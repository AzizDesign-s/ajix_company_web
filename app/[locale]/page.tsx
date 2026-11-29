import { setRequestLocale } from 'next-intl/server';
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
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getAllCaseStudies } from '@/lib/content/caseStudies';
import { getFeaturedInsights } from '@/lib/content/insights';

type HomePageProps = {
  params: LocaleParams;
};

// Corporate homepage. Order follows the master plan: hero, products,
// services, industries, work, process (+ technology), trust (why AjiX +
// testimonials/logos), insights, FAQ, final CTA.
export default async function HomePage({ params }: HomePageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const featuredWork = getAllCaseStudies(locale)
    .slice(0, 3)
    .map(({ slug, href, title, summary }) => ({ slug, href, title, summary }));

  return (
    <main id="main-content">
      <Hero />
      <ProductsSection />
      <ServicesSection />
      <IndustriesSection />
      <WorkSection items={featuredWork} />
      <ProcessSection />
      <TechnologySection />
      <WhySection />
      <TrustSection />
      <InsightsSection items={getFeaturedInsights(locale)} />
      <FaqSection />
      <ContactCta />
    </main>
  );
}
