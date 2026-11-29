import { setRequestLocale } from 'next-intl/server';
import { FaqSection } from '@/components/sections/home/faqSection';
import { Hero } from '@/components/sections/home/hero';
import { IndustriesSection } from '@/components/sections/home/industriesSection';
import { InsightsSection } from '@/components/sections/home/insightsSection';
import { ProcessSection } from '@/components/sections/home/processSection';
import { ProductsSection } from '@/components/sections/home/productsSection';
import { ServicesSection } from '@/components/sections/home/servicesSection';
import { TechnologySection } from '@/components/sections/home/technologySection';
import { WhySection } from '@/components/sections/home/whySection';
import { WorkSection } from '@/components/sections/home/workSection';
import { ContactCta } from '@/components/shared/contactCta';
import { featuredInsights } from '@/config/insights';
import { featuredWork } from '@/config/work';
import { resolveLocale, type LocaleParams } from '@/i18n/params';

type HomePageProps = {
  params: LocaleParams;
};

// Corporate homepage (Phase 04). Order follows the master plan: hero,
// products, services, industries, work, process (+ technology), trust,
// insights, FAQ, final CTA. Work and Insights render only with approved
// content.
export default async function HomePage({ params }: HomePageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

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
      <InsightsSection items={featuredInsights} />
      <FaqSection />
      <ContactCta />
    </main>
  );
}
