import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { Reveal } from '@/components/shared/reveal';
import { SectionGlow } from '@/components/shared/sectionGlow';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { megaMenus } from '@/config/navigation';

const TITLE_ID = 'home-services-title';

// Homepage services section. Five services render 3 + 2 on desktop.
// Contextual quote links per service are added in Sprint 20.
export function ServicesSection() {
  const t = useTranslations('Home.services');
  const m = useTranslations('MegaMenu');
  const services = megaMenus.services.items;

  return (
    <Section labelledBy={TITLE_ID} className="relative">
      <SectionGlow />

      <SectionHeader
        titleId={TITLE_ID}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        action={
          <Button variant="surface" size="md" href={megaMenus.services.viewAllHref}>
            {m('services.viewAll')}
          </Button>
        }
      />

      <Reveal className="reveal-stagger relative z-10 mt-16 grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((item, index) => (
          <div key={item.key} className="h-full" style={{ '--i': index } as CSSProperties}>
            <OfferingCard
              index={index}
              icon={item.icon}
              title={m(`items.${item.key}.title`)}
              description={m(`items.${item.key}.description`)}
              href={item.href}
              linkLabel={t('explore')}
            />
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
