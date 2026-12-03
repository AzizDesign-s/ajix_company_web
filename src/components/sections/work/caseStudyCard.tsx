import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { ContentText } from '@/components/shared/contentText';
import { rtlMirror } from '@/lib/utils/direction';

export interface CaseStudyCardData {
  slug: string;
  href: string;
  title: string;
  titleLang?: 'en';
  summary: string;
  cover: { src: string; alt: string; width: number; height: number };
  tags: string[];
}

interface CaseStudyCardProps {
  item: CaseStudyCardData;
  readLabel: string;
}

// Case study card: cover, tags, title, summary, read link.
export function CaseStudyCard({ item, readLabel }: CaseStudyCardProps) {
  return (
    <article className="border-border bg-card shadow-card flex h-full flex-col overflow-hidden rounded-2xl border">
      <Image
        src={item.cover.src}
        alt={item.cover.alt}
        width={item.cover.width}
        height={item.cover.height}
        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
        className="aspect-[520/213] h-auto w-full object-cover"
      />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <ul className="flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <li
              key={tag}
              className="border-border text-muted rounded-full border px-3 py-1 text-xs font-medium"
            >
              <ContentText>{tag}</ContentText>
            </li>
          ))}
        </ul>
        <h3 lang={item.titleLang} className="font-heading text-foreground text-xl font-semibold">
          {item.title}
        </h3>
        <p className="text-foreground/70 text-sm leading-relaxed">
          <ContentText>{item.summary}</ContentText>
        </p>
        <div className="mt-auto pt-3">
          <Link
            href={item.href}
            className="text-eyebrow focus-visible:ring-ring inline-flex min-h-10 items-center gap-1 rounded-md text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
          >
            {readLabel}
            <span className="sr-only">: {item.title}</span>
            <ArrowRight size={14} aria-hidden="true" className={rtlMirror} />
          </Link>
        </div>
      </div>
    </article>
  );
}
