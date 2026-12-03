import Image from 'next/image';
import { ImageIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { SectionHeader } from '@/components/shared/sectionHeader';
import type { ProductScreenshotView } from '@/lib/content/products';
import { ContentText } from '@/components/shared/contentText';

const TITLE_ID = 'product-screenshots-title';

interface ProductScreenshotsProps {
  productName: string;
  screenshots: readonly ProductScreenshotView[];
  /** Temporary labelled frames while real screenshots are prepared. */
  placeholders: number;
}

// Real screenshots when present; otherwise clearly labelled placeholder
// frames (never imagery that poses as the product).
export function ProductScreenshots({
  productName,
  screenshots,
  placeholders,
}: ProductScreenshotsProps) {
  const t = useTranslations('ProductDetail');

  return (
    <Section labelledBy={TITLE_ID} className="items-stretch">
      <SectionHeader titleId={TITLE_ID} title={t('screenshots', { product: productName })} />
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {screenshots.map((shot) => (
          <figure
            key={shot.src}
            className="border-border bg-card overflow-hidden rounded-2xl border"
          >
            <Image
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="h-auto w-full"
            />
            <figcaption className="text-muted px-4 py-3 text-sm">
              <ContentText>{shot.alt}</ContentText>
            </figcaption>
          </figure>
        ))}

        {Array.from({ length: placeholders }, (_, index) => (
          <figure
            key={`placeholder-${index}`}
            data-placeholder="true"
            className="border-border bg-card/60 flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl border border-dashed"
          >
            <ImageIcon size={28} aria-hidden="true" className="text-muted" />
            <figcaption className="text-muted text-sm">{t('screenshotPlaceholder')}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
