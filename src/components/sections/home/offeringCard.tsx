import type { ReactNode } from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import { Magnetic } from '@/components/shared/magnetic';
import { SpotlightCard } from '@/components/shared/spotlightCard';
import { Link } from '@/i18n/navigation';
import { rtlMirror } from '@/lib/utils/direction';
import { ContentText } from '@/components/shared/contentText';

interface OfferingCardProps {
  index: number;
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  /** Optional badge above the title (e.g. product status). */
  badge?: ReactNode;
}

// Service / product card (reference ServiceCard design). The ghost index
// number is drawn by CSS (::before + data-index), so it is invisible to
// assistive technology and to contrast checks.
export function OfferingCard({
  index,
  icon: Icon,
  title,
  description,
  href,
  linkLabel,
  badge,
}: OfferingCardProps) {
  const number = String(index + 1).padStart(2, '0');

  return (
    <SpotlightCard>
      <span
        aria-hidden="true"
        data-index={number}
        className="font-heading text-foreground/5 pointer-events-none absolute end-0 -top-10 text-8xl font-bold select-none before:content-[attr(data-index)]"
      />

      <Magnetic>
        <div className="bg-gradient-secondary shadow-glow-blue mb-6 flex h-14 w-14 items-center justify-center rounded-2xl">
          <Icon size={24} aria-hidden="true" className="text-on-accent" />
        </div>
      </Magnetic>

      {badge && <div className="mb-3">{badge}</div>}

      <h3 className="font-heading text-foreground text-xl font-semibold md:text-2xl">
        <ContentText>{title}</ContentText>
      </h3>
      <p className="text-foreground/70 mt-2 text-sm leading-relaxed">
        <ContentText>{description}</ContentText>
      </p>

      <div className="mt-auto pt-6">
        <Link
          href={href}
          className="text-eyebrow focus-visible:ring-ring inline-flex min-h-10 items-center gap-1 rounded-md text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
        >
          {linkLabel}
          <span className="sr-only">: {title}</span>
          <ArrowRight size={14} aria-hidden="true" className={rtlMirror} />
        </Link>
      </div>
    </SpotlightCard>
  );
}
