import { sampleJobs } from '@/content/careersPlaceholders';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import { getContent, type ContentSnapshot } from '@/lib/content/source';
import { seoView, type SeoView } from '@/lib/content/seo';
import type { EmploymentType, Job, JobDepartment, Localized, RichTextBlock } from '@/types/content';

export interface JobView {
  id: string;
  slug: string;
  href: string;
  title: string;
  summary: string;
  body: RichTextBlock[];
  department: JobDepartment;
  location: string;
  /** Stable, locale-independent filter value derived from the English location. */
  locationKey: string;
  employmentType: EmploymentType;
  /** Open status and not past its closing date. */
  isOpen: boolean;
  /** Labelled sample vacancy (never indexed). */
  isSample: boolean;
  seo: SeoView;
  lang?: 'en';
  closesAt?: string;
  publishedAt: string;
}

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

function toKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** A job is open while its status is open and its closing date has not passed. */
export function isJobOpen(job: Pick<Job, 'status' | 'closesAt'>, now: Date = new Date()): boolean {
  if (job.status !== 'open') return false;
  if (!job.closesAt) return true;
  return new Date(job.closesAt).getTime() > now.getTime();
}

function toView(job: Job, locale: Locale): JobView {
  return {
    id: job._id,
    slug: job.slug.current,
    href: dynamicRoutes.job(job.slug.current),
    title: text(job.title, locale),
    summary: text(job.summary, locale),
    body: text(job.body, locale),
    department: job.department,
    location: text(job.location, locale),
    locationKey: toKey(job.location.en),
    employmentType: job.employmentType,
    isOpen: isJobOpen(job),
    isSample: sampleJobs.includes(job._id),
    seo: seoView(job, locale),
    lang: locale === 'ar' && job.translation.ar === 'missing' ? 'en' : undefined,
    closesAt: job.closesAt ?? undefined,
    publishedAt: job.publishedAt,
  };
}

// Newest first.
function sorted(content: ContentSnapshot): Job[] {
  return [...content.jobs].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** Open jobs only (closed and expired jobs never appear in listings). */
export async function getOpenJobs(locale: Locale): Promise<JobView[]> {
  return sorted(await getContent())
    .filter((job) => isJobOpen(job))
    .map((job) => toView(job, locale));
}

/** One job by slug, open or closed (closed pages stay reachable, noindex). */
export async function getJobBySlug(slug: string, locale: Locale): Promise<JobView | undefined> {
  const job = (await getContent()).jobs.find((entry) => entry.slug.current === slug);
  return job ? toView(job, locale) : undefined;
}

/** Every job slug, for static generation. */
export async function getJobSlugs(): Promise<string[]> {
  return (await getContent()).jobs.map((job) => job.slug.current);
}
