import type { CSSProperties } from 'react';
import { Newspaper } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { staticRoutes } from '@/config/routes';
import type { InsightTeaser } from '@/lib/content/insights';

const TITLE_ID = 'home-insights-title';

interface InsightsSectionProps {
  items: readonly InsightTeaser[];
}

// Homepage insights teaser (Sprints 16, 31). Shows approved, non-sample
// posts only and renders nothing while there are none.
export function InsightsSection({ items }: InsightsSectionProps) {
  const t = useTranslations('Home.insights');

  if (items.length === 0) return null;

  return (
    <Section labelledBy={TITLE_ID}>
      <SectionHeader
        titleId={TITLE_ID}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        action={
          <Button variant="surface" size="md" href={staticRoutes.insights}>
            {t('viewAll')}
          </Button>
        }
      />

      <Reveal className="reveal-stagger mt-16 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <div key={item.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
            <OfferingCard
              index={index}
              icon={Newspaper}
              title={item.title}
              description={item.excerpt}
              href={item.href}
              linkLabel={t('read')}
            />
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
