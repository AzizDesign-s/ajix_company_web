'use client';

import { useEffect, useState, type ReactNode } from 'react';

// True until the first page of the visit is shown. Never changes on the server.
let isFirstPage = true;

// Page content fades and rises in after a navigation (app/chrome.css). The
// first page of a visit shows at once, so its text is not delayed.
export function PageTransition({ children }: { children: ReactNode }) {
  const [animate] = useState(() => !isFirstPage);

  useEffect(() => {
    isFirstPage = false;
  }, []);

  return (
    <div className="page-transition" data-animate={animate ? 'true' : undefined}>
      {children}
    </div>
  );
}
