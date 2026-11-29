'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { THEME_ICONS } from '@/components/theme/themeIcons';
import { useTheme } from '@/components/theme/useTheme';
import { themePreferences, type ThemePreference } from '@/lib/theme/theme';
import { cn } from '@/lib/utils/cn';

interface ThemeSwitchProps {
  className?: string;
}

// Compact theme control for the floating navbar: an icon button that opens a
// menu of Light / Dark / System (WAI-ARIA menu button pattern with
// menuitemradio items). Keyboard: Enter/Space/ArrowDown open, arrows/Home/End
// move, Escape closes and returns focus, Tab closes.
export function ThemeSwitch({ className }: ThemeSwitchProps) {
  const t = useTranslations('Theme');
  const { preference, setPreference } = useTheme();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();
  const CurrentIcon = THEME_ICONS[preference];

  // Focus the checked option when the menu opens.
  useEffect(() => {
    if (!open) return;
    itemRefs.current[themePreferences.indexOf(preference)]?.focus();
  }, [open, preference]);

  // Close on a pointer press outside the button and menu.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  function closeMenu(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  function focusItem(index: number) {
    const count = themePreferences.length;
    itemRefs.current[(index + count) % count]?.focus();
  }

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = itemRefs.current.indexOf(document.activeElement as HTMLButtonElement);
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusItem(index + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusItem(index - 1);
        break;
      case 'Home':
        event.preventDefault();
        focusItem(0);
        break;
      case 'End':
        event.preventDefault();
        focusItem(themePreferences.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        closeMenu(true);
        break;
      case 'Tab':
        closeMenu(false);
        break;
      default:
        break;
    }
  }

  function select(option: ThemePreference) {
    setPreference(option);
    closeMenu(true);
  }

  return (
    <div className={cn('relative', className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={t('current', { mode: t(preference) })}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={handleButtonKeyDown}
        className="border-border bg-card text-foreground hover:bg-border focus-visible:ring-ring inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <CurrentIcon size={18} aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={t('label')}
          onKeyDown={handleMenuKeyDown}
          className="border-border bg-card shadow-card absolute end-0 top-full z-50 mt-2 flex min-w-44 flex-col gap-1 rounded-lg border p-1"
        >
          {themePreferences.map((option, index) => {
            const Icon = THEME_ICONS[option];
            const checked = option === preference;
            return (
              <button
                key={option}
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                tabIndex={-1}
                onClick={() => select(option)}
                className="text-foreground hover:bg-border focus-visible:bg-border focus-visible:ring-ring flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-start text-sm focus-visible:ring-2 focus-visible:outline-none"
              >
                <Icon size={16} aria-hidden="true" />
                <span className="flex-1">{t(option)}</span>
                {checked && <Check size={16} aria-hidden="true" className="text-primary" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
