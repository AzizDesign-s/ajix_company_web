import { useTranslations } from 'next-intl';

// "Scroll" cue at the bottom of the hero (reference design), CSS-animated.
export function ScrollIndicator() {
  const t = useTranslations('Home.hero');

  return (
    <div
      aria-hidden="true"
      className="fade-in-late absolute inset-x-0 bottom-10 mx-auto hidden w-fit flex-col items-center gap-2 md:flex"
    >
      <span className="text-muted-foreground text-xs font-medium tracking-widest uppercase">
        {t('scroll')}
      </span>
      <div className="scroll-cue border-border h-9 w-5 rounded-full border p-1">
        <div className="bg-gradient-primary mx-auto h-1.5 w-1.5 rounded-full" />
      </div>
    </div>
  );
}
