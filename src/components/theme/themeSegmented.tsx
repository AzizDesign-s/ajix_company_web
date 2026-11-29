'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { THEME_ICONS } from '@/components/theme/themeIcons';
import { useTheme } from '@/components/theme/useTheme';
import { themePreferences } from '@/lib/theme/theme';
import { cn } from '@/lib/utils/cn';

interface ThemeSegmentedProps {
  className?: string;
}

// Full-width theme control for the mobile drawer. Native radio inputs give
// arrow-key navigation and correct screen-reader semantics for free.
export function ThemeSegmented({ className }: ThemeSegmentedProps) {
  const t = useTranslations('Theme');
  const { preference, setPreference } = useTheme();
  const name = useId();

  return (
    <fieldset className={cn('flex flex-col gap-2', className)}>
      <legend className="text-muted mb-2 text-xs font-semibold tracking-widest uppercase">
        {t('label')}
      </legend>
      <div className="border-border bg-card grid grid-cols-3 gap-1 rounded-full border p-1">
        {themePreferences.map((option) => {
          const Icon = THEME_ICONS[option];
          const id = `${name}-${option}`;
          return (
            <div key={option}>
              <input
                id={id}
                type="radio"
                name={name}
                value={option}
                checked={preference === option}
                onChange={() => setPreference(option)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className="text-muted peer-checked:bg-primary peer-checked:text-on-accent peer-focus-visible:ring-ring flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-sm font-medium transition-colors peer-focus-visible:ring-2"
              >
                <Icon size={16} aria-hidden="true" />
                {t(option)}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
