import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { JobSampleBadge } from '@/components/sections/careers/jobBadges';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { rtlMirror } from '@/lib/utils/direction';
import { ContentText } from '@/components/shared/contentText';

export interface InsightCardData {
  slug: string;
  href: string;
  title: string;
  excerpt: string;
  categoryLabel: string;
  /** ISO date for the <time> element. */
  dateTime: string;
  dateLabel: string;
  readingLabel: string;
  sampleLabel?: string;
  cover?: { src: string; alt: string; width: number; height: number };
}

// Post card. The title link stretches over the whole card.
export function InsightCard({ item }: { item: InsightCardData }) {
  return (
    <article className="border-border bg-card shadow-card hover:border-primary/60 relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl border p-6 transition-colors">
      {item.cover && (
        <Image
          src={item.cover.src}
          alt={item.cover.alt}
          width={item.cover.width}
          height={item.cover.height}
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="border-border -mx-6 -mt-6 mb-2 aspect-video h-auto w-[calc(100%+3rem)] max-w-none border-b object-cover"
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-eyebrow text-xs font-semibold tracking-widest uppercase">
          {item.categoryLabel}
        </span>
        {item.sampleLabel && <JobSampleBadge label={item.sampleLabel} />}
      </div>
      <h3 className="font-heading text-foreground text-xl font-semibold">
        <Link
          href={item.href}
          className="focus-visible:ring-ring inline-flex items-start gap-2 rounded-sm after:absolute after:inset-0 after:rounded-2xl focus-visible:ring-2 focus-visible:outline-none"
        >
          <span>
            <ContentText>{item.title}</ContentText>
          </span>
          <ArrowUpRight size={18} aria-hidden="true" className={cn('mt-1 shrink-0', rtlMirror)} />
        </Link>
      </h3>
      <p className="text-foreground/80 leading-relaxed">
        <ContentText>{item.excerpt}</ContentText>
      </p>
      <p className="text-muted mt-auto text-xs">
        <time dateTime={item.dateTime}>{item.dateLabel}</time>
        <span aria-hidden="true"> · </span>
        {item.readingLabel}
      </p>
    </article>
  );
}

export function InsightList({ items }: { items: readonly InsightCardData[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.slug} className="h-full">
          <InsightCard item={item} />
        </li>
      ))}
    </ul>
  );
}
