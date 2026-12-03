import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Mail } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { JobList } from '@/components/sections/careers/jobCard';
import { JobExplorer, type JobItem } from '@/components/sections/careers/jobExplorer';
import { PageHeader } from '@/components/shared/pageHeader';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import type { SelectOption } from '@/components/ui/select';
import { jobApplicationEmailLink } from '@/config/cta';
import { staticRoutes } from '@/config/routes';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getOpenJobs } from '@/lib/content/jobs';
import { buildPageMetadata } from '@/lib/seo/metadata';

// Rebuilt at most hourly, so a job closes on the site after its closing date.
export const revalidate = 3600;

type CareersPageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: CareersPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'CareersPage' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.careers,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

function uniqueOptions(pairs: [string, string][]): SelectOption[] {
  return [...new Map(pairs)].map(([value, label]) => ({ value, label }));
}

// Careers listing (Sprint 29): open jobs only, with URL-based filters once
// there are enough roles. Closed jobs stay reachable on their own pages.
export default async function CareersPage({ params }: CareersPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('CareersPage');
  const n = await getTranslations('Navigation');
  const jobs = await getOpenJobs(locale);

  const items: JobItem[] = jobs.map((job) => ({
    slug: job.slug,
    href: job.href,
    title: job.title,
    summary: job.summary,
    department: job.department,
    departmentLabel: t(`departments.${job.department}`),
    employmentType: job.employmentType,
    employmentTypeLabel: t(`employmentTypes.${job.employmentType}`),
    location: job.locationKey,
    locationLabel: job.location,
    sampleLabel: job.isSample ? t('sampleBadge') : undefined,
  }));

  const options = {
    department: uniqueOptions(items.map((item) => [item.department, item.departmentLabel])),
    type: uniqueOptions(items.map((item) => [item.employmentType, item.employmentTypeLabel])),
    location: uniqueOptions(items.map((item) => [item.location, item.locationLabel])),
  };
  const hasSample = jobs.some((job) => job.isSample);

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('careers') }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        englishOnly={jobs.some((item) => Boolean(item.lang))}
        description={t('description')}
        note={hasSample ? t('sampleNote') : undefined}
      />

      <Section labelledBy="careers-list-title" className="items-stretch pt-0">
        <SectionHeader titleId="careers-list-title" title={t('listTitle')} />
        <div className="mt-8 w-full">
          {items.length === 0 ? (
            <div className="border-border flex flex-col items-center gap-4 rounded-2xl border border-dashed p-10 text-center">
              <p className="font-heading text-foreground text-xl font-semibold">{t('emptyAll')}</p>
              <p className="text-muted max-w-xl text-sm">{t('emptyAllText')}</p>
              <Button
                variant="surface"
                size="md"
                href={jobApplicationEmailLink(t('generalSubject'))}
                icon={<Mail size={16} aria-hidden="true" />}
              >
                {t('emptyAllCta')}
              </Button>
            </div>
          ) : (
            <Suspense fallback={<JobList items={items} />}>
              <JobExplorer items={items} options={options} />
            </Suspense>
          )}
        </div>
      </Section>
    </main>
  );
}
