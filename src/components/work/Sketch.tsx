import { poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";

/** Stable number from a string, so every sketch is drawn the same way on every render. */
export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * A pencil rectangle laid over its parent (position: relative). Drawn in a
 * 100×100 box and stretched to fit, with non-scaling strokes so the line
 * weight stays even at any size.
 */
export function SketchBorder({ seed, className, double = true }: { seed: string; className?: string; double?: boolean }) {
  const r = seeded(hash(seed));
  const box: Pt[] = [
    [0.6, 0.8],
    [99.4, 0.5],
    [99.5, 99.3],
    [0.5, 99.5],
  ];
  const o = { wobble: 0.5, overshoot: 1.6 };
  let d = poly(r, box, o);
  if (double) d += poly(r, box.map(([x, y]) => [x + (r() - 0.5) * 0.8, y + (r() - 0.5) * 0.8] as Pt), { ...o, wobble: 0.7 });
  return (
    <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={d} fill="none" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A short hand-drawn arrow, pointing right (rotate with CSS for other directions). */
export function SketchArrow({ seed, className }: { seed: string; className?: string }) {
  const r = seeded(hash(seed));
  const d =
    stroke(r, [2, 12], [52, 11], { wobble: 1.2, overshoot: 1 }) +
    stroke(r, [41, 4], [53, 11], { wobble: 0.6, overshoot: 0.5 }) +
    stroke(r, [53, 11], [42, 19], { wobble: 0.6, overshoot: 0.5 });
  return (
    <svg className={className} viewBox="0 0 56 24" aria-hidden="true" focusable="false">
      <path d={d} fill="none" />
    </svg>
  );
}
