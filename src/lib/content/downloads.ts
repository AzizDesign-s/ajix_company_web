import { placeholderDownloads } from '@/content/productMedia';
import { downloads } from '@/content/downloads';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import type { Reference } from '@/types/content';

export interface DownloadView {
  href: string;
  title: string;
  /** True while the file is a placeholder (shown with an honest note). */
  isPlaceholder: boolean;
}

/** Looks up a download by its document id. */
export function getDownloadById(id: string, locale: Locale): DownloadView | undefined {
  const item = downloads.find((download) => download._id === id);
  if (!item) return undefined;
  return {
    href: item.fileRef,
    title: localize(item.title, locale) ?? item.title.en,
    isPlaceholder: placeholderDownloads.includes(item._id),
  };
}

/** Resolves a reference (e.g. a product brochure) to a download. */
export function getDownload(
  reference: Reference | undefined,
  locale: Locale,
): DownloadView | undefined {
  return reference ? getDownloadById(reference._ref, locale) : undefined;
}

/** The company profile download (About page and footer). */
export function getCompanyProfile(locale: Locale): DownloadView | undefined {
  return getDownloadById('download-company-profile', locale);
}
