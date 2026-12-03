'use client';

import './globals.css';

interface GlobalErrorProps {
  error: unknown;
  retry: () => void;
}

const VERSIONS = [
  {
    lang: 'en',
    dir: 'ltr',
    title: 'Something went wrong',
    text: 'The website could not be shown. Please try again.',
    retry: 'Try again',
    home: 'Go to the homepage',
    homeHref: '/en',
  },
  {
    lang: 'ar',
    dir: 'rtl',
    title: 'حدث خطأ ما',
    text: 'تعذر عرض الموقع. يرجى المحاولة مرة أخرى.',
    retry: 'حاول مرة أخرى',
    home: 'الانتقال إلى الصفحة الرئيسية',
    homeHref: '/ar',
  },
] as const;

// Last resort when even the layout fails (Sprint 43). The language is unknown
// at this point, so both are shown.
export default function GlobalError({ retry }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground antialiased">
        <title>Something went wrong | AjiX Technologies</title>
        <main className="flex min-h-dvh flex-col items-center justify-center gap-12 px-4 text-center">
          {VERSIONS.map((version) => (
            <section
              key={version.lang}
              lang={version.lang}
              dir={version.dir}
              className="flex flex-col items-center gap-4"
            >
              <h1 className="text-3xl font-bold">{version.title}</h1>
              <p>{version.text}</p>
              <div className="flex flex-wrap items-center justify-center gap-6">
                <button type="button" onClick={() => retry()} className="cursor-pointer underline">
                  {version.retry}
                </button>
                <a href={version.homeHref} className="underline">
                  {version.home}
                </a>
              </div>
            </section>
          ))}
        </main>
      </body>
    </html>
  );
}
