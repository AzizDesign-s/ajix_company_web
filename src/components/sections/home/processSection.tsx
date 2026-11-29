import type { CSSProperties } from 'react';
import { Code, PenTool, Rocket, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { Reveal } from '@/components/shared/reveal';
import { SectionGlow } from '@/components/shared/sectionGlow';
import { SectionHeader } from '@/components/shared/sectionHeader';

const TITLE_ID = 'home-process-title';

// Confirmed process (Sprint 15).
const STEPS = [
  { key: 'discover', icon: Search },
  { key: 'design', icon: PenTool },
  { key: 'build', icon: Code },
  { key: 'launch', icon: Rocket },
] as const;

export function ProcessSection() {
  const t = useTranslations('Home.process');

  return (
    <Section labelledBy={TITLE_ID} className="relative">
      <SectionGlow />

      <SectionHeader
        titleId={TITLE_ID}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        align="center"
      />

      <div className="relative z-10 mt-16 w-full">
        <div
          aria-hidden="true"
          className="bg-gradient-primary absolute inset-x-12 top-10 hidden h-px opacity-60 lg:block"
        />
        <Reveal className="reveal-stagger relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div role="list" className="contents">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.key}
                  role="listitem"
                  className="border-border bg-card shadow-card flex flex-col gap-4 rounded-2xl border p-6"
                  style={{ '--i': index } as CSSProperties}
                >
                  <div className="flex items-center justify-between">
                    <span className="bg-gradient-secondary shadow-glow-blue flex h-12 w-12 items-center justify-center rounded-xl">
                      <Icon size={22} aria-hidden="true" className="text-on-accent" />
                    </span>
                    <span className="text-eyebrow text-sm font-semibold">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="font-heading text-foreground text-xl font-semibold">
                    {t(`steps.${step.key}.title`)}
                  </h3>
                  <p className="text-foreground/70 text-sm leading-relaxed">
                    {t(`steps.${step.key}.description`)}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
