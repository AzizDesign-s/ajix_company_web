import type { CSSProperties } from 'react';
import { Languages, Layers, Package, Workflow } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { SpotlightCard } from '@/components/shared/spotlightCard';

const TITLE_ID = 'home-why-title';

// Confirmed trust pillars (Sprint 16). Testimonials and client logos are
// added here only once approved (Sprint 28).
const PILLARS = [
  { key: 'oneTeam', icon: Layers },
  { key: 'bilingual', icon: Languages },
  { key: 'products', icon: Package },
  { key: 'process', icon: Workflow },
] as const;

export function WhySection() {
  const t = useTranslations('Home.why');

  return (
    <Section labelledBy={TITLE_ID}>
      <SectionHeader
        titleId={TITLE_ID}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
      />

      <Reveal className="reveal-stagger mt-16 grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((pillar, index) => {
          const Icon = pillar.icon;
          return (
            <div key={pillar.key} className="h-full" style={{ '--i': index } as CSSProperties}>
              <SpotlightCard className="p-6">
                <div className="border-border bg-background text-eyebrow mb-5 flex h-12 w-12 items-center justify-center rounded-xl border">
                  <Icon size={22} aria-hidden="true" />
                </div>
                <h3 className="font-heading text-foreground text-lg font-semibold">
                  {t(`pillars.${pillar.key}.title`)}
                </h3>
                <p className="text-foreground/70 mt-2 text-sm leading-relaxed">
                  {t(`pillars.${pillar.key}.description`)}
                </p>
              </SpotlightCard>
            </div>
          );
        })}
      </Reveal>
    </Section>
  );
}
