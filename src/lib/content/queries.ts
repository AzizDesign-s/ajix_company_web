// GROQ for all published public content (Sprint 37). Projections return the
// exact contract shapes in src/types/content.ts, so the repositories work the
// same with Sanity and with the local files. Unapproved or unconsented items
// are filtered here as well as in the repositories.

const BASE = `_id, _type, _updatedAt, "translation": coalesce(translation, {"ar": "draft"})`;
const IMAGE = `{ "assetRef": asset->url, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height }`;
const SEO = `"seo": seo{ title, description, noIndex, "ogImage": ogImage${IMAGE} }`;
const REFS = (field: string) => `"${field}": coalesce(${field}[]{_ref}, [])`;
const RICH = (field: string) => `"${field}": {"en": coalesce(${field}.en, []), "ar": ${field}.ar}`;
const SLUGGED = `defined(slug.current)`;

export const CONTENT_QUERY = `{
  "services": *[_type == "service" && ${SLUGGED}] | order(order asc) {
    ${BASE}, ${SEO}, slug, order, title, summary, ${RICH('body')},
    "deliverables": coalesce(deliverables, []),
    "processSteps": coalesce(processSteps, []),
    ${REFS('faqs')}, ${REFS('relatedCaseStudies')}
  },
  "faqs": *[_type == "faq"] { ${BASE}, question, ${RICH('answer')} },
  "products": *[_type == "product" && ${SLUGGED}] | order(order asc) {
    ${BASE}, ${SEO}, slug, order, name, tagline, summary, bestFor, helpsYou, ${RICH('body')},
    status, "demoEligible": coalesce(demoEligible, false),
    "modules": coalesce(modules[]{ _key, name, description, "available": coalesce(available, false) }, []),
    "screenshots": coalesce(screenshots[]${IMAGE}, []),
    "brochure": brochure{_ref}, loginUrl, ${REFS('faqs')}
  },
  "industries": *[_type == "industry" && ${SLUGGED}] {
    ${BASE}, ${SEO}, slug, title, summary, ${RICH('body')},
    ${REFS('relatedServices')}, ${REFS('relatedProducts')}, ${REFS('relatedCaseStudies')}
  },
  "caseStudies": *[_type == "caseStudy" && publicationApproved == true && ${SLUGGED}] | order(publishedAt desc) {
    ${BASE}, ${SEO}, slug, title, clientName, publicationApproved, summary, ${RICH('body')},
    "coverImage": coverImage${IMAGE},
    ${REFS('services')}, ${REFS('industries')},
    "outcomes": coalesce(outcomes[]{ _key, label, value, "verified": coalesce(verified, false) }, []),
    publishedAt
  },
  "insights": *[_type == "insight" && publicationApproved == true && ${SLUGGED}] | order(publishedAt desc) {
    ${BASE}, ${SEO}, slug, title, category, excerpt, ${RICH('body')},
    "coverImage": coverImage${IMAGE}, authorName, publicationApproved, publishedAt
  },
  "jobs": *[_type == "job" && ${SLUGGED}] | order(publishedAt desc) {
    ${BASE}, ${SEO}, slug, title, department, location, employmentType, summary, ${RICH('body')},
    status, closesAt, publishedAt
  },
  "campaigns": *[_type == "campaign" && ${SLUGGED} && defined(title.en) && defined(summary.en)] {
    ${BASE}, ${SEO}, slug, title, summary, ${RICH('body')},
    "service": service{_ref}, "product": product{_ref}, startsAt, endsAt
  },
  "legalPages": *[_type == "legalPage" && defined(kind) && defined(title.en) && count(body.en) > 0] | order(reviewedAt desc, _updatedAt desc) {
    ${BASE}, ${SEO}, slug, kind, title, ${RICH('body')}, reviewedAt, effectiveFrom
  },
  "team": *[_type == "teamMember" && consentConfirmed == true] | order(order asc) {
    ${BASE}, name, role, "photo": photo${IMAGE}, consentConfirmed, order
  },
  "testimonials": *[_type == "testimonial" && consentConfirmed == true] {
    ${BASE}, quote, personName, personRole, companyName, consentConfirmed
  },
  "clientLogos": *[_type == "clientLogo" && consentConfirmed == true] | order(order asc) {
    ${BASE}, companyName, "logoRef": logo.asset->url,
    "width": coalesce(logo.asset->metadata.dimensions.width, 200),
    "height": coalesce(logo.asset->metadata.dimensions.height, 80),
    consentConfirmed, order
  },
  "downloads": *[_type == "download" && defined(file.asset)] {
    ${BASE}, title, kind, "fileRef": file.asset->url, "fileSizeBytes": coalesce(file.asset->size, 0)
  }
}`;
