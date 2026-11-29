import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

type LogoVariant = 'full' | 'icon';

// "-dark" files are the white mark for dark backgrounds; "-light" files are
// the #000614 mark for light backgrounds. Dimensions match each SVG viewBox.
const LOGOS = {
  full: {
    dark: '/logo/ajix-full-dark.svg',
    light: '/logo/ajix-full-light.svg',
    width: 994,
    height: 193,
    sizeClassName: 'w-32',
  },
  icon: {
    dark: '/logo/ajix-icon-dark.svg',
    light: '/logo/ajix-icon-light.svg',
    width: 72,
    height: 42,
    sizeClassName: 'w-10',
  },
} as const;

interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  /** Preload the default (dark) mark when the logo is above the fold. */
  preload?: boolean;
}

// Both marks are rendered; CSS shows the one matching the active theme, so
// there is no flash and no client JavaScript. The images are decorative —
// the link's aria-label carries the accessible name.
export function Logo({ variant = 'full', className, preload = false }: LogoProps) {
  const t = useTranslations('Common');
  const logo = LOGOS[variant];

  return (
    <Link
      href="/"
      aria-label={t('homeLabel')}
      className={cn(
        'focus-visible:ring-ring inline-flex min-h-6 items-center rounded-md focus-visible:ring-2 focus-visible:outline-none',
        className,
      )}
    >
      <Image
        src={logo.dark}
        alt=""
        width={logo.width}
        height={logo.height}
        preload={preload}
        className={cn('light:hidden h-auto', logo.sizeClassName)}
      />
      <Image
        src={logo.light}
        alt=""
        width={logo.width}
        height={logo.height}
        className={cn('light:block hidden h-auto', logo.sizeClassName)}
      />
    </Link>
  );
}
