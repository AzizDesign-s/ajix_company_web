'use client';

import { useCallback, useSyncExternalStore } from 'react';
import {
  isThemePreference,
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemePreference,
} from '@/lib/theme/theme';

const LIGHT_QUERY = '(prefers-color-scheme: light)';
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function readPreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

function resolve(preference: ThemePreference): ResolvedTheme {
  if (preference !== 'system') return preference;
  return window.matchMedia(LIGHT_QUERY).matches ? 'light' : 'dark';
}

function applyTheme(preference: ThemePreference) {
  const resolved = resolve(preference);
  const root = document.documentElement;
  root.setAttribute('data-theme', resolved);
  root.style.colorScheme = resolved;
}

function readResolvedTheme(): ResolvedTheme {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  const media = window.matchMedia(LIGHT_QUERY);
  const handleMediaChange = () => {
    if (readPreference() === 'system') applyTheme('system');
    emit();
  };
  // Keeps every open tab in sync when the preference changes in another tab.
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    applyTheme(readPreference());
    emit();
  };

  media.addEventListener('change', handleMediaChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    listeners.delete(listener);
    media.removeEventListener('change', handleMediaChange);
    window.removeEventListener('storage', handleStorage);
  };
}

const getServerPreference = (): ThemePreference => 'system';
const getServerResolvedTheme = (): ResolvedTheme => 'dark';

export function useTheme() {
  const preference = useSyncExternalStore(subscribe, readPreference, getServerPreference);
  const resolvedTheme = useSyncExternalStore(subscribe, readResolvedTheme, getServerResolvedTheme);

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage unavailable (private mode or blocked): apply for this page only.
    }
    applyTheme(next);
    emit();
  }, []);

  return { preference, resolvedTheme, setPreference };
}
