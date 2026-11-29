import { productSlugs } from '@/config/catalog';
import { dynamicRoutes, staticRoutes } from '@/config/routes';

// Quick links shown in the search dialog and on empty / no-result searches
// (Sprint 32). Labels live in messages: Search.quickLinks.
export const searchQuickLinks = [
  { key: 'services', href: staticRoutes.services },
  { key: 'crm', href: dynamicRoutes.product(productSlugs.crm) },
  { key: 'hrms', href: dynamicRoutes.product(productSlugs.hrms) },
  { key: 'work', href: staticRoutes.work },
  { key: 'careers', href: staticRoutes.careers },
] as const;
