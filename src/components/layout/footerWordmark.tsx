import Image from 'next/image';
import { Reveal } from '@/components/shared/reveal';
import { siteConfig } from '@/config/site';

const WORDMARK_CLASSES = 'pointer-events-none h-auto w-48 sm:w-[320px] md:w-105 lg:w-130';

// Giant wordmark with a wipe reveal and the brand tagline (reference
// design). Decorative: the footer logo link already names the company.
export function FooterWordmark() {
  return (
    <Reveal className="flex flex-col items-center gap-4 py-10">
      <div className="reveal-wipe" aria-hidden="true">
        <Image
          src="/logo/ajix-full-dark.svg"
          alt=""
          width={994}
          height={193}
          className={`light:hidden ${WORDMARK_CLASSES}`}
        />
        <Image
          src="/logo/ajix-full-light.svg"
          alt=""
          width={994}
          height={193}
          className={`light:block hidden ${WORDMARK_CLASSES}`}
        />
      </div>
      <p
        lang="en"
        className="reveal-fade text-muted mt-3 text-xs font-medium tracking-[0.3em] uppercase"
      >
        {siteConfig.tagline}
      </p>
    </Reveal>
  );
}
