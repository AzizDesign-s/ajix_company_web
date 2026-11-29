import type { SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { controlClasses } from '@/components/ui/field';
import { cn } from '@/lib/utils/cn';

export interface SelectOption {
  /** Stable value submitted with the form (never translated). */
  value: string;
  /** Visible, translated label. */
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: readonly SelectOption[];
  placeholder?: string;
}

// Native <select>: keyboard accessible, screen-reader correct and uses the
// platform picker on mobile. Pass defaultValue="" when using a placeholder.
export function Select({ options, placeholder, className, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select className={cn(controlClasses, 'appearance-none pe-10', className)} {...props}>
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        size={16}
        className="text-muted pointer-events-none absolute end-3 top-1/2 -translate-y-1/2"
      />
    </div>
  );
}
