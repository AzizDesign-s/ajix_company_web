import { Package, type LucideIcon } from 'lucide-react';
import { screenshotPlaceholders } from '@/content/productMedia';
import { bookingLinkFor } from '@/config/cta';
import { samplesEnabled } from '@/config/deployment';
import { megaMenus } from '@/config/navigation';
import { moduleIcon } from '@/config/productModules';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { downloadView, type DownloadView } from '@/lib/content/downloads';
import { localize } from '@/lib/content/localize';
import {
  demoCtaFor,
  moduleStateFor,
  type ModuleState,
  type ProductDemoCta,
} from '@/lib/content/productStatus';
import { getContent, type ContentSnapshot } from '@/lib/content/source';
import { seoView, type SeoView } from '@/lib/content/seo';
import type { Localized, Product, ProductStatus, RichTextBlock } from '@/types/content';

export interface ProductModuleView {
  key: string;
  icon: LucideIcon;
  name: string;
  description: string;
  state: ModuleState;
}

export interface ProductScreenshotView {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProductView {
  slug: string;
  href: string;
  icon: LucideIcon;
  name: string;
  tagline: string;
  summary: string;
  bestFor?: string;
  helpsYou?: string;
  body: RichTextBlock[];
  status: ProductStatus;
  demoCta: ProductDemoCta | null;
  /** Booking link carrying the product (?product=<slug>). */
  demoHref: string;
  brochure?: DownloadView;
  modules: ProductModuleView[];
  screenshots: ProductScreenshotView[];
  /** Labelled placeholder frames (temporary; 0 once real images exist). */
  screenshotPlaceholders: number;
  seo: SeoView;
  /** INTERIM English-fallback marker until the Sprint 38 decision. */
  lang?: 'en';
}

const ICON_BY_HREF = new Map(megaMenus.products.items.map((item) => [item.href, item.icon]));

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

function toView(content: ContentSnapshot, product: Product, locale: Locale): ProductView {
  const slug = product.slug.current;
  const href = dynamicRoutes.product(slug);
  const fallback = locale === 'ar' && product.translation.ar === 'missing';
  const screenshots = product.screenshots.map((shot) => ({
    src: shot.assetRef,
    alt: text(shot.alt, locale),
    width: shot.width,
    height: shot.height,
  }));

  return {
    slug,
    href,
    icon: ICON_BY_HREF.get(href) ?? Package,
    name: text(product.name, locale),
    tagline: text(product.tagline, locale),
    summary: text(product.summary, locale),
    bestFor: product.bestFor ? text(product.bestFor, locale) : undefined,
    helpsYou: product.helpsYou ? text(product.helpsYou, locale) : undefined,
    body: text(product.body, locale),
    status: product.status,
    demoCta: demoCtaFor(product.status, product.demoEligible),
    demoHref: bookingLinkFor({ product: slug }),
    brochure: downloadView(content, product.brochure, locale),
    modules: product.modules.map((module) => ({
      key: module._key,
      icon: moduleIcon(module._key),
      name: text(module.name, locale),
      description: text(module.description, locale),
      state: moduleStateFor(product.status, module.available),
    })),
    screenshots,
    screenshotPlaceholders:
      screenshots.length > 0 || !samplesEnabled ? 0 : (screenshotPlaceholders[slug] ?? 0),
    seo: seoView(product, locale),
    lang: fallback ? 'en' : undefined,
  };
}

/** All products in display order. */
export async function getAllProducts(locale: Locale): Promise<ProductView[]> {
  const content = await getContent();
  return [...content.products]
    .sort((a, b) => a.order - b.order)
    .map((product) => toView(content, product, locale));
}

/** One product by slug, or undefined when it does not exist. */
export async function getProductBySlug(
  slug: string,
  locale: Locale,
): Promise<ProductView | undefined> {
  const content = await getContent();
  const product = content.products.find((item) => item.slug.current === slug);
  return product ? toView(content, product, locale) : undefined;
}

/** Slugs for static generation ("compare" is a separate static route). */
export async function getProductSlugs(): Promise<string[]> {
  return (await getContent()).products.map((product) => product.slug.current);
}
