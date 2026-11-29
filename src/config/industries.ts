import { Building2, Car, Hotel, ShoppingBag, Sofa, type LucideIcon } from 'lucide-react';
import { industrySlugs } from '@/config/catalog';
import { dynamicRoutes } from '@/config/routes';

// Labels live in messages/*.json under "Industries.items".
export type IndustryKey = 'automotive' | 'realEstate' | 'hospitality' | 'retail' | 'interiorDesign';

export interface IndustryItem {
  key: IndustryKey;
  href: string;
  icon: LucideIcon;
}

// Confirmed target industries (Sprint 15). Pages arrive in Sprint 27.
export const industries: readonly IndustryItem[] = [
  { key: 'automotive', href: dynamicRoutes.industry(industrySlugs.automotive), icon: Car },
  { key: 'realEstate', href: dynamicRoutes.industry(industrySlugs.realEstate), icon: Building2 },
  { key: 'hospitality', href: dynamicRoutes.industry(industrySlugs.hospitality), icon: Hotel },
  { key: 'retail', href: dynamicRoutes.industry(industrySlugs.retail), icon: ShoppingBag },
  { key: 'interiorDesign', href: dynamicRoutes.industry(industrySlugs.interiorDesign), icon: Sofa },
];
