import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface GradientTextProps {
  children: ReactNode;
  className?: string;
}

// Animated brand-gradient text. Uses the themed token so the light theme
// substitutes a legible gradient (cyan on white is only 1.75:1).
export function GradientText({ children, className }: GradientTextProps) {
  return (
    <span
      className={cn(
        'animate-gradient-shift bg-size-[200%_auto] bg-clip-text text-transparent',
        className,
      )}
      style={{ backgroundImage: 'var(--background-image-gradient-text)' }}
    >
      {children}
    </span>
  );
}
