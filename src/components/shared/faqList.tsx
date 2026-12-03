import type { CSSProperties, ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Reveal } from '@/components/shared/reveal';
import { cn } from '@/lib/utils/cn';
import { ContentText } from '@/components/shared/contentText';

export interface FaqEntry {
  id: string;
  question: string;
  answer: ReactNode;
}

interface FaqListProps {
  items: readonly FaqEntry[];
  className?: string;
}

// Accessible FAQ accordion on native <details>/<summary>: keyboard and
// screen-reader support built in, works without JavaScript. Reused by
// service and product pages (Sprint 20). FAQPage JSON-LD in Sprint 39.
export function FaqList({ items, className }: FaqListProps) {
  return (
    <Reveal className={cn('reveal-stagger flex w-full max-w-3xl flex-col gap-3', className)}>
      {items.map((item, index) => (
        <details
          key={item.id}
          className="group border-border bg-card rounded-2xl border"
          style={{ '--i': index } as CSSProperties}
        >
          <summary className="focus-visible:ring-ring flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-6 py-4 text-start font-medium focus-visible:ring-2 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
            <span className="text-foreground">
              <ContentText>{item.question}</ContentText>
            </span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className="text-muted shrink-0 transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <div className="text-foreground/70 px-6 pb-5 text-sm leading-relaxed">{item.answer}</div>
        </details>
      ))}
    </Reveal>
  );
}
