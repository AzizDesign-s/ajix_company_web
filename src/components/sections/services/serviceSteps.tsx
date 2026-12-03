import type { CSSProperties } from 'react';
import { Section } from '@/components/layout/section';
import { Reveal } from '@/components/shared/reveal';
import { ContentText } from '@/components/shared/contentText';
import { SectionHeader } from '@/components/shared/sectionHeader';

interface ServiceStepsProps {
  title: string;
  steps: readonly string[];
}

const TITLE_ID = 'service-steps-title';

export function ServiceSteps({ title, steps }: ServiceStepsProps) {
  return (
    <Section labelledBy={TITLE_ID} className="items-stretch">
      <SectionHeader titleId={TITLE_ID} title={title} />
      <Reveal className="reveal-stagger mt-10 grid gap-4 md:grid-cols-2">
        <ol className="contents">
          {steps.map((step, index) => (
            <li
              key={step}
              className="border-border bg-card flex items-start gap-4 rounded-xl border p-5"
              style={{ '--i': index } as CSSProperties}
            >
              <span className="text-eyebrow text-sm font-semibold">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-foreground text-sm leading-relaxed">
                <ContentText>{step}</ContentText>
              </span>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}
