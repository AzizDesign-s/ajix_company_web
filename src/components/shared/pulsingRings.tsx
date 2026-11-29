import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils/cn';

const RING_SIZES = [300, 460, 620, 780];

interface PulsingRingsProps {
  className?: string;
}

// Four concentric rings that gently breathe on a staggered loop. CSS-only
// (app/chrome.css), so it costs no JavaScript and respects reduced motion.
export function PulsingRings({ className }: PulsingRingsProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden',
        className,
      )}
    >
      {RING_SIZES.map((size, index) => (
        <div
          key={size}
          className="ring-breathe border-border/80 absolute rounded-full border"
          style={{ width: size, height: size, '--ring-delay': `${index * 0.6}s` } as CSSProperties}
        />
      ))}
    </div>
  );
}
