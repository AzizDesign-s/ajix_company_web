import { placeholderDownloads } from '@/content/productMedia';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import { getContent, type ContentSnapshot } from '@/lib/content/source';
import type { Download, Reference } from '@/types/content';

export interface DownloadView {
  href: string;
  title: string;
  /** True while the file is a placeholder (shown with an honest note). */
  isPlaceholder: boolean;
}

function toView(item: Download, locale: Locale): DownloadView {
  return {
    href: item.fileRef,
    title: localize(item.title, locale) ?? item.title.en,
    isPlaceholder: placeholderDownloads.includes(item._id),
  };
}

/** Resolves a download inside an already loaded snapshot (used by products). */
export function downloadView(
  content: ContentSnapshot,
  reference: Reference | null | undefined,
  locale: Locale,
): DownloadView | undefined {
  if (!reference?._ref) return undefined;
  const item = content.downloads.find((download) => download._id === reference._ref);
  return item ? toView(item, locale) : undefined;
}

/** Looks up a download by its document id. */
export async function getDownloadById(
  id: string,
  locale: Locale,
): Promise<DownloadView | undefined> {
  return downloadView(await getContent(), { _ref: id }, locale);
}

/** The company profile download (About page and footer). */
export async function getCompanyProfile(locale: Locale): Promise<DownloadView | undefined> {
  const content = await getContent();
  const item = content.downloads.find((download) => download.kind === 'companyProfile');
  return item ? toView(item, locale) : undefined;
}
