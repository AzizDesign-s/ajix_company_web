import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '@/lib/theme/theme';

export const THEME_ICONS = {
  light: Sun,
  dark: Moon,
  system: Monitor,
} as const satisfies Record<ThemePreference, typeof Sun>;
