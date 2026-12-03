import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Download } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { ProductDemoSection } from '@/components/sections/products/productDemoSection';
import { ProductFeatures } from '@/components/sections/products/productFeatures';
import { ProductScreenshots } from '@/components/sections/products/productScreenshots';
import { ContactCta } from '@/components/shared/contactCta';
import { JsonLd } from '@/components/shared/jsonLd';
import { PageHeader } from '@/components/shared/pageHeader';
import { ProductStatusBadge } from '@/components/shared/productStatusBadge';
import { Reveal } from '@/components/shared/reveal';
import { RichText } from '@/components/shared/richText';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { quoteLinkFor } from '@/config/cta';
import { dynamicRoutes, staticRoutes } from '@/config/routes';
import { resolveLocale } from '@/i18n/params';
import { getAllProducts, getProductBySlug, getProductSlugs } from '@/lib/content/products';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { productData } from '@/lib/seo/structuredData';
import { rtlMirror } from '@/lib/utils/direction';

type ProductPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

// Only confirmed products exist; any other slug is a 404. ("compare" is a
// separate static route and takes precedence.)
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const product = await getProductBySlug(slug, locale);
  if (!product) return {};
  return buildPageMetadata({
    locale,
    path: dynamicRoutes.product(product.slug),
    title: product.name,
    description: product.summary,
    seo: product.seo,
  });
}

// Reusable product detail template. Every section after the header is
// optional and renders only with verified (or clearly labelled) content.
export default async function ProductPage({ params }: ProductPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const { slug } = await params;
  const product = await getProductBySlug(slug, locale);
  if (!product) notFound();

  const t = await getTranslations('ProductDetail');
  const c = await getTranslations('ProductCta');
  const n = await getTranslations('Navigation');
  const related = (await getAllProducts(locale)).filter((item) => item.slug !== product.slug);
  const quoteHref = quoteLinkFor({ product: product.slug });
  const showScreenshots = product.screenshots.length > 0 || product.screenshotPlaceholders > 0;

  const notes = [
    product.demoCta === 'requestPreviewDemo' ? c('previewNote') : null,
    product.brochure?.isPlaceholder ? t('brochurePlaceholder') : null,
  ].filter((note): note is string => note !== null);

  return (
    <main id="main-content">
      <JsonLd data={productData(product, locale)} />
      <PageHeader
        breadcrumbs={[
          { label: n('products'), href: staticRoutes.products },
          { label: product.name },
        ]}
        eyebrow={t('eyebrow')}
        title={product.name}
        englishOnly={Boolean(product.lang)}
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
              <Button variant="surface" size="md" href={product.demoHref}>
                {c(product.demoCta)}
              </Button>
            )}
            {product.brochure && (
              <Button
                variant="surface"
                size="md"
                href={product.brochure.href}
                download
                icon={<Download size={16} aria-hidden="true" />}
              >
                {t('downloadBrochure')}
              </Button>
            )}
          </>
        }
        note={
          notes.length > 0 ? (
            <div className="flex flex-col gap-1">
              {notes.map((note) => (
                <p key={note}>{note}</p>
              ))}
            </div>
          ) : undefined
        }
      />

      {product.body.length > 0 && (
        <Section labelledBy="product-overview-title" className="items-stretch">
          <SectionHeader titleId="product-overview-title" title={t('overview')} />
          <RichText blocks={product.body} className="mt-8 max-w-3xl" />
        </Section>
      )}

      {product.modules.length > 0 && (
        <ProductFeatures
          modules={product.modules}
          note={product.status === 'development' ? t('developmentNote') : undefined}
        />
      )}

      <ProductDemoSection slug={product.slug} />

      {showScreenshots && (
        <ProductScreenshots
          productName={product.name}
          screenshots={product.screenshots}
          placeholders={product.screenshotPlaceholders}
        />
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
