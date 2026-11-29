import type { InputHTMLAttributes } from 'react';
import { controlClasses } from '@/components/ui/field';
import { cn } from '@/lib/utils/cn';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlClasses, className)} {...props} />;
}
