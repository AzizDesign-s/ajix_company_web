import Image from 'next/image';

const MASK = 'radial-gradient(ellipse at center, black 40%, transparent 90%)';

// Decorative footer grid (reference design). The SVG grid only reads on the
// dark surface, so the light theme swaps in a hairline CSS grid in the
// themed grid-line colour.
export function FooterGrid() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ maskImage: MASK, WebkitMaskImage: MASK }}
    >
      <Image
        src="/images/ui/footer-grid.svg"
        alt=""
        fill
        sizes="100vw"
        className="light:hidden object-cover"
      />
      <div className="light:block absolute inset-0 hidden bg-[linear-gradient(to_right,var(--color-grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-grid-line)_1px,transparent_1px)] bg-size-[80px_80px]" />
    </div>
  );
}
