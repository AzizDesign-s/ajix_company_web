import { siteConfig } from '@/config/site';

// Temporary foundation page. Replaced by the corporate homepage in Phase 04.
export default function HomePage() {
  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center"
    >
      <h1 className="text-3xl font-bold">{siteConfig.name}</h1>
      <p>Foundation build. Company pages are added in later sprints.</p>
    </main>
  );
}
