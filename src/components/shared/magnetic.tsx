'use client';

import { useRef, type MouseEvent, type ReactNode } from 'react';

interface MagneticProps {
  children: ReactNode;
  /** Maximum pull in pixels. */
  strength?: number;
}

// Pointer-following "magnetic" wrapper for primary CTAs (reference design).
// CSS transform + transition instead of a spring library; inert on touch
// devices (no mouse events) and when reduced motion is requested.
export function Magnetic({ children, strength = 16 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const reducedRef = useRef(false);

  function handleMouseEnter() {
    rectRef.current = ref.current?.getBoundingClientRect() ?? null;
    reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = rectRef.current;
    const element = ref.current;
    if (!rect || !element || reducedRef.current) return;
    const x = ((event.clientX - rect.left - rect.width / 2) / rect.width) * strength;
    const y = ((event.clientY - rect.top - rect.height / 2) / rect.height) * strength;
    element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  function handleMouseLeave() {
    rectRef.current = null;
    if (ref.current) ref.current.style.transform = '';
  }

  return (
    <div
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block transition-transform duration-200 ease-out"
    >
      {children}
    </div>
  );
}
