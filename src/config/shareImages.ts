import type { Locale } from '@/i18n/routing';

export interface ShareImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

// Default social sharing images, created by scripts/createShareImages.mjs.
export const shareImages: Record<Locale, ShareImage> = {
  en: {
    url: '/images/share/ajix-share-en.png',
    alt: 'AjiX Technologies: software and digital solutions for businesses in the UAE',
    width: 1200,
    height: 630,
  },
  ar: {
    url: '/images/share/ajix-share-ar.png',
    alt: 'AjiX Technologies: برمجيات وحلول رقمية للشركات في الإمارات',
    width: 1200,
    height: 630,
  },
};
