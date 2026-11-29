import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { SpotlightCard } from '@/components/shared/spotlightCard';
import { Button } from '@/components/ui/button';
import { industries } from '@/config/industries';
import { staticRoutes } from '@/config/routes';
import { Link } from '@/i18n/navigation';

const TITLE_ID = 'home-industries-title';

// Homepage industries (Sprint 15). Each card is one link to the sector page.
export function IndustriesSection() {
  const t = useTranslations('Home.industries');
  const i = useTranslations('Industries');

  return (
    <Section labelledBy={TITLE_ID}>
      <SectionHeader
        titleId={TITLE_ID}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        action={
          <Button variant="surface" size="md" href={staticRoutes.industries}>
            {t('viewAll')}
          </Button>
        }
      />

      <Reveal className="reveal-stagger mt-16 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {industries.map((industry, index) => {
          const Icon = industry.icon;
          return (
            <div key={industry.key} className="h-full" style={{ '--i': index } as CSSProperties}>
              <Link
                href={industry.href}
                className="focus-visible:ring-ring block h-full rounded-2xl focus-visible:ring-2 focus-visible:outline-none"
              >
                <SpotlightCard className="p-6">
                  <div className="border-border bg-background text-eyebrow mb-5 flex h-12 w-12 items-center justify-center rounded-xl border">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <h3 className="font-heading text-foreground text-lg font-semibold">
                    {i(`items.${industry.key}.title`)}
                  </h3>
                  <p className="text-foreground/70 mt-2 text-sm leading-relaxed">
                    {i(`items.${industry.key}.description`)}
                  </p>
                </SpotlightCard>
              </Link>
            </div>
          );
        })}
      </Reveal>
    </Section>
  );
}
