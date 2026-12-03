// Content contracts for public CMS content (Sanity). These are the shapes the
// website reads; the matching Sanity schemas (studio/schemaTypes) must stay in
// sync with this file.
//
// Translation model (confirmed): one document per item, English and Arabic
// fields side by side, one stable _id and one English slug shared by both
// locales. English is the source language and is always present.
//
// Never store enquiries, applications, resumes or secrets in Sanity.

export type TranslationState = 'missing' | 'draft' | 'approved';

export interface Localized<T> {
  en: T;
  ar?: T;
}

export type LocalizedString = Localized<string>;

export interface RichTextBlock {
  _type: string;
  _key: string;
  [key: string]: unknown;
}

export type LocalizedRichText = Localized<RichTextBlock[]>;

export interface Reference {
  _ref: string;
}

export interface Slug {
  current: string;
}

export interface ImageAsset {
  assetRef: string;
  alt: LocalizedString;
  width: number;
  height: number;
}

export interface SeoFields {
  title?: LocalizedString;
  description?: LocalizedString;
  ogImage?: ImageAsset;
  noIndex?: boolean;
}

export interface BaseDocument {
  _id: string;
  _type: string;
  _updatedAt: string;
  translation: {
    ar: TranslationState;
  };
  seo?: SeoFields;
}

export interface SluggedDocument extends BaseDocument {
  slug: Slug;
}

export interface FaqItem extends BaseDocument {
  _type: 'faq';
  question: LocalizedString;
  answer: LocalizedRichText;
}

export interface Testimonial extends BaseDocument {
  _type: 'testimonial';
  quote: LocalizedString;
  personName: string;
  personRole?: LocalizedString;
  companyName?: string;
  /** Must be true before a testimonial can be published. */
  consentConfirmed: boolean;
}

export interface Download extends BaseDocument {
  _type: 'download';
  title: LocalizedString;
  kind: 'companyProfile' | 'brochure' | 'other';
  fileRef: string;
  fileSizeBytes: number;
}

export interface Service extends SluggedDocument {
  _type: 'service';
  title: LocalizedString;
  summary: LocalizedString;
  body: LocalizedRichText;
  deliverables: LocalizedString[];
  processSteps: LocalizedString[];
  faqs: Reference[];
  relatedCaseStudies: Reference[];
  order: number;
}

export type ProductStatus = 'concept' | 'development' | 'beta' | 'live';

export interface ProductModule {
  _key: string;
  name: LocalizedString;
  description: LocalizedString;
  /** Only verified, working functionality may be marked as available. */
  available: boolean;
}

export interface Product extends SluggedDocument {
  _type: 'product';
  name: LocalizedString;
  tagline: LocalizedString;
  summary: LocalizedString;
  /** Short "best for" line used on the comparison page. */
  bestFor?: LocalizedString;
  /** Short outcome line used on the comparison page. */
  helpsYou?: LocalizedString;
  body: LocalizedRichText;
  status: ProductStatus;
  demoEligible: boolean;
  modules: ProductModule[];
  /** Real screenshots only, with private data removed. */
  screenshots: ImageAsset[];
  brochure?: Reference;
  /** Shown only when verified; hidden by default. */
  loginUrl?: string;
  faqs: Reference[];
  order: number;
}

export interface Industry extends SluggedDocument {
  _type: 'industry';
  title: LocalizedString;
  summary: LocalizedString;
  body: LocalizedRichText;
  relatedServices: Reference[];
  relatedProducts: Reference[];
  relatedCaseStudies: Reference[];
}

export interface CaseStudyOutcome {
  _key: string;
  label: LocalizedString;
  value: string;
  /** Outcomes are published only when verified with the client. */
  verified: boolean;
}

export interface CaseStudy extends SluggedDocument {
  _type: 'caseStudy';
  title: LocalizedString;
  clientName?: string;
  /** Confirms the client approved publication. Required before publishing. */
  publicationApproved: boolean;
  summary: LocalizedString;
  body: LocalizedRichText;
  coverImage: ImageAsset;
  services: Reference[];
  industries: Reference[];
  outcomes: CaseStudyOutcome[];
  publishedAt: string;
}

export type InsightCategory = 'article' | 'news' | 'productUpdate';

export interface Insight extends SluggedDocument {
  _type: 'insight';
  title: LocalizedString;
  excerpt: LocalizedString;
  body: LocalizedRichText;
  category: InsightCategory;
  coverImage?: ImageAsset;
  /** Optional individual byline; defaults to the company team. */
  authorName?: string;
  /** Only approved posts are rendered. */
  publicationApproved: boolean;
  publishedAt: string;
}

export type EmploymentType = 'fullTime' | 'partTime' | 'contract' | 'internship';

/** Stable department keys (labels live in messages: CareersPage.departments). */
export type JobDepartment = 'engineering' | 'design' | 'marketing' | 'sales' | 'operations';

export interface Job extends SluggedDocument {
  _type: 'job';
  title: LocalizedString;
  department: JobDepartment;
  location: LocalizedString;
  employmentType: EmploymentType;
  summary: LocalizedString;
  body: LocalizedRichText;
  status: 'open' | 'closed';
  /** ISO date-time (e.g. 2026-12-31T23:59:59+04:00). Expired jobs are treated as closed. */
  closesAt?: string;
  publishedAt: string;
}

export interface Campaign extends SluggedDocument {
  _type: 'campaign';
  title: LocalizedString;
  summary: LocalizedString;
  body: LocalizedRichText;
  /** Preselected in the enquiry form. Set a service or a product, not both. */
  service?: Reference;
  product?: Reference;
  /** ISO date-times. Outside this window the campaign is not shown. */
  startsAt?: string;
  endsAt?: string;
}

export interface LegalPage extends SluggedDocument {
  _type: 'legalPage';
  kind: 'privacyPolicy' | 'termsAndConditions';
  title: LocalizedString;
  body: LocalizedRichText;
  /** Legal pages are published only after review. */
  reviewedAt?: string;
  effectiveFrom?: string;
}

export interface SiteSettings extends BaseDocument {
  _type: 'siteSettings';
  companyName: LocalizedString;
  contactEmail?: string;
  /** Digits only, international format; hidden while unset. */
  whatsappNumber?: string;
  bookingUrls: {
    consultation?: string;
    productDemo?: string;
  };
  socialLinks: {
    _key: string;
    platform: string;
    url: string;
  }[];
}

export interface TeamMember extends BaseDocument {
  _type: 'teamMember';
  name: LocalizedString;
  role: LocalizedString;
  photo?: ImageAsset;
  /** Must be true before a person can be published. */
  consentConfirmed: boolean;
  order: number;
}

export interface ClientLogo extends BaseDocument {
  _type: 'clientLogo';
  companyName: string;
  /** Path or asset reference to the approved logo file (SVG/PNG). */
  logoRef: string;
  width: number;
  height: number;
  /** Must be true (client permission) before a logo can be published. */
  consentConfirmed: boolean;
  order: number;
}
