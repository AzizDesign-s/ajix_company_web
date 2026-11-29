import { cn } from '@/lib/utils/cn';

interface CenterGlowProps {
  className?: string;
}

// Cyan / primary / violet glow stacked at the centre of a section.
export function CenterGlow({ className }: CenterGlowProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden',
        className,
      )}
    >
      <div className="bg-cyan/20 h-72 w-72 rounded-full blur-[110px]" />
      <div className="bg-primary/20 absolute h-72 w-72 -translate-x-16 rounded-full blur-[110px]" />
      <div className="bg-violet/20 absolute h-72 w-72 translate-x-16 rounded-full blur-[110px]" />
    </div>
  );
}
