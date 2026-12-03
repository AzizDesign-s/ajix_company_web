import type { CSSProperties } from 'react';
import { Check } from 'lucide-react';
import { Section } from '@/components/layout/section';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { ContentText } from '@/components/shared/contentText';

interface ServiceDeliverablesProps {
  title: string;
  items: readonly string[];
}

const TITLE_ID = 'service-deliverables-title';

export function ServiceDeliverables({ title, items }: ServiceDeliverablesProps) {
  return (
    <Section labelledBy={TITLE_ID} className="items-stretch">
      <SectionHeader titleId={TITLE_ID} title={title} />
      <Reveal className="reveal-stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ul className="contents">
          {items.map((item, index) => (
            <li
              key={item}
              className="border-border bg-card flex items-start gap-3 rounded-xl border p-5"
              style={{ '--i': index } as CSSProperties}
            >
              <Check size={18} aria-hidden="true" className="text-eyebrow mt-0.5 shrink-0" />
              <span className="text-foreground text-sm leading-relaxed">
                <ContentText>{item}</ContentText>
              </span>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
