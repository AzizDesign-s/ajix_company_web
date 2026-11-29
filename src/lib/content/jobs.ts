import { sampleJobs } from '@/content/careersPlaceholders';
import { jobs } from '@/content/jobs';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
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
  /** Labelled sample vacancy (never indexed, never accepts applications). */
  isSample: boolean;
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
    closesAt: job.closesAt,
    publishedAt: job.publishedAt,
  };
}

// Newest first.
function sorted(): Job[] {
  return [...jobs].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** Open jobs only (closed and expired jobs never appear in listings). */
export function getOpenJobs(locale: Locale): JobView[] {
  return sorted()
    .filter((job) => isJobOpen(job))
    .map((job) => toView(job, locale));
}

/** One job by slug, open or closed (closed pages stay reachable, noindex). */
export function getJobBySlug(slug: string, locale: Locale): JobView | undefined {
  const job = jobs.find((entry) => entry.slug.current === slug);
  return job ? toView(job, locale) : undefined;
}

/** Every job slug, for static generation. */
export function getJobSlugs(): string[] {
  return jobs.map((job) => job.slug.current);
}
