import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { OfferingCard } from '@/components/sections/home/offeringCard';
import { ProductStatusBadge } from '@/components/shared/productStatusBadge';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { megaMenus } from '@/config/navigation';
import { staticRoutes } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { getAllProducts } from '@/lib/content/products';
import { rtlMirror } from '@/lib/utils/direction';

const TITLE_ID = 'home-products-title';

// Homepage products section: product data and release-status badges come
// from the product repository (Sprint 21).
export function ProductsSection() {
  const t = useTranslations('Home.products');
  const m = useTranslations('MegaMenu');
  const locale = useLocale();
  const products = getAllProducts(locale);

  return (
    <Section labelledBy={TITLE_ID}>
      <SectionHeader
        titleId={TITLE_ID}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        action={
          <Button variant="surface" size="md" href={megaMenus.products.viewAllHref}>
            {m('products.viewAll')}
          </Button>
        }
      />

      <Reveal className="reveal-stagger mt-16 grid w-full gap-6 md:grid-cols-2">
        {products.map((product, index) => (
          <div key={product.slug} className="h-full" style={{ '--i': index } as CSSProperties}>
            <OfferingCard
              index={index}
              icon={product.icon}
              title={product.name}
              description={product.tagline}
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
  );
}
