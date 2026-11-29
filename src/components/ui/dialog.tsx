'use client';

import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils/cn';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** Rendered as the dialog heading and used as its accessible name. */
  title: string;
  children: ReactNode;
  className?: string;
}

/**
 * Modal dialog on the native <dialog> element: showModal() provides focus
 * trapping, inert background, Escape-to-close and top-layer stacking.
 * Added on top: focus restored to the opener, backdrop click closes, page
 * scroll locked while open, reduced-motion aware entrance.
 */
export function Dialog({ open, onClose, title, children, className }: DialogProps) {
  const t = useTranslations('Common');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  const close = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (open) return;
    document.body.style.overflow = '';
    openerRef.current?.focus?.();
    openerRef.current = null;
  }, [open]);

  // Unmounting while open would otherwise leave the page unscrollable.
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={close}
      onClick={(event) => {
        // A click on the <dialog> element itself (not its content) is a
        // backdrop click.
        if (event.target === dialogRef.current) close();
      }}
      className={cn(
        'bg-card/95 text-foreground border-border backdrop:bg-background/80 m-auto w-[min(92vw,56rem)] rounded-2xl border p-0 shadow-2xl backdrop:backdrop-blur-sm',
        'open:animate-[hero-reveal_280ms_ease-out] motion-reduce:open:animate-none',
        className,
      )}
    >
      <div className="relative max-h-[86vh] overflow-y-auto p-6 md:p-8">
        <button
          type="button"
          onClick={close}
          aria-label={t('close')}
          className="border-border text-muted hover:text-foreground hover:bg-card focus-visible:ring-ring absolute end-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <X size={16} aria-hidden="true" />
        </button>

        <h2 id={titleId} className="font-heading pe-12 text-2xl font-semibold md:text-3xl">
          {title}
        </h2>

        {children}
      </div>
    </dialog>
  );
}
