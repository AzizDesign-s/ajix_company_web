import {
  Code,
  Globe,
  Handshake,
  Megaphone,
  MonitorSmartphone,
  Palette,
  Scale,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { productSlugs, serviceSlugs } from '@/config/catalog';
import { ctaLinks } from '@/config/cta';
import { dynamicRoutes, staticRoutes } from '@/config/routes';

// Label keys live in messages/*.json under "Navigation" and "MegaMenu".
export type NavigationKey =
  | 'services'
  | 'products'
  | 'work'
  | 'industries'
  | 'insights'
  | 'about'
  | 'careers'
  | 'contact'
  | 'bookAppointment'
  | 'privacyPolicy'
  | 'termsAndConditions';

export type MegaMenuKey = 'services' | 'products';

export interface NavigationItem {
  key: NavigationKey;
  href: string;
  /** When set, the item opens a mega menu (desktop) or a group (drawer). */
  menu?: MegaMenuKey;
}

export type MegaMenuItemKey =
  | 'customSoftware'
  | 'customWebsites'
  | 'uiUxDesign'
  | 'digitalMarketing'
  | 'graphicDesign'
  | 'crm'
  | 'hrms'
  | 'compare';

export interface MegaMenuItem {
  key: MegaMenuItemKey;
  href: string;
  icon: LucideIcon;
}

export interface MegaMenu {
  viewAllHref: string;
  items: readonly MegaMenuItem[];
  cta: {
    labelKey: 'getQuote' | 'bookAppointment';
    href: string;
  };
}

// Desktop navbar (confirmed Sprint 09).
export const primaryNavigation: readonly NavigationItem[] = [
  { key: 'services', href: staticRoutes.services, menu: 'services' },
  { key: 'products', href: staticRoutes.products, menu: 'products' },
  { key: 'work', href: staticRoutes.work },
  { key: 'industries', href: staticRoutes.industries },
  { key: 'insights', href: staticRoutes.insights },
  { key: 'about', href: staticRoutes.about },
];

// Mobile drawer only (below the primary items).
export const secondaryNavigation: readonly NavigationItem[] = [
  { key: 'careers', href: staticRoutes.careers },
  { key: 'contact', href: staticRoutes.contact },
  { key: 'bookAppointment', href: staticRoutes.bookAppointment },
];

// Footer columns (confirmed Sprint 11).
export const companyNavigation: readonly NavigationItem[] = [
  { key: 'about', href: staticRoutes.about },
  { key: 'work', href: staticRoutes.work },
  { key: 'industries', href: staticRoutes.industries },
  { key: 'insights', href: staticRoutes.insights },
  { key: 'careers', href: staticRoutes.careers },
];

export const contactNavigation: readonly NavigationItem[] = [
  { key: 'contact', href: staticRoutes.contact },
  { key: 'bookAppointment', href: ctaLinks.bookAppointment },
];

export const legalNavigation: readonly NavigationItem[] = [
  { key: 'privacyPolicy', href: staticRoutes.privacyPolicy },
  { key: 'termsAndConditions', href: staticRoutes.termsAndConditions },
];

// The single header call to action (confirmed Sprint 09).
export const headerCta = { href: ctaLinks.getQuote } as const;

// Mega menu content. Services: 5 confirmed services (UI/UX & Product Design
// confirmed as standalone in Sprint 19).
export const megaMenus: Record<MegaMenuKey, MegaMenu> = {
  services: {
    viewAllHref: staticRoutes.services,
    items: [
      {
        key: 'customSoftware',
        href: dynamicRoutes.service(serviceSlugs.customSoftware),
        icon: Code,
      },
      {
        key: 'customWebsites',
        href: dynamicRoutes.service(serviceSlugs.customWebsites),
        icon: Globe,
      },
      {
        key: 'uiUxDesign',
        href: dynamicRoutes.service(serviceSlugs.uiUxDesign),
        icon: MonitorSmartphone,
      },
      {
        key: 'digitalMarketing',
        href: dynamicRoutes.service(serviceSlugs.digitalMarketing),
        icon: Megaphone,
      },
      {
        key: 'graphicDesign',
        href: dynamicRoutes.service(serviceSlugs.graphicDesign),
        icon: Palette,
      },
    ],
    cta: { labelKey: 'getQuote', href: ctaLinks.getQuote },
  },
  products: {
    viewAllHref: staticRoutes.products,
    items: [
      { key: 'crm', href: dynamicRoutes.product(productSlugs.crm), icon: Handshake },
      { key: 'hrms', href: dynamicRoutes.product(productSlugs.hrms), icon: Users },
      { key: 'compare', href: staticRoutes.productCompare, icon: Scale },
    ],
    cta: { labelKey: 'bookAppointment', href: ctaLinks.bookAppointment },
  },
};
