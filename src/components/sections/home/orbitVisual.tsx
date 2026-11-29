import Image from 'next/image';
import { cn } from '@/lib/utils/cn';

const RING_SIZES = ['54%', '69%', '85%', '100%'];

const DOT_COLORS = [
  { core: 'bg-cyan', glow: 'shadow-glow-cyan' },
  { core: 'bg-primary', glow: 'shadow-glow-blue' },
  { core: 'bg-violet', glow: 'shadow-glow-violet' },
] as const;

// radius is a fraction (0–1) of the container half-width, matching a ring.
const GLOW_DOTS = [
  { angle: 15, radius: 0.85, size: 10 },
  { angle: 95, radius: 0.69, size: 8 },
  { angle: 160, radius: 0.54, size: 12 },
  { angle: 210, radius: 0.69, size: 8 },
  { angle: 260, radius: 0.85, size: 10 },
  { angle: 320, radius: 1.0, size: 9 },
].map((dot, index) => ({ ...dot, color: DOT_COLORS[index % DOT_COLORS.length] }));

const ORBIT_DURATION = 30;

interface OrbitVisualProps {
  className?: string;
  ringClassName?: string;
}

// Orbit visual (reference design). CSS rotation only, so the compositor runs
// it and reduced motion stops it. The centre mark is theme-aware: the inner
// circle is the foreground colour, so it needs the opposite-ink logo.
export function OrbitVisual({ className, ringClassName = 'border-border/80' }: OrbitVisualProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-float-slow relative flex items-center justify-center', className)}
    >
      <div className="bg-gradient-primary absolute inset-0 rounded-full opacity-20 blur-3xl" />

      {RING_SIZES.map((size) => (
        <div
          key={size}
          className={cn('absolute rounded-full border', ringClassName)}
          style={{ width: size, height: size }}
        />
      ))}

      <div
        className="animate-orbit absolute inset-0"
        style={{ animationDuration: `${ORBIT_DURATION}s` }}
      >
        {GLOW_DOTS.map((dot, index) => {
          const xPercent = 50 + dot.radius * 50 * Math.cos((dot.angle * Math.PI) / 180);
          const yPercent = 50 + dot.radius * 50 * Math.sin((dot.angle * Math.PI) / 180);
          return (
            <span
              key={index}
              className={cn('absolute rounded-full', dot.color.core, dot.color.glow)}
              style={{
                width: dot.size,
                height: dot.size,
                left: `${xPercent}%`,
                top: `${yPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />
          );
        })}
      </div>

      <div className="bg-gradient-primary shadow-glow-blue relative z-10 flex h-28 w-28 items-center justify-center rounded-full sm:h-32 sm:w-32 lg:h-36 lg:w-36">
        <div className="bg-foreground flex h-14 w-14 items-center justify-center rounded-full sm:h-12 sm:w-12 lg:h-16 lg:w-16">
          <Image
            src="/logo/ajix-icon-light.svg"
            alt=""
            width={72}
            height={42}
            loading="eager"
            className="light:hidden h-auto w-6 sm:w-8 lg:w-10"
          />
          <Image
            src="/logo/ajix-icon-dark.svg"
            alt=""
            width={72}
            height={42}
            loading="eager"
            className="light:block hidden h-auto w-6 sm:w-8 lg:w-10"
          />
        </div>
      </div>
    </div>
  );
}
