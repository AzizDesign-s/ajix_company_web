import { cloneElement, isValidElement, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils/cn';

interface FieldProps {
  id: string;
  label: string;
  children: ReactNode;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

// Screen readers announce "required" (the * is visual only). File inputs do
// not support aria-required.
function withRequired(control: ReactNode): ReactNode {
  if (!isValidElement<{ type?: string; 'aria-required'?: boolean }>(control)) return control;
  if (control.props.type === 'file') return control;
  return cloneElement(control, { 'aria-required': true });
}

/**
 * Wraps a control with its label, optional hint and error.
 * The control should set aria-describedby={describedBy(id, hasHint, hasError)}
 * and aria-invalid, so the ids are derived from one place.
 */
export function Field({ id, label, children, error, hint, required, className }: FieldProps) {
  const t = useTranslations('Forms');

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="text-foreground text-sm font-medium">
        {label}
        {required ? (
          <span className="text-primary ms-1" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="text-muted ms-2 text-xs font-normal">{t('optional')}</span>
        )}
      </label>

      {hint && (
        <p id={`${id}-hint`} className="text-muted text-xs">
          {hint}
        </p>
      )}

      {required ? withRequired(children) : children}

      {/* Announced as it appears, so screen-reader users hear the problem
          without re-traversing the form. */}
      <p id={`${id}-error`} role="alert" className={cn('text-danger text-xs', !error && 'sr-only')}>
        {error ?? ''}
      </p>
    </div>
  );
}

export function describedBy(id: string, hasHint: boolean, hasError: boolean): string | undefined {
  const ids = [hasHint ? `${id}-hint` : null, hasError ? `${id}-error` : null].filter(Boolean);
  return ids.length ? ids.join(' ') : undefined;
}

export const controlClasses =
  'border-border bg-card text-foreground placeholder:text-muted focus-visible:ring-ring aria-[invalid=true]:border-danger w-full rounded-lg border px-4 py-3 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60';
