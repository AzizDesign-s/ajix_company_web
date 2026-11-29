import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'id'> {
  id: string;
  label: ReactNode;
  error?: string;
}

// Native checkbox with a 24px target (WCAG 2.5.8) and a clickable label.
export function Checkbox({ id, label, error, className, ...props }: CheckboxProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="accent-primary focus-visible:ring-ring h-6 w-6 shrink-0 cursor-pointer rounded focus-visible:ring-2 focus-visible:outline-none"
          {...props}
        />
        <label htmlFor={id} className="text-foreground cursor-pointer pt-0.5 text-sm">
          {label}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-danger text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
