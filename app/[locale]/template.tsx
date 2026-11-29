import type { ReactNode } from 'react';

// Re-mounts on every navigation, so the page content plays the subtle
// fade-and-rise transition (app/chrome.css). Navbar and footer live in the
// layout and stay still. Disabled automatically for reduced motion.
export default function LocaleTemplate({ children }: { children: ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
