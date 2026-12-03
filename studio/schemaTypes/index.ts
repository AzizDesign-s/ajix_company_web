import { campaign } from './campaign';
import {
  caseStudy,
  clientLogo,
  download,
  faq,
  industry,
  insight,
  job,
  legalPage,
  product,
  service,
  siteSettings,
  teamMember,
  testimonial,
} from './documents';
import {
  imageWithAlt,
  localeBlockContent,
  localeString,
  localeText,
  seo,
  translationStatus,
} from './objects';

// Must stay in sync with the website contract in src/types/content.ts.
export const schemaTypes = [
  localeString,
  localeText,
  localeBlockContent,
  translationStatus,
  imageWithAlt,
  seo,
  siteSettings,
  service,
  product,
  faq,
  industry,
  caseStudy,
  insight,
  job,
  testimonial,
  clientLogo,
  teamMember,
  download,
  campaign,
  legalPage,
];