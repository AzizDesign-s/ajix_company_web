import { ArrowUpRight, Briefcase, Clock, MapPin } from 'lucide-react';
import { JobSampleBadge } from '@/components/sections/careers/jobBadges';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { ContentText } from '@/components/shared/contentText';
import { rtlMirror } from '@/lib/utils/direction';

export interface JobCardData {
  slug: string;
  href: string;
  title: string;
  summary: string;
  departmentLabel: string;
  locationLabel: string;
  employmentTypeLabel: string;
  /** Set for labelled sample vacancies. */
  sampleLabel?: string;
}

// Vacancy card. The title link stretches over the whole card.
export function JobCard({ item }: { item: JobCardData }) {
  const meta = [
    { key: 'department', Icon: Briefcase, label: item.departmentLabel },
    { key: 'location', Icon: MapPin, label: item.locationLabel },
    { key: 'type', Icon: Clock, label: item.employmentTypeLabel },
  ];

  return (
    <article className="border-border bg-card shadow-card hover:border-primary/60 relative flex h-full flex-col gap-4 rounded-2xl border p-6 transition-colors">
      {item.sampleLabel && (
        <div>
          <JobSampleBadge label={item.sampleLabel} />
        </div>
      )}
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
      <ul className="text-muted flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {meta.map(({ key, Icon, label }) => (
          <li key={key} className="inline-flex items-center gap-2">
            <Icon size={16} aria-hidden="true" className="shrink-0" />
            <ContentText>{label}</ContentText>
          </li>
        ))}
      </ul>
      <p className="text-foreground/80 leading-relaxed">
        <ContentText>{item.summary}</ContentText>
      </p>
    </article>
  );
}

export function JobList({ items }: { items: readonly JobCardData[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {items.map((item) => (
        <li key={item.slug} className="h-full">
          <JobCard item={item} />
        </li>
      ))}
    </ul>
  );
}
