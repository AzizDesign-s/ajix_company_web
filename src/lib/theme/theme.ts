// Theme preference model shared by the inline init script and the client hook.
export const THEME_STORAGE_KEY = 'ajix-theme';

export const themePreferences = ['light', 'dark', 'system'] as const;

export type ThemePreference = (typeof themePreferences)[number];

export type ResolvedTheme = 'light' | 'dark';

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

// Runs in <head> before first paint, so the correct theme is applied with no
// flash. Default is "system"; a device with no light preference gets the
// brand's dark theme. Any storage failure falls back to dark.
export const themeInitScript = `(function(){try{var p=localStorage.getItem('${THEME_STORAGE_KEY}');if(p!=='light'&&p!=='dark'&&p!=='system'){p='system';}var r=p==='system'?(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):p;var d=document.documentElement;d.setAttribute('data-theme',r);d.style.colorScheme=r;}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;
