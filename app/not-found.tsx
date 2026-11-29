import Link from 'next/link';
import './globals.css';

// Fallback for requests that never reach a locale (for example a missing
// file path). Locale-aware 404s are handled by app/[locale]/not-found.tsx.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="antialiased">
        <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
          <h1 className="text-3xl font-bold">Page not found</h1>
          <Link href="/en" className="underline">
            Go to the homepage
          </Link>
        </main>
      </body>
    </html>
  );
}
