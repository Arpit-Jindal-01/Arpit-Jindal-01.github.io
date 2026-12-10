import { ellipse, hatch, poly, retrace, seeded, stroke, type LineOpts, type Pt } from "@/components/corridor/sketch";
import { curve, rect, scribble } from "@/components/rooms/draw";
import { MACHINES } from "./machines";

/**
 * THE INVENTION FACTORY, drawn once in a 1600×900 box with the same seeded pencil
 * strokes as the corridor (so the server and the browser draw exactly the same lines).
 * One-point perspective: the vanishing point sits behind the Project Engine. Each part
 * keeps its own path set so it can be drawn in on arrival and take its own wash.
 */

export const W = 1600;
export const H = 900;
export const VP: Pt = [800, 320];
const r = seeded(40417);
const L: LineOpts = { wobble: 1.1, overshoot: 4 };
const fine: LineOpts = { wobble: 0.6, overshoot: 1.5 };
const tiny: LineOpts = { wobble: 0.35, overshoot: 0.6 };
const f = (n: number) => (Math.round(n * 10) / 10).toString();

export type Shade = { pts: Pt[]; d: string };
export type Part = { line: string; shade: Shade[]; heavy?: string };
const sh = (pts: Pt[], angle: number, gap: number): Shade => ({ pts, d: hatch(r, pts, angle, gap) });
const box = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/* ---------------------------------------------------------------- perspective */
// The back wall is the rectangle 440…1160 × 120…520. A point on a side wall at depth t
// (1 = back wall, larger = nearer) and height h (0 = floor, 1 = ceiling):
const HALF = 360;
const UP = 200;
export const wall = (side: -1 | 1, t: number, h: number): Pt => [VP[0] + side * HALF * t, VP[1] + UP * t - h * 2 * UP * t];
/** A point on the floor at depth t, `u` across (-1 = left wall, 1 = right wall). */
export const floor = (t: number, u: number): Pt => [VP[0] + u * HALF * t, VP[1] + UP * t];
const BACK = { x0: 440, x1: 1160, y0: 120, y1: 520 };

/* ---------------------------------------------------------------- the hall */
export const hall: Part = (() => {
  let line = "";
  let heavy = "";
  const { x0, x1, y0, y1 } = BACK;
  // back wall
  heavy += poly(r, box(x0, y0, x1 - x0, y1 - y0), L);
  // the four room edges running out of the picture
  heavy += stroke(r, [x0, y0], wall(-1, 2.6, 1), L) + stroke(r, [x1, y0], wall(1, 2.6, 1), L);
  heavy += stroke(r, [x0, y1], wall(-1, 2.3, 0), L) + stroke(r, [x1, y1], wall(1, 2.3, 0), L);
  // skirting on the back wall
  line += stroke(r, [x0, y1 - 12], [x1, y1 - 12], fine);
  // floor: boards converging on the vanishing point, cross joints closer together far away
  for (let x = -900; x <= 2500; x += 110) {
    const sx = VP[0] + ((x - VP[0]) * UP) / (H - VP[1]);
    if (sx < x0 + 4 || sx > x1 - 4) continue;
    line += stroke(r, [sx, y1], [x, H], { wobble: 1, overshoot: 0 });
  }
  for (const t of [1.12, 1.3, 1.55, 1.9, 2.4, 3.1]) {
    const y = VP[1] + UP * t;
    if (y > H) continue;
    const a = Math.max(0, VP[0] - HALF * t);
    const b = Math.min(W, VP[0] + HALF * t);
    line += stroke(r, [a, y], [b, y + (r() - 0.5) * 2], { wobble: 1.4, overshoot: 0 });
  }
  // steel columns on both walls (an I-beam face and its flange)
  for (const s of [-1, 1] as const) {
    for (const t of [1.18, 1.62]) {
      const a = wall(s, t, 0);
      const b = wall(s, t, 1);
      const a2 = wall(s, t + 0.05, 0);
      const b2 = wall(s, t + 0.05, 1);
      line += stroke(r, a, b, L) + stroke(r, a2, b2, L);
      line += stroke(r, [a[0] - s * 8, a[1]], [b[0] - s * 8, b[1]], fine);
    }
    // a rail for the gantry crane along each wall
    line += stroke(r, wall(s, 1, 0.82), wall(s, 2.4, 0.82), fine) + stroke(r, wall(s, 1, 0.79), wall(s, 2.4, 0.79), fine);
  }
  // tall factory windows high on the right wall: the light comes from here
  const panes: [number, number][] = [
    [1.24, 1.56],
    [1.7, 2.1],
  ];
  const winShade: Shade[] = [];
  for (const [t0, t1] of panes) {
    const q: Pt[] = [wall(1, t0, 0.5), wall(1, t1, 0.5), wall(1, t1, 0.74), wall(1, t0, 0.74)];
    line += poly(r, q, L);
    for (let k = 1; k < 3; k++) {
      const t = t0 + ((t1 - t0) * k) / 3;
      line += stroke(r, wall(1, t, 0.5), wall(1, t, 0.74), fine);
    }
    for (const h of [0.58, 0.66]) line += stroke(r, wall(1, t0, h), wall(1, t1, h), fine);
    // the sill
    line += stroke(r, wall(1, t0 - 0.02, 0.49), wall(1, t1 + 0.02, 0.49), fine);
  }
  // ceiling: joists running back to the far wall
  for (const u of [-0.6, -0.2, 0.2, 0.6]) {
    const a: Pt = [VP[0] + u * HALF, y0];
    const b: Pt = [VP[0] + u * HALF * 3, VP[1] - UP * 3];
    line += stroke(r, a, b, fine);
  }
  // the near side walls, shaded towards the viewer
  const shade: Shade[] = [
    sh([[x0, y1 - 12], [x1, y1 - 12], [x1, y1], [x0, y1]], 70, 4),
    sh([wall(-1, 1, 0), wall(-1, 2.3, 0), wall(-1, 2.3, 0.06), wall(-1, 1, 0.06)], 80, 5),
    sh([wall(1, 1, 0), wall(1, 2.3, 0), wall(1, 2.3, 0.06), wall(1, 1, 0.06)], 100, 5),
    sh([[x0, y0], [x1, y0], wall(1, 2.6, 1), wall(-1, 2.6, 1)], 15, 8),
    ...winShade,
  ];
  return { line, heavy, shade };
})();

/** Window light falling across the floor (a faint, permanent wash). */
export const sunOnFloor: Pt[][] = (() => {
  // each window throws its panes onto the boards, slanting away from the wall
  const out: Pt[][] = [];
  for (const [t0, t1] of [
    [1.26, 1.54],
    [1.74, 2.1],
  ]) {
    for (let i = 0; i < 3; i++) {
      const a = t0 + ((t1 - t0) * i) / 3 + 0.012;
      const b = t0 + ((t1 - t0) * (i + 1)) / 3 - 0.012;
      for (const [u0, u1] of [
        [0.92, 0.74],
        [0.71, 0.53],
      ]) {
        const k = 0.1; // the slant
        out.push([floor(a, u0), floor(b, u0), floor(b + k * (u0 - u1) * 2, u1), floor(a + k * (u0 - u1) * 2, u1)]);
      }
    }
  }
  return out;
})();

/* ---------------------------------------------------------------- the blueprint wall */
export const BLUEPRINTS = [
  { x: 470, y: 226, w: 138, h: 96, tilt: -2 },
  { x: 488, y: 346, w: 112, h: 84, tilt: 1.5 },
  { x: 994, y: 222, w: 140, h: 100, tilt: 2 },
  { x: 1018, y: 344, w: 116, h: 86, tilt: -1.5 },
];
export const blueprints: Part & { sheets: string[] } = (() => {
  let line = "";
  const sheets: string[] = [];
  BLUEPRINTS.forEach((b, i) => {
    const sheet = rect(r, b.x, b.y, b.w, b.h, fine);
    sheets.push(sheet);
    line += sheet;
    // pins
    line += ellipse(r, [b.x + 8, b.y + 7], 2.4, 2.4) + ellipse(r, [b.x + b.w - 8, b.y + 7], 2.4, 2.4);
    // a little technical drawing on each sheet
    const cx = b.x + b.w * 0.38;
    const cy = b.y + b.h * 0.55;
    if (i % 2 === 0) {
      // a gear in elevation with a dimension line
      line += ellipse(r, [cx, cy], b.h * 0.26, b.h * 0.26) + ellipse(r, [cx, cy], b.h * 0.1, b.h * 0.1);
      line += stroke(r, [cx - b.h * 0.26, cy + b.h * 0.36], [cx + b.h * 0.26, cy + b.h * 0.36], tiny);
      line += stroke(r, [cx - b.h * 0.26, cy + b.h * 0.3], [cx - b.h * 0.26, cy + b.h * 0.4], tiny) + stroke(r, [cx + b.h * 0.26, cy + b.h * 0.3], [cx + b.h * 0.26, cy + b.h * 0.4], tiny);
    } else {
      // boxes and arrows: a system diagram
      line += rect(r, b.x + 12, b.y + 22, 28, 18, tiny) + rect(r, b.x + 58, b.y + 22, 28, 18, tiny) + rect(r, b.x + 35, b.y + 54, 28, 18, tiny);
      line += stroke(r, [b.x + 40, b.y + 31], [b.x + 58, b.y + 31], tiny) + stroke(r, [b.x + 72, b.y + 40], [b.x + 56, b.y + 54], tiny);
    }
    // handwriting
    line += scribble(r, b.x + b.w * 0.66, b.y + 26, b.w * 0.28) + scribble(r, b.x + b.w * 0.66, b.y + 38, b.w * 0.22) + scribble(r, b.x + b.w * 0.66, b.y + 50, b.w * 0.26);
  });
  return { line, shade: [], sheets };
})();

/* ---------------------------------------------------------------- the gantry crane */
export const GANTRY = { y: 92, x0: wall(-1, 1.3, 0.85)[0], x1: wall(1, 1.3, 0.85)[0] };
export const HOOK: Pt = [1206, 92];
export const gantry: Part & { fill: Pt[][] } = (() => {
  let line = "";
  const { y, x0, x1 } = GANTRY;
  line += poly(r, box(x0, y - 12, x1 - x0, 20), L);
  // lattice in the beam
  for (let x = x0 + 10; x < x1 - 20; x += 36) line += stroke(r, [x, y + 7], [x + 18, y - 11], tiny) + stroke(r, [x + 18, y - 11], [x + 36, y + 7], tiny);
  // the trolley
  line += rect(r, HOOK[0] - 26, y + 8, 52, 18, fine) + ellipse(r, [HOOK[0] - 14, y + 27], 5, 5) + ellipse(r, [HOOK[0] + 14, y + 27], 5, 5);
  return { line, shade: [sh(box(x0, y + 4, x1 - x0, 4), 0, 2)], fill: [box(x0, y - 12, x1 - x0, 20), box(HOOK[0] - 26, y + 8, 52, 18)] };
})();
/** The hook hangs from the trolley on a chain; it sways (drawn separately so it can move). */
export const hook = (() => {
  let line = "";
  const [x, y] = [HOOK[0], GANTRY.y + 30];
  for (let k = 0; k < 9; k++) line += ellipse(r, [x, y + 6 + k * 12], k % 2 ? 2.4 : 4, 6);
  const hy = y + 116;
  line += curve([x, hy], [x + 16, hy + 10], [x + 8, hy + 26]) + curve([x + 8, hy + 26], [x - 6, hy + 34], [x - 10, hy + 18]);
  line += rect(r, x - 7, hy - 8, 14, 10, tiny);
  return { line, top: [x, y] as Pt };
})();

/* ---------------------------------------------------------------- lamps */
export const LAMPS: Pt[] = [
  [626, 262],
  [978, 262],
];
export const lamps: Part & { fill: Pt[][] } = (() => {
  let line = "";
  const shade: Shade[] = [];
  for (const [x, y] of LAMPS) {
    line += stroke(r, [x, BACK.y0 - 30], [x, y - 22], tiny);
    const cone: Pt[] = [
      [x - 8, y - 22],
      [x + 8, y - 22],
      [x + 26, y],
      [x - 26, y],
    ];
    line += poly(r, cone, fine) + ellipse(r, [x, y], 26, 4);
    shade.push(sh(cone, 80, 3));
  }
  return { line, shade, fill: shade.map((x) => x.pts) };
})();

/* ---------------------------------------------------------------- the Project Engine */
export const ENGINE = { x: 668, y: 250, w: 264, h: 335, base: 612 };
/** Gears: centre, pitch radius, teeth. G1 drives; G2 and G3 turn the other way. */
export const GEARS = [
  { c: [800, 384] as Pt, r: 88, n: 18 },
  { c: [706, 512] as Pt, r: 44, n: 9 },
  { c: [898, 510] as Pt, r: 38, n: 8 },
];
export const GAUGE = { c: [880, 278] as Pt, r: 22 };
export const LEVER = { pivot: [956, 672] as Pt, len: 138 };

function gear(c: Pt, R: number, n: number) {
  const depth = Math.max(6, R * 0.13);
  const pts: Pt[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const s = (Math.PI * 2) / n;
    for (const [da, rr] of [
      [0, R - depth / 2],
      [s * 0.18, R + depth / 2],
      [s * 0.46, R + depth / 2],
      [s * 0.64, R - depth / 2],
    ] as const)
      pts.push([c[0] + Math.cos(a + da) * rr, c[1] + Math.sin(a + da) * rr]);
  }
  let d = "";
  // one hand-drawn outline: short strokes between the tooth points
  for (let i = 0; i < pts.length; i++) d += stroke(r, pts[i], pts[(i + 1) % pts.length], { wobble: 0.25, overshoot: 0.4 });
  d += ellipse(r, c, R * 0.72, R * 0.72);
  d += ellipse(r, c, R * 0.2, R * 0.2) + ellipse(r, c, R * 0.07, R * 0.07);
  // spokes
  const spokes = R > 60 ? 6 : 4;
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * Math.PI * 2 + 0.3;
    const p1: Pt = [c[0] + Math.cos(a) * R * 0.2, c[1] + Math.sin(a) * R * 0.2];
    const p2: Pt = [c[0] + Math.cos(a) * R * 0.72, c[1] + Math.sin(a) * R * 0.72];
    const o = R * 0.05;
    d += stroke(r, [p1[0] - Math.sin(a) * o, p1[1] + Math.cos(a) * o], [p2[0] - Math.sin(a) * o, p2[1] + Math.cos(a) * o], tiny);
    d += stroke(r, [p1[0] + Math.sin(a) * o, p1[1] - Math.cos(a) * o], [p2[0] + Math.sin(a) * o, p2[1] - Math.cos(a) * o], tiny);
  }
  return { d, outline: pts };
}
export const gears = GEARS.map((g) => gear(g.c, g.r, g.n));
const gearShade = GEARS.map((g, i) => sh(gears[i].outline, 35 + i * 20, 5));

/** Where the pipes leave the engine. */
const OUTLET_L: Pt = [ENGINE.x - 4, 560];
const OUTLET_R: Pt = [ENGINE.x + ENGINE.w + 34, 560];
const OUTLETS: Pt[] = [OUTLET_L, OUTLET_R, [800, ENGINE.base - 2]];

export const engine: Part & { wash: Pt[][]; stack: Pt[]; fill: Pt[][] } = (() => {
  const { x, y, w, h, base } = ENGINE;
  let line = "";
  let heavy = "";
  // plinth
  const plinth: Pt[] = [
    [x - 30, base],
    [x + w + 46, base],
    [x + w + 30, base - 26],
    [x - 16, base - 26],
  ];
  heavy += poly(r, plinth, L);
  for (let k = 0; k < 9; k++) line += ellipse(r, [x - 4 + k * 36, base - 13], 2.2, 2.2);
  // the cabinet: a square body under an arched top
  const top = y;
  heavy += stroke(r, [x, base - 26], [x, top], L) + stroke(r, [x + w, base - 26], [x + w, top], L);
  heavy += curve([x, top], [x + w / 2, top - 92], [x + w, top]) + curve([x + 2, top + 1], [x + w / 2, top - 88], [x + w - 2, top + 1]);
  line += stroke(r, [x + 12, base - 30], [x + 12, top + 6], fine) + stroke(r, [x + w - 12, base - 30], [x + w - 12, top + 6], fine);
  line += curve([x + 12, top + 6], [x + w / 2, top - 72], [x + w - 12, top + 6]);
  // the side face, for depth
  const side: Pt[] = [
    [x + w, top],
    [x + w + 30, top + 14],
    [x + w + 30, base - 26],
    [x + w, base - 26],
  ];
  line += poly(r, side, fine);
  // rivets down both edges
  for (let yy = top + 18; yy < base - 40; yy += 30) line += ellipse(r, [x + 6, yy], 1.8, 1.8) + ellipse(r, [x + w - 6, yy], 1.8, 1.8);
  // the stack up through the roof, with collars
  const stack: Pt[] = [
    [780, top - 66],
    [820, top - 66],
    [826, 24],
    [774, 24],
  ];
  line += stroke(r, [780, top - 66], [774, 24], L) + stroke(r, [820, top - 66], [826, 24], L);
  for (const yy of [150, 96, 46]) line += rect(r, 770, yy, 60, 9, fine);
  // the pressure gauge
  line += ellipse(r, GAUGE.c, GAUGE.r, GAUGE.r) + ellipse(r, GAUGE.c, GAUGE.r - 4, GAUGE.r - 4);
  for (let k = 0; k <= 6; k++) {
    const a = Math.PI * (0.8 + (1.4 * k) / 6);
    line += stroke(r, [GAUGE.c[0] + Math.cos(a) * (GAUGE.r - 4), GAUGE.c[1] + Math.sin(a) * (GAUGE.r - 4)], [GAUGE.c[0] + Math.cos(a) * (GAUGE.r - 9), GAUGE.c[1] + Math.sin(a) * (GAUGE.r - 9)], tiny);
  }
  // a steam whistle on the left shoulder
  line += rect(r, 702, top - 26, 14, 26, fine) + poly(r, [[698, top - 26], [720, top - 26], [714, top - 40], [704, top - 40]], fine);
  // the name plate
  line += rect(r, 732, base - 64, 136, 28, fine) + ellipse(r, [738, base - 50], 1.6, 1.6) + ellipse(r, [862, base - 50], 1.6, 1.6);
  // outlet flanges where the drive pipes leave the engine
  for (const [px, py] of OUTLETS) line += rect(r, px - 9, py - 9, 18, 18, fine);
  const shade: Shade[] = [
    sh(side, 100, 4),
    sh(plinth, 10, 5),
    sh(stack, 90, 5),
    sh([[x, top + 1], [x + 16, top + 1], [x + 16, base - 26], [x, base - 26]], 78, 4),
    ...gearShade,
  ];
  const body: Pt[] = [
    [x, base - 26],
    [x, top],
    [x + w * 0.25, top - 56],
    [x + w * 0.5, top - 70],
    [x + w * 0.75, top - 56],
    [x + w, top],
    [x + w, base - 26],
  ];
  return { line, heavy, shade, wash: [body, plinth, side], stack, fill: [body, plinth, side, stack] };
})();


/* ---------------------------------------------------------------- the lever */
export const lever = (() => {
  const [px, py] = LEVER.pivot;
  let base = "";
  const foot: Pt[] = [
    [px - 34, py + 26],
    [px + 34, py + 26],
    [px + 24, py - 10],
    [px - 24, py - 10],
  ];
  base += poly(r, foot, L) + rect(r, px - 40, py + 26, 80, 8, fine);
  base += ellipse(r, [px, py], 9, 9) + ellipse(r, [px, py], 3, 3);
  // a notched quadrant showing "off" and "all"
  base += curve([px - 50, py - 30], [px, py - 76], [px + 50, py - 30]);
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) base += stroke(r, [px + Math.sin(a) * 56, py - Math.cos(a) * 56], [px + Math.sin(a) * 66, py - Math.cos(a) * 66], tiny);
  const len = LEVER.len;
  let handle = "";
  const rod: Pt[] = [
    [px - 5, py],
    [px + 5, py],
    [px + 4, py - len],
    [px - 4, py - len],
  ];
  handle += poly(r, rod, { wobble: 0.3, overshoot: 0 });
  handle += rect(r, px - 7, py - len * 0.55, 14, 22, tiny);
  handle += ellipse(r, [px, py - len - 14], 16, 16) + ellipse(r, [px - 5, py - len - 19], 5, 5);
  const shade: Shade[] = [sh(foot, 70, 3)];
  // paper behind it, so the lines it stands in front of do not show through
  return { base, handle, shade, fill: { foot, rod, knob: [px, py - len - 14] as Pt, r: 16 } };
})();

/* ---------------------------------------------------------------- drive pipes */
type Bez = [Pt, Pt, Pt, Pt];
const bez = (b: Bez, t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * u * b[0][0] + 3 * u * u * t * b[1][0] + 3 * u * t * t * b[2][0] + t * t * t * b[3][0],
    u * u * u * b[0][1] + 3 * u * u * t * b[1][1] + 3 * u * t * t * b[2][1] + t * t * t * b[3][1],
  ];
};
/** A pipe along a cubic curve: two parallel pencil lines, collars, and its centre line for the pulse. */
function pipe(b: Bez, w0: number, w1: number) {
  const n = 22;
  const left: Pt[] = [];
  const right: Pt[] = [];
  const mid: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = bez(b, t);
    const q = bez(b, Math.min(1, t + 0.01));
    const p0 = bez(b, Math.max(0, t - 0.01));
    const dx = q[0] - p0[0];
    const dy = q[1] - p0[1];
    const len = Math.hypot(dx, dy) || 1;
    const hw = (w0 + (w1 - w0) * t) / 2;
    left.push([p[0] - (dy / len) * hw, p[1] + (dx / len) * hw]);
    right.push([p[0] + (dy / len) * hw, p[1] - (dx / len) * hw]);
    mid.push(p);
  }
  let d = poly(r, left, { wobble: 0.5, overshoot: 0 }, false) + poly(r, right, { wobble: 0.5, overshoot: 0 }, false);
  for (const k of [5, 11, 17]) d += stroke(r, left[k], right[k], tiny) + stroke(r, left[k + 1], right[k + 1], tiny);
  const centre = `M${f(mid[0][0])} ${f(mid[0][1])}` + mid.slice(1).map((p) => `L${f(p[0])} ${f(p[1])}`).join("");
  return { d, centre, outline: [...left, ...right.reverse()] };
}
/** One pipe per installation, in the order the engine wakes them (A → E). */
export const PIPES: { id: string; b: Bez; w: [number, number] }[] = [
  { id: "language", b: [OUTLET_L, [600, 590], [450, 650], [352, 734]], w: [12, 18] },
  { id: "connection", b: [OUTLET_L, [636, 566], [600, 590], [560, 596]], w: [12, 12] },
  { id: "command", b: [[800, ENGINE.base], [800, 660], [690, 680], [636, 752]], w: [14, 16] },
  { id: "earth", b: [OUTLET_R, [1010, 566], [1100, 580], [1150, 598]], w: [12, 12] },
  { id: "time", b: [OUTLET_R, [1080, 610], [1240, 650], [1352, 734]], w: [12, 18] },
];
export const pipes = PIPES.map((p) => ({ id: p.id, ...pipe(p.b, p.w[0], p.w[1]) }));

/* ---------------------------------------------------------------- the workbench */
export const BENCH = { back: 770, front: 826, x0: 440, x1: 1080 };
export const bench: Part & { fill: Pt[][] } = (() => {
  const { back, front, x0, x1 } = BENCH;
  let line = "";
  let heavy = "";
  const topQ: Pt[] = [
    [x0 + 30, back],
    [x1 - 30, back],
    [x1, front],
    [x0, front],
  ];
  heavy += poly(r, topQ, L);
  heavy += stroke(r, [x0, front], [x0, front + 18], L) + stroke(r, [x1, front], [x1, front + 18], L) + stroke(r, [x0, front + 18], [x1, front + 18], L);
  // legs and a shelf
  for (const x of [x0 + 16, x1 - 34]) line += poly(r, box(x, front + 18, 18, H - front - 10), fine, false);
  line += stroke(r, [x0 + 34, 870], [x1 - 34, 870], fine);
  // a vice on the left end, a ruler and a pencil
  line += rect(r, x0 + 14, back + 18, 34, 20, fine) + rect(r, x0 + 8, back + 6, 46, 12, fine);
  line += poly(r, [[1000, front - 12], [1062, front - 14], [1063, front - 8], [1001, front - 6]], tiny);
  for (let x = 1006; x < 1060; x += 6) line += stroke(r, [x, front - 12], [x, front - 9], tiny);
  const shade: Shade[] = [sh([[x0, front], [x1, front], [x1, front + 18], [x0, front + 18]], 80, 3), sh(topQ, 4, 12)];
  const fill: Pt[][] = [
    topQ,
    [[x0, front], [x1, front], [x1, front + 18], [x0, front + 18]],
    ...[x0 + 16, x1 - 34].map((x) => box(x, front + 18, 18, H - front - 10)),
  ];
  return { line, heavy, shade, fill };
})();

/* ---------------------------------------------------------------- installation bays */
/** Until each machine is built, its place on the floor is marked out in chalk-like dashes. */
export const bays = MACHINES.map((m) => {
  const { x, y, w, h } = m.bay;
  if (m.kind === "bench") return { id: m.id, d: rect(r, x + 6, y + h - 28, w - 12, 22, tiny) };
  const cx = x + w / 2;
  const fy = y + h - 10;
  return { id: m.id, d: ellipse(r, [cx, fy], w * 0.42, w * 0.11) + stroke(r, [cx - 10, fy], [cx + 10, fy], tiny) + stroke(r, [cx, fy - 6], [cx, fy + 6], tiny) };
});

/** Pencil notes on the left wall: two pinned scraps. */
export const scraps: Part = (() => {
  let line = "";
  const a = rect(r, 116, 430, 70, 52, fine);
  const b = rect(r, 206, 452, 60, 44, fine);
  line += a + b + scribble(r, 124, 446, 52) + scribble(r, 124, 458, 40) + scribble(r, 214, 466, 40) + scribble(r, 214, 478, 32);
  line += retrace(r, [150, 466], [176, 470], tiny);
  return { line, shade: [] };
})();
