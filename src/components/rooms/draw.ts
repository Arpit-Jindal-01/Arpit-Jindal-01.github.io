import { poly, stroke, type LineOpts, type Pt, type Rng } from "@/components/corridor/sketch";

const f = (n: number) => (Math.round(n * 10) / 10).toString();

/** A pencil rectangle. */
export function rect(r: Rng, x: number, y: number, w: number, h: number, o: LineOpts = { wobble: 1, overshoot: 4 }) {
  return poly(r, [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ], o);
}

/** Several short strokes along a line: a "scribble" that reads as handwriting at a glance. */
export function scribble(r: Rng, x: number, y: number, w: number) {
  let d = "";
  let cx = x;
  while (cx < x + w - 6) {
    const len = Math.min(x + w - cx, 10 + r() * 26);
    d += stroke(r, [cx, y + (r() - 0.5) * 1.5], [cx + len, y + (r() - 0.5) * 1.5], { wobble: 1.6, overshoot: 0 });
    cx += len + 4 + r() * 5;
  }
  return d;
}

/** A leaf: two bowed strokes from base to tip, plus a midrib. */
export function leaf(r: Rng, a: Pt, b: Pt, width: number) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * width;
  const ny = (dx / len) * width;
  const j = () => (r() - 0.5) * 2;
  return (
    `M${f(a[0])} ${f(a[1])}Q${f(mx + nx + j())} ${f(my + ny + j())} ${f(b[0])} ${f(b[1])}` +
    `Q${f(mx - nx + j())} ${f(my - ny + j())} ${f(a[0])} ${f(a[1])}` +
    stroke(r, a, [a[0] + dx * 0.85, a[1] + dy * 0.85], { wobble: 0.8, overshoot: 0 })
  );
}

/** A wavy rising line (steam, string). */
export function wave(r: Rng, a: Pt, b: Pt, amp: number, waves = 2) {
  const n = waves * 4;
  let d = `M${f(a[0])} ${f(a[1])}`;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = a[0] + (b[0] - a[0]) * t + Math.sin(t * Math.PI * waves * 2) * amp + (r() - 0.5);
    const y = a[1] + (b[1] - a[1]) * t;
    d += `L${f(x)} ${f(y)}`;
  }
  return d;
}

/** A smooth arc through three points (a quick hand curve). */
export function curve(a: Pt, c: Pt, b: Pt) {
  return `M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}`;
}
