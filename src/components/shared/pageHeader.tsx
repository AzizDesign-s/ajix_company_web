import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/shared/breadcrumbs';
import { GridBackground } from '@/components/shared/gridBackground';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { useTranslations } from 'next-intl';

interface PageHeaderProps {
  breadcrumbs: readonly BreadcrumbItem[];
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  /** Small element shown above the title (e.g. a status badge). */
  meta?: ReactNode;
  actions?: ReactNode;
  /** Short note below the actions (e.g. a preview-demo explanation). */
  note?: ReactNode;
  titleId?: string;
  /** Shows a note that some content is in English only (Arabic pages). */
  englishOnly?: boolean;
}

// Inner-page header: grid background, breadcrumbs, h1 and optional actions.
export function PageHeader({
  breadcrumbs,
  eyebrow,
  title,
  description,
  icon: Icon,
  meta,
  actions,
  note,
  titleId = 'page-title',
  englishOnly = false,
}: PageHeaderProps) {
  const t = useTranslations('Common');
  return (
    <section aria-labelledby={titleId} className="relative overflow-hidden">
      <GridBackground />
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-8 px-6 pt-36 pb-16 md:px-10 md:pt-40">
        <Breadcrumbs items={breadcrumbs} />
        <div className="flex flex-col gap-6">
          {(Icon || meta) && (
            <div className="flex flex-wrap items-center gap-4">
              {Icon && (
                <span className="bg-gradient-secondary shadow-glow-blue flex h-14 w-14 items-center justify-center rounded-2xl">
                  <Icon size={24} aria-hidden="true" className="text-on-accent" />
                </span>
              )}
              {meta}
            </div>
          )}
          <SectionHeader
            as="h1"
            titleId={titleId}
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
          {actions && <div className="flex flex-wrap items-center gap-4">{actions}</div>}
          {note && <div className="text-muted max-w-2xl text-sm leading-relaxed">{note}</div>}
          {englishOnly && <p className="text-muted text-sm">{t('englishOnly')}</p>}
        </div>
      </div>
    </section>
  );
}
