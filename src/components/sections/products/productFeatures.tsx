import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { SpotlightCard } from '@/components/shared/spotlightCard';
import type { ProductModuleView } from '@/lib/content/products';
import type { ModuleState } from '@/lib/content/productStatus';
import { cn } from '@/lib/utils/cn';
import { ContentText } from '@/components/shared/contentText';

const TITLE_ID = 'product-features-title';

const DOT: Record<ModuleState, string> = {
  available: 'bg-success',
  inPreview: 'bg-success',
  planned: 'bg-muted',
};

interface ProductFeaturesProps {
  modules: readonly ProductModuleView[];
  /** Shown under the heading (e.g. the in-development note). */
  note?: string;
}

// Verified product modules with a truthful availability label each.
export function ProductFeatures({ modules, note }: ProductFeaturesProps) {
  const t = useTranslations('ProductDetail');
  const s = useTranslations('ModuleStatus');

  return (
    <Section labelledBy={TITLE_ID} className="items-stretch">
      <SectionHeader titleId={TITLE_ID} title={t('features')} description={note} />
      <Reveal className="reveal-stagger mt-10 grid gap-6 md:grid-cols-2">
        <ul className="contents">
          {modules.map((module, index) => {
            const Icon = module.icon;
            return (
              <li key={module.key} className="h-full" style={{ '--i': index } as CSSProperties}>
                <SpotlightCard className="p-6">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <span className="border-border bg-background text-eyebrow flex h-12 w-12 items-center justify-center rounded-xl border">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span className="border-border bg-card text-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
                      <span
                        aria-hidden="true"
                        className={cn('h-2 w-2 shrink-0 rounded-full', DOT[module.state])}
                      />
                      <span className="sr-only">{s('label')}: </span>
                      {s(module.state)}
                    </span>
                  </div>
                  <h3 className="font-heading text-foreground text-lg font-semibold">
                    <ContentText>{module.name}</ContentText>
                  </h3>
                  <p className="text-foreground/70 mt-2 text-sm leading-relaxed">
                    <ContentText>{module.description}</ContentText>
                  </p>
                </SpotlightCard>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </Section>
  );
}
