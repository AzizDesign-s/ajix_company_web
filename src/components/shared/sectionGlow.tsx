import { cn } from '@/lib/utils/cn';

interface SectionGlowProps {
  className?: string;
}

// Ambient cyan / primary / violet background glow (reference design).
export function SectionGlow({ className }: SectionGlowProps) {
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0', className)}>
      <div className="bg-cyan/20 absolute start-0 top-1/4 h-72 w-72 rounded-full blur-[110px]" />
      <div className="bg-primary/20 absolute end-0 top-0 h-72 w-72 rounded-full blur-[110px]" />
      <div className="bg-violet/20 absolute bottom-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-[110px]" />
    </div>
  );
}
