import { createNavigation } from 'next-intl/navigation';
import { routing } from '@/i18n/routing';

// Locale-aware replacements for next/link and next/navigation. Always import
// Link, redirect, usePathname and useRouter from here inside the public site,
// so every internal link keeps the visitor's current language.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
