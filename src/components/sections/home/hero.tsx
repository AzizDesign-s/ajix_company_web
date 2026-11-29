import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { OrbitVisual } from '@/components/sections/home/orbitVisual';
import { GlowBadge } from '@/components/shared/glowBadge';
import { GridBackground } from '@/components/shared/gridBackground';
import { Magnetic } from '@/components/shared/magnetic';
import { Spotlight } from '@/components/shared/spotlight';
import { Button } from '@/components/ui/button';
import { ScrollIndicator } from '@/components/ui/scrollIndicator';
import { StatCard } from '@/components/ui/statCard';
import { ctaLinks } from '@/config/cta';
import { rtlMirror } from '@/lib/utils/direction';

// Staggered CSS entrance (badge → heading → text → buttons → orbit). Present
// in the server HTML and painted before hydration, as in the reference.
const reveal = (index: number) => ({ '--reveal-delay': `${100 + index * 120}ms` }) as CSSProperties;

// Corporate hero (Sprint 13), preserving the reference composition.
export function Hero() {
  const t = useTranslations('Home.hero');
  const n = useTranslations('Navigation');

  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden px-4"
    >
      <GridBackground />

      <div className="pointer-events-none absolute inset-0 z-1">
        <Spotlight className="-top-40 -left-10 h-screen md:-top-20 md:-left-32" fill="white" />
        <Spotlight className="top-10 left-full h-[80vh] w-[50vw]" fill="cyan" />
        <Spotlight className="top-80 left-full h-[60vh] w-[20vw]" fill="white" />
        <Spotlight className="top-28 left-80 h-[80vh] w-[50vw]" fill="blue" />
      </div>

      <div className="relative flex flex-col items-center gap-1 pt-36 md:pt-40">
        <div className="z-10 flex flex-col items-center gap-6 px-4 text-center">
          <div className="hero-reveal" style={reveal(0)}>
            <GlowBadge>{t('badge')}</GlowBadge>
          </div>

          <h1
            id="hero-title"
            className="font-heading text-foreground hero-reveal max-w-4xl text-3xl font-bold sm:text-4xl md:text-6xl"
            style={reveal(1)}
          >
            {t.rich('title', {
              highlight: (chunks) => (
                <span
                  className="bg-clip-text text-transparent"
                  style={{ backgroundImage: 'var(--background-image-gradient-text)' }}
                >
                  {chunks}
                </span>
              ),
            })}
          </h1>

          <p className="text-muted hero-reveal max-w-2xl leading-relaxed" style={reveal(2)}>
            {t('description')}
          </p>

          <div
            className="hero-reveal flex flex-wrap items-center justify-center gap-4"
            style={reveal(3)}
          >
            <Magnetic>
              <Button
                variant="gradient"
                size="lg"
                href={ctaLinks.getQuote}
                icon={<ArrowUpRight size={16} aria-hidden="true" className={rtlMirror} />}
              >
                {n('getQuote')}
              </Button>
            </Magnetic>
            <Magnetic>
              <Button variant="surface" size="lg" href={ctaLinks.bookAppointment}>
                {n('bookAppointment')}
              </Button>
            </Magnetic>
          </div>
        </div>

        <div
          className="hero-reveal relative mt-8 flex items-center justify-center pb-24"
          style={reveal(4)}
        >
          <StatCard
            value={t('cards.products.value')}
            label={t('cards.products.label')}
            delayMs={600}
            className="absolute -start-40 top-2/5 z-1 hidden -translate-y-1/2 lg:block"
          />
          <OrbitVisual className="h-105 w-105 max-w-[88vw]" />
          <StatCard
            value={t('cards.languages.value')}
            label={t('cards.languages.label')}
            delayMs={800}
            className="absolute -end-36 top-3/5 z-1 hidden -translate-y-1/2 lg:block"
          />
        </div>
      </div>

      <ScrollIndicator />
    </section>
  );
}
