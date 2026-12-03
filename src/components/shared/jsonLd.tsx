import type { JsonLdData } from '@/lib/seo/structuredData';

// Structured data for search engines; nothing is shown on the page. "<" is
// escaped so that content can never close the script tag.
export function JsonLd({ data }: { data: JsonLdData }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
