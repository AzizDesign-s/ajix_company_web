import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { samplesEnabled } from '@/config/deployment';

// The preview pages are for local use and the automated tests. Online they do
// not exist (Sprint 44).
export default function PreviewLayout({ children }: { children: ReactNode }) {
  if (!samplesEnabled) notFound();
  return children;
}
