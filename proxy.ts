import createMiddleware from 'next-intl/middleware';
import { routing } from '@/i18n/routing';

// Next 16 "proxy" (formerly middleware): adds the locale prefix and
// negotiates the language for the root URL.
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals, Vercel internals and any file with an
  // extension (images, fonts, robots.txt, sitemap.xml, PDFs).
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
