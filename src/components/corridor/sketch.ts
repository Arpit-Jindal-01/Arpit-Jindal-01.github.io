/**
 * Hand-drawn line helpers. Everything is seeded, so the server renders the
 * exact same "wobbly" drawing every time (no hydration drift, no randomness
 * at runtime).
 */
export type Pt = [number, number];
export type Rng = () => number;

export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => (Math.round(n * 10) / 10).toString();

export type LineOpts = { wobble?: number; overshoot?: number };

/** One pencil stroke from a to b: slight bow, small tremor, overshooting ends. */
export function stroke(r: Rng, a: Pt, b: Pt, o: LineOpts = {}): string {
  const wobble = o.wobble ?? 1.4;
  const overshoot = o.overshoot ?? 5;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const reach = Math.min(overshoot, len * 0.08);
  const o0 = (r() - 0.25) * reach;
  const o1 = (r() - 0.25) * reach;
  const s: Pt = [a[0] - ux * o0, a[1] - uy * o0];
  const e: Pt = [b[0] + ux * o1, b[1] + uy * o1];
  const n = Math.max(2, Math.min(9, Math.round(len / 80)));
  const bow = (r() - 0.5) * wobble * Math.min(2.2, len / 120);
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const off = bow * Math.sin(Math.PI * t) + (i > 0 && i < n ? (r() - 0.5) * wobble * 0.6 : 0);
    pts.push([s[0] + (e[0] - s[0]) * t + nx * off, s[1] + (e[1] - s[1]) * t + ny * off]);
  }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(mx)} ${f(my)}`;
  }
  const last = pts[pts.length - 1];
  return d + `L${f(last[0])} ${f(last[1])}`;
}

/** A line drawn twice, the way a pencil retraces an edge. */
export function retrace(r: Rng, a: Pt, b: Pt, o: LineOpts = {}): string {
  return stroke(r, a, b, o) + stroke(r, a, b, { ...o, wobble: (o.wobble ?? 1.4) * 1.3 });
}

export function poly(r: Rng, pts: Pt[], o: LineOpts = {}, closed = true): string {
  let d = "";
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) d += stroke(r, pts[i], pts[(i + 1) % pts.length], o);
  return d;
}

/** Wobbly ellipse, slightly unclosed like a quick hand circle. */
export function ellipse(r: Rng, c: Pt, rx: number, ry: number): string {
  const steps = 14;
  const start = r() * Math.PI * 2;
  const sweep = Math.PI * 2 * (1.04 + r() * 0.08);
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = start + (sweep * i) / steps;
    const k = 1 + (r() - 0.5) * 0.08;
    const x = c[0] + Math.cos(t) * rx * k;
    const y = c[1] + Math.sin(t) * ry * k;
    d += `${i === 0 ? "M" : "L"}${f(x)} ${f(y)}`;
  }
  return d;
}

export function pointsAttr(pts: Pt[]): string {
  return pts.map((p) => `${f(p[0])},${f(p[1])}`).join(" ");
}

/** Parallel hatch strokes covering a polygon's bounding box (clip it in SVG). */
export function hatch(r: Rng, pts: Pt[], angleDeg: number, gap: number): string {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const R = Math.hypot(maxX - minX, maxY - minY) / 2 + 4;
  const a = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  let d = "";
  for (let k = -R; k <= R; k += gap * (0.8 + r() * 0.4)) {
    const px = cx + nx * k;
    const py = cy + ny * k;
    // Draw only the part of the line that crosses the shape (plus a little), not the
    // whole circle around it: the clip path hides the rest anyway, and it keeps the page small.
    let t0 = Infinity;
    let t1 = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % pts.length];
      const ex = bx - ax;
      const ey = by - ay;
      const den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((ax - px) * ey - (ay - py) * ex) / den; // along the hatch line
      const u = ((ax - px) * dy - (ay - py) * dx) / den; // along the edge
      if (u < -1e-6 || u > 1 + 1e-6) continue;
      t0 = Math.min(t0, t);
      t1 = Math.max(t1, t);
    }
    const len = t1 - t0;
    // still draw a point's worth of randomness so neighbouring lines stay as they were drawn
    if (!(len > 0.5)) {
      r();
      continue;
    }
    const pad = 3;
    d += stroke(r, [px + dx * (t0 - pad), py + dy * (t0 - pad)], [px + dx * (t1 + pad), py + dy * (t1 + pad)], { wobble: 1.2, overshoot: 0 });
  }
  return d;
}
