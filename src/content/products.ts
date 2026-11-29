import type { Product } from '@/types/content';

// Local product content in the CMS contract shape (src/types/content.ts).
// Replaced by Sanity queries in Sprint 37; read only through
// src/lib/content/products.ts.
// Status confirmed by the owner (Sprint 21): both products in development,
// preview demos allowed. Modules and real screenshots arrive in Sprints
// 22–23 (verified features only). Arabic text is a draft.

const UPDATED = '2026-11-29T00:00:00.000Z';

export const products: readonly Product[] = [
  {
    _id: 'product-crm',
    _type: 'product',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'crm' },
    order: 1,
    name: { en: 'CRM Software', ar: 'برنامج إدارة علاقات العملاء (CRM)' },
    tagline: {
      en: 'Customer relationship management software.',
      ar: 'برنامج لإدارة علاقات العملاء.',
    },
    summary: {
      en: 'Customer relationship management software developed by AjiX Technologies.',
      ar: 'برنامج لإدارة علاقات العملاء من تطوير AjiX Technologies.',
    },
    body: { en: [], ar: [] },
    status: 'development',
    demoEligible: true,
    modules: [],
    screenshots: [],
    faqs: [],
  },
  {
    _id: 'product-hrms',
    _type: 'product',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'hrms' },
    order: 2,
    name: { en: 'HRMS Software', ar: 'برنامج إدارة الموارد البشرية (HRMS)' },
    tagline: {
      en: 'Human resource management software.',
      ar: 'برنامج لإدارة الموارد البشرية.',
    },
    summary: {
      en: 'Human resource management software developed by AjiX Technologies.',
      ar: 'برنامج لإدارة الموارد البشرية من تطوير AjiX Technologies.',
    },
    body: { en: [], ar: [] },
    status: 'development',
    demoEligible: true,
    modules: [],
    screenshots: [],
    faqs: [],
  },
];
