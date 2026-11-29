'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { QuickLinks } from '@/components/search/quickLinks';
import { SearchForm } from '@/components/search/searchForm';
import { Dialog } from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';

interface SearchLauncherProps {
  className?: string;
}

// Navbar search icon + search dialog. Ctrl+K / Cmd+K opens it from anywhere.
export function SearchLauncher({ className }: SearchLauncherProps) {
  const t = useTranslations('Search');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // The dialog focuses its first control; move focus to the search field.
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t('open')}
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => setOpen(true)}
        className={cn(
          'border-border bg-card text-foreground hover:bg-border focus-visible:ring-ring inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:outline-none',
          className,
        )}
      >
        <Search size={18} aria-hidden="true" />
      </button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('dialogTitle')}
        className="w-[min(92vw,40rem)]"
      >
        <SearchForm
          id={`${id}-input`}
          inputRef={inputRef}
          onSubmitted={() => setOpen(false)}
          className="mt-6"
        />
        <QuickLinks onNavigate={() => setOpen(false)} className="mt-6" />
        <p className="text-muted mt-6 text-xs">{t('shortcutHint')}</p>
      </Dialog>
    </>
  );
}
