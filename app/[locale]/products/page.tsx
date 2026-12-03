import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { ProductStatusBadge } from '@/components/shared/productStatusBadge';
import { Reveal } from '@/components/shared/reveal';
import { staticRoutes } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getAllProducts } from '@/lib/content/products';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { rtlMirror } from '@/lib/utils/direction';

type ProductsPageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: ProductsPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'ProductsPage' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.products,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function ProductsPage({ params }: ProductsPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('ProductsPage');
  const n = await getTranslations('Navigation');
  const m = await getTranslations('MegaMenu');
  const products = await getAllProducts(locale);

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('products') }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        englishOnly={products.some((item) => Boolean(item.lang))}
        description={t('description')}
      />

      <Section labelledBy="products-list-title" className="pt-0">
        <h2 id="products-list-title" className="sr-only">
          {t('listTitle')}
        </h2>
        <Reveal className="reveal-stagger grid w-full gap-6 md:grid-cols-2">
          {products.map((product, index) => (
            <div key={product.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
              <OfferingCard
                index={index}
                icon={product.icon}
                title={product.name}
                description={product.summary}
                href={product.href}
                linkLabel={t('explore')}
                badge={<ProductStatusBadge status={product.status} />}
              />
            </div>
          ))}
        </Reveal>

        <Link
          href={staticRoutes.productCompare}
          className="text-eyebrow focus-visible:ring-ring mt-8 inline-flex min-h-10 items-center gap-1 self-start rounded-md text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
        >
          {m('items.compare.title')}
          <ArrowRight size={14} aria-hidden="true" className={rtlMirror} />
        </Link>
      </Section>

      <ContactCta />
    </main>
  );
}
