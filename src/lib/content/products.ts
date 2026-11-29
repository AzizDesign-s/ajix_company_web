import { Package, type LucideIcon } from 'lucide-react';
import { products } from '@/content/products';
import { megaMenus } from '@/config/navigation';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import { demoCtaFor, type ProductDemoCta } from '@/lib/content/productStatus';
import type { Localized, Product, ProductStatus, RichTextBlock } from '@/types/content';

export interface ProductView {
  slug: string;
  href: string;
  icon: LucideIcon;
  name: string;
  tagline: string;
  summary: string;
  body: RichTextBlock[];
  status: ProductStatus;
  demoCta: ProductDemoCta | null;
  seoTitle?: string;
  seoDescription?: string;
  /** INTERIM English-fallback marker until the Sprint 38 decision. */
  lang?: 'en';
}

const ICON_BY_HREF = new Map(megaMenus.products.items.map((item) => [item.href, item.icon]));

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

function toView(product: Product, locale: Locale): ProductView {
  const href = dynamicRoutes.product(product.slug.current);
  const fallback = locale === 'ar' && product.translation.ar === 'missing';

  return {
    slug: product.slug.current,
    href,
    icon: ICON_BY_HREF.get(href) ?? Package,
    name: text(product.name, locale),
    tagline: text(product.tagline, locale),
    summary: text(product.summary, locale),
    body: text(product.body, locale),
    status: product.status,
    demoCta: demoCtaFor(product.status, product.demoEligible),
    seoTitle: product.seo?.title ? text(product.seo.title, locale) : undefined,
    seoDescription: product.seo?.description ? text(product.seo.description, locale) : undefined,
    lang: fallback ? 'en' : undefined,
  };
}

/** All products in display order. */
export function getAllProducts(locale: Locale): ProductView[] {
  return [...products].sort((a, b) => a.order - b.order).map((product) => toView(product, locale));
}

/** One product by slug, or undefined when it does not exist. */
export function getProductBySlug(slug: string, locale: Locale): ProductView | undefined {
  const product = products.find((item) => item.slug.current === slug);
  return product ? toView(product, locale) : undefined;
}

/** Slugs for static generation ("compare" is reserved for a static route). */
export function getProductSlugs(): string[] {
  return products.map((product) => product.slug.current);
}
