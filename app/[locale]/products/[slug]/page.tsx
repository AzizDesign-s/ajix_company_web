import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { ProductStatusBadge } from '@/components/shared/productStatusBadge';
import { Reveal } from '@/components/shared/reveal';
import { RichText } from '@/components/shared/richText';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { ctaLinks, quoteLinkFor } from '@/config/cta';
import { dynamicRoutes, staticRoutes } from '@/config/routes';
import { resolveLocale } from '@/i18n/params';
import { getAllProducts, getProductBySlug, getProductSlugs } from '@/lib/content/products';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { rtlMirror } from '@/lib/utils/direction';

type ProductPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

// Only confirmed products exist; any other slug (including "compare" until
// its static page ships in Sprint 24) is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getProductSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const product = getProductBySlug(slug, locale);
  if (!product) return {};
  return buildPageMetadata({
    locale,
    path: dynamicRoutes.product(product.slug),
    title: product.seoTitle ?? product.name,
    description: product.seoDescription ?? product.summary,
  });
}

// Reusable product detail template (Sprint 21). Modules, screenshots and
// FAQs are added in Sprints 22–24 with verified content only.
export default async function ProductPage({ params }: ProductPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const { slug } = await params;
  const product = getProductBySlug(slug, locale);
  if (!product) notFound();

  const t = await getTranslations('ProductDetail');
  const c = await getTranslations('ProductCta');
  const n = await getTranslations('Navigation');
  const related = getAllProducts(locale).filter((item) => item.slug !== product.slug);
  const quoteHref = quoteLinkFor({ product: product.slug });

  return (
    <main id="main-content" lang={product.lang}>
      <PageHeader
        breadcrumbs={[
          { label: n('products'), href: staticRoutes.products },
          { label: product.name },
        ]}
        eyebrow={t('eyebrow')}
        title={product.name}
        description={product.summary}
        icon={product.icon}
        meta={<ProductStatusBadge status={product.status} />}
        actions={
          <>
            <Button
              variant="gradient"
              size="md"
              href={quoteHref}
              icon={<ArrowUpRight size={16} aria-hidden="true" className={rtlMirror} />}
            >
              {n('getQuote')}
            </Button>
            {product.demoCta && (
              <Button variant="surface" size="md" href={ctaLinks.requestDemo}>
                {c(product.demoCta)}
              </Button>
            )}
          </>
        }
        note={product.demoCta === 'requestPreviewDemo' ? c('previewNote') : undefined}
      />

      {product.body.length > 0 && (
        <Section labelledBy="product-overview-title" className="items-stretch">
          <SectionHeader titleId="product-overview-title" title={t('overview')} />
          <RichText blocks={product.body} className="mt-8 max-w-3xl" />
        </Section>
      )}

      {related.length > 0 && (
        <Section labelledBy="product-related-title">
          <SectionHeader titleId="product-related-title" title={t('related')} />
          <Reveal className="reveal-stagger mt-10 grid w-full gap-6 md:grid-cols-2">
            {related.map((item, index) => (
              <div key={item.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
                <OfferingCard
                  index={index}
                  icon={item.icon}
                  title={item.name}
                  description={item.tagline}
                  href={item.href}
                  linkLabel={t('explore')}
                  badge={<ProductStatusBadge status={item.status} />}
                />
              </div>
            ))}
          </Reveal>
        </Section>
      )}

      <ContactCta quoteHref={quoteHref} />
    </main>
  );
}
