// Public Turnstile site key (Sprint 36), built into the page at build time.
// Empty means no widget is shown (the server then skips verification only if
// TURNSTILE_SECRET_KEY is also unset).
export const turnstileSiteKey: string | undefined =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || undefined;
