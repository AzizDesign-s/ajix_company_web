import { notFound } from 'next/navigation';

// Any unknown path inside a locale renders the localized 404 page
// (app/[locale]/not-found.tsx) with a real 404 status.
export default function CatchAllPage() {
  notFound();
}
