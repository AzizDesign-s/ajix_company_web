import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { technologies } from '@/config/technologies';

const TITLE_ID = 'home-technology-title';

// Technology badges (Sprint 15): text only, no third-party logos.
export function TechnologySection() {
  const t = useTranslations('Home.technology');

  return (
    <Section labelledBy={TITLE_ID}>
      <SectionHeader
        titleId={TITLE_ID}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        align="center"
      />

      <Reveal className="reveal-stagger mt-12 flex max-w-3xl flex-wrap justify-center gap-3">
        <ul aria-label={t('listLabel')} className="contents">
          {technologies.map((name, index) => (
            <li
              key={name}
              lang="en"
              className="border-border bg-card text-foreground rounded-full border px-5 py-2.5 text-sm font-medium"
              style={{ '--i': index } as CSSProperties}
            >
              {name}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
