'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, options: Record<string, unknown>) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export type BotCheckState = 'loading' | 'ready' | 'error';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const LOAD_TIMEOUT_MS = 10_000;
let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('turnstile-load'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

interface TurnstileWidgetProps {
  siteKey: string;
  action: 'contact' | 'application';
  language: string;
  onStateChange: (state: BotCheckState) => void;
  /** Increment to get a fresh token (tokens are single-use). */
  resetSignal: number;
}

// Cloudflare Turnstile (Sprint 36). Loaded only where a form is shown; usually
// invisible ("interaction-only"). The token is added to the form as
// "cf-turnstile-response" and verified on the server.
export function TurnstileWidget({
  siteKey,
  action,
  language,
  onStateChange,
  resetSignal,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const onStateRef = useRef(onStateChange);

  useEffect(() => {
    onStateRef.current = onStateChange;
  });

  useEffect(() => {
    let cancelled = false;
    onStateRef.current('loading');
    const timer = window.setTimeout(() => {
      if (!widgetId.current) onStateRef.current('error');
    }, LOAD_TIMEOUT_MS);

    loadScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          language,
          appearance: 'interaction-only',
          callback: () => onStateRef.current('ready'),
          'error-callback': () => onStateRef.current('error'),
          'expired-callback': () => onStateRef.current('loading'),
        });
      })
      .catch(() => onStateRef.current('error'));

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey, action, language]);

  useEffect(() => {
    if (resetSignal === 0 || !widgetId.current || !window.turnstile) return;
    window.turnstile.reset(widgetId.current);
    onStateRef.current('loading');
  }, [resetSignal]);

  return <div ref={containerRef} />;
}
