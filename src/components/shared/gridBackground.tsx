// Hairline grid with a radial fade (reference design). Colours come from
// --color-grid-line, so the light theme softens the lines automatically.
export function GridBackground() {
  return (
    <div
      aria-hidden="true"
      className="bg-gradient-surface absolute inset-0 h-full w-full overflow-hidden"
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-grid-line)_1px,transparent_1px)] bg-size-[100px_100px]" />
      <div className="bg-background pointer-events-none absolute inset-0 mask-[radial-gradient(ellipse_at_center,transparent_4%,black)]" />
    </div>
  );
}
