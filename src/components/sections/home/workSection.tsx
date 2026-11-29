import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { dynamicRoutes, staticRoutes } from '@/config/routes';
import type { WorkTeaser } from '@/config/work';
import { BriefcaseBusiness } from 'lucide-react';

const TITLE_ID = 'home-work-title';

interface WorkSectionProps {
  items: readonly WorkTeaser[];
}

// Homepage "Our Work" (Sprint 15). Renders nothing until at least one
// approved, verified case study exists (confirmed decision).
export function WorkSection({ items }: WorkSectionProps) {
  const t = useTranslations('Home.work');

  if (items.length === 0) return null;

  return (
    <Section labelledBy={TITLE_ID}>
      <SectionHeader
        titleId={TITLE_ID}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        action={
          <Button variant="surface" size="md" href={staticRoutes.work}>
            {t('viewAll')}
          </Button>
        }
      />

      <Reveal className="reveal-stagger mt-16 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <div key={item.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
            <OfferingCard
              index={index}
              icon={BriefcaseBusiness}
              title={item.title}
              description={item.summary}
              href={dynamicRoutes.caseStudy(item.slug)}
              linkLabel={t('explore')}
            />
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
