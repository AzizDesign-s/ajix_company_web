import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { ApplicationForm } from '@/components/sections/careers/applicationForm';
import { JobSampleBadge, JobStatusBadge } from '@/components/sections/careers/jobBadges';
import { PageHeader } from '@/components/shared/pageHeader';
import { RichText } from '@/components/shared/richText';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { dynamicRoutes, staticRoutes } from '@/config/routes';
import { resolveLocale } from '@/i18n/params';
import { getJobBySlug, getJobSlugs } from '@/lib/content/jobs';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { rtlMirror } from '@/lib/utils/direction';
import { ContentText } from '@/components/shared/contentText';

// Rebuilt at most hourly, so a job closes on the site after its closing date.
export const revalidate = 3600;

type JobPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

// Every known job (open or closed) is generated; any other slug is a 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getJobSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: JobPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const job = await getJobBySlug(slug, locale);
  if (!job) return {};
  const metadata = buildPageMetadata({
    locale,
    path: dynamicRoutes.job(job.slug),
    title: job.title,
    description: job.summary,
    seo: job.seo,
  });
  // Closed and sample vacancies are never indexed.
  return job.isOpen && !job.isSample
    ? metadata
    : { ...metadata, robots: { index: false, follow: true } };
}

// Job detail (Sprints 29–30). Open jobs show the application form (sample
// jobs in labelled test mode); closed jobs show a notice and no form.
export default async function JobPage({ params }: JobPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const { slug } = await params;
  const job = await getJobBySlug(slug, locale);
  if (!job) notFound();

  const t = await getTranslations('JobDetail');
  const c = await getTranslations('CareersPage');
  const n = await getTranslations('Navigation');
  const format = await getFormatter();

  const departmentLabel = c(`departments.${job.department}`);
  const typeLabel = c(`employmentTypes.${job.employmentType}`);

  const details = [
    { key: 'department', label: t('department'), value: departmentLabel },
    { key: 'location', label: t('location'), value: job.location },
    { key: 'type', label: t('employmentType'), value: typeLabel },
    {
      key: 'posted',
      label: t('posted'),
      value: format.dateTime(new Date(job.publishedAt), 'long'),
    },
    ...(job.closesAt
      ? [
          {
            key: 'closes',
            label: t('closes'),
            value: format.dateTime(new Date(job.closesAt), 'long'),
          },
        ]
      : []),
  ];

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('careers'), href: staticRoutes.careers }, { label: job.title }]}
        eyebrow={departmentLabel}
        title={job.title}
        englishOnly={Boolean(job.lang)}
        description={job.summary}
        meta={
          <>
            <JobStatusBadge
              open={job.isOpen}
              label={job.isOpen ? t('statusOpen') : t('statusClosed')}
              statusLabel={t('status')}
            />
            {job.isSample && <JobSampleBadge label={c('sampleBadge')} />}
          </>
        }
        actions={
          job.isOpen ? (
            <Button
              variant="gradient"
              size="md"
              href="#apply"
              icon={<ArrowDown size={16} aria-hidden="true" />}
            >
              {t('applyNow')}
            </Button>
          ) : (
            <Button
              variant="surface"
              size="md"
              href={staticRoutes.careers}
              icon={<ArrowUpRight size={16} aria-hidden="true" className={rtlMirror} />}
            >
              {t('viewOpen')}
            </Button>
          )
        }
        note={job.isSample ? c('sampleNote') : undefined}
      />

      <Section labelledBy="job-description-title" className="items-stretch pt-0">
        {!job.isOpen && (
          <Alert className="mb-10">
            <p className="font-semibold">{t('closedTitle')}</p>
            <p className="text-muted mt-1">{t('closedText')}</p>
          </Alert>
        )}
        <div className="grid gap-10 lg:grid-cols-[2fr_1fr] lg:items-start">
          <div>
            <h2
              id="job-description-title"
              className="font-heading text-foreground text-2xl font-semibold"
            >
              {t('description')}
            </h2>
            <RichText blocks={job.body} className="mt-6" />
          </div>
          <aside
            aria-labelledby="job-details-title"
            className="border-border bg-card shadow-card flex flex-col gap-5 rounded-2xl border p-6"
          >
            <h2
              id="job-details-title"
              className="font-heading text-foreground text-xl font-semibold"
            >
              {t('details')}
            </h2>
            <dl className="flex flex-col gap-4 text-sm">
              {details.map((detail) => (
                <div key={detail.key}>
                  <dt className="text-muted text-xs font-semibold tracking-widest uppercase">
                    {detail.label}
                  </dt>
                  <dd className="text-foreground mt-1">
                    <ContentText>{detail.value}</ContentText>
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </Section>

      {job.isOpen && (
        <Section id="apply" labelledBy="job-apply-title" className="items-stretch pt-0">
          <ApplicationForm jobSlug={job.slug} jobTitle={job.title} isSample={job.isSample} />
        </Section>
      )}
    </main>
  );
}
