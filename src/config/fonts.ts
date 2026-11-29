import { Amiri, IBM_Plex_Sans_Arabic, Public_Sans } from 'next/font/google';

// Latin faces are preloaded (they carry the English LCP text). Arabic faces
// are not preloaded: the browser downloads them only when Arabic glyphs are
// actually rendered, so English pages never fetch them.

export const amiri = Amiri({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

export const amiriArabic = Amiri({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-amiri-arabic',
  display: 'swap',
  preload: false,
});

export const publicSans = Public_Sans({
  subsets: ['latin'],
  variable: '--font-public-sans',
  display: 'swap',
});

export const plexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-arabic',
  display: 'swap',
  preload: false,
});

export const fontVariables = [amiri, amiriArabic, publicSans, plexSansArabic]
  .map((font) => font.variable)
  .join(' ');
