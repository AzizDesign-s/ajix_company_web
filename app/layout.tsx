import type { ReactNode } from 'react';

// The <html> element is rendered by app/[locale]/layout.tsx so that lang and
// dir always match the active locale. This root layout only passes through,
// and exists because app/not-found.tsx requires one.
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
