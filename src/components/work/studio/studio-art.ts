import { ellipse, hatch, poly, seeded, stroke, type LineOpts, type Pt } from "@/components/corridor/sketch";
import { curve, rect, scribble } from "@/components/rooms/draw";
import type { Symbol } from "./catalog";

/**
 * THE INVENTOR'S STUDIO (the Work room), drawn once in a 1600×900 box with the same seeded
 * pencil as the corridor. Same one-point perspective as before, but only three things
 * matter: the Project Engine (centre, the focal point), the Blueprint Cabinet (right
 * foreground, where every project is filed) and the Inspection Bench (left foreground).
 */

export const W = 1600;
export const H = 900;
export const VP: Pt = [800, 320];
const r = seeded(40417);
const L: LineOpts = { wobble: 1.1, overshoot: 4 };
const fine: LineOpts = { wobble: 0.6, overshoot: 1.5 };
const tiny: LineOpts = { wobble: 0.35, overshoot: 0.6 };

export type Shade = { pts: Pt[]; d: string };
export type Part = { line: string; heavy: string; shade: Shade[]; fill: Pt[][] };
const sh = (pts: Pt[], angle: number, gap: number): Shade => ({ pts, d: hatch(r, pts, angle, gap) });
export const box = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/* ---------------------------------------------------------------- perspective */
const HALF = 360;
const UP = 200;
/** A point on a side wall at depth t (1 = back wall) and height h (0 floor, 1 ceiling). */
export const wall = (side: -1 | 1, t: number, h: number): Pt => [VP[0] + side * HALF * t, VP[1] + UP * t - h * 2 * UP * t];
export const floor = (t: number, u: number): Pt => [VP[0] + u * HALF * t, VP[1] + UP * t];
/** Push a point back in depth (towards the vanishing point) by factor k < 1. */
const back = (p: Pt, k: number): Pt => [VP[0] + (p[0] - VP[0]) * k, VP[1] + (p[1] - VP[1]) * k];
const BACK = { x0: 440, x1: 1160, y0: 120, y1: 520 };

/* ---------------------------------------------------------------- the hall: quiet on purpose */
export const WINDOW: [number, number] = [1.3, 1.72];
export const hall: Part = (() => {
  let line = "";
  let heavy = "";
  const { x0, x1, y0, y1 } = BACK;
  heavy += poly(r, box(x0, y0, x1 - x0, y1 - y0), L);
  heavy += stroke(r, [x0, y0], wall(-1, 2.6, 1), L) + stroke(r, [x1, y0], wall(1, 2.6, 1), L);
  heavy += stroke(r, [x0, y1], wall(-1, 2.3, 0), L) + stroke(r, [x1, y1], wall(1, 2.3, 0), L);
  line += stroke(r, [x0, y1 - 12], [x1, y1 - 12], fine);
  // fewer, lighter floor boards than before
  for (let x = -900; x <= 2500; x += 150) {
    const sx = VP[0] + ((x - VP[0]) * UP) / (H - VP[1]);
    if (sx < x0 + 4 || sx > x1 - 4) continue;
    line += stroke(r, [sx, y1], [x, H], { wobble: 1, overshoot: 0 });
  }
  for (const t of [1.3, 1.85, 2.6]) {
    const y = VP[1] + UP * t;
    line += stroke(r, [Math.max(0, VP[0] - HALF * t), y], [Math.min(W, VP[0] + HALF * t), y + (r() - 0.5) * 2], { wobble: 1.4, overshoot: 0 });
  }
  // one steel column on each wall
  for (const s of [-1, 1] as const) {
    const t = 1.16;
    line += stroke(r, wall(s, t, 0), wall(s, t, 1), L) + stroke(r, wall(s, t + 0.05, 0), wall(s, t + 0.05, 1), L);
  }
  // one tall window on the left wall: the light falls between the bench and the engine
  const [t0, t1] = WINDOW;
  const q: Pt[] = [wall(-1, t0, 0.42), wall(-1, t1, 0.42), wall(-1, t1, 0.76), wall(-1, t0, 0.76)];
  line += poly(r, q, L);
  for (let k = 1; k < 3; k++) {
    const t = t0 + ((t1 - t0) * k) / 3;
    line += stroke(r, wall(-1, t, 0.42), wall(-1, t, 0.76), fine);
  }
  line += stroke(r, wall(-1, t0, 0.59), wall(-1, t1, 0.59), fine);
  line += stroke(r, wall(-1, t0 - 0.02, 0.41), wall(-1, t1 + 0.02, 0.41), fine);
  // ceiling joists
  for (const u of [-0.6, -0.2, 0.2, 0.6]) line += stroke(r, [VP[0] + u * HALF, y0], [VP[0] + u * HALF * 3, VP[1] - UP * 3], fine);
  const shade: Shade[] = [
    sh([[x0, y1 - 12], [x1, y1 - 12], [x1, y1], [x0, y1]], 70, 4),
    sh([[x0, y0], [x1, y0], wall(1, 2.6, 1), wall(-1, 2.6, 1)], 15, 9),
  ];
  return { line, heavy, shade, fill: [] };
})();

/** The window's light on the floor, slanting in from the left wall. */
export const sunOnFloor: Pt[][] = (() => {
  const out: Pt[][] = [];
  const [t0, t1] = WINDOW;
  for (let i = 0; i < 3; i++) {
    const a = t0 + ((t1 - t0) * i) / 3 + 0.012;
    const b = t0 + ((t1 - t0) * (i + 1)) / 3 - 0.012;
    for (const [u0, u1] of [
      [-0.92, -0.72],
      [-0.69, -0.49],
    ]) {
      const k = 0.1;
      out.push([floor(a, u0), floor(b, u0), floor(b + k * (u1 - u0) * 2, u1), floor(a + k * (u1 - u0) * 2, u1)]);
    }
  }
  return out;
})();

/* ---------------------------------------------------------------- ① the Project Engine */
export const ENGINE = { x: 606, y: 262, w: 388, base: 614 };
export const GEAR = { c: [800, 418] as Pt, r: 118, n: 22 };
export const GAUGE = { c: [946, 300] as Pt, r: 22 };
export const PLATE_Y = ENGINE.base - 44;

function gearPath(c: Pt, R: number, n: number) {
  const depth = R * 0.12;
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
  for (let i = 0; i < pts.length; i++) d += stroke(r, pts[i], pts[(i + 1) % pts.length], { wobble: 0.25, overshoot: 0.4 });
  d += ellipse(r, c, R * 0.74, R * 0.74) + ellipse(r, c, R * 0.2, R * 0.2) + ellipse(r, c, R * 0.07, R * 0.07);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    const o = R * 0.045;
    const p1: Pt = [c[0] + Math.cos(a) * R * 0.2, c[1] + Math.sin(a) * R * 0.2];
    const p2: Pt = [c[0] + Math.cos(a) * R * 0.74, c[1] + Math.sin(a) * R * 0.74];
    d += stroke(r, [p1[0] - Math.sin(a) * o, p1[1] + Math.cos(a) * o], [p2[0] - Math.sin(a) * o, p2[1] + Math.cos(a) * o], tiny);
    d += stroke(r, [p1[0] + Math.sin(a) * o, p1[1] - Math.cos(a) * o], [p2[0] + Math.sin(a) * o, p2[1] - Math.cos(a) * o], tiny);
  }
  return { d, outline: pts };
}
export const gear = gearPath(GEAR.c, GEAR.r, GEAR.n);

export const engine: Part & { wash: Pt[][]; plate: Pt[] } = (() => {
  const { x, y, w, base } = ENGINE;
  let line = "";
  let heavy = "";
  const plinth: Pt[] = [
    [x - 22, base],
    [x + w + 22, base],
    [x + w + 10, base - 24],
    [x - 10, base - 24],
  ];
  heavy += poly(r, plinth, L);
  for (let k = 0; k < 9; k++) line += ellipse(r, [x + 6 + k * 47, base - 12], 2.2, 2.2);
  heavy += stroke(r, [x, base - 24], [x, y], L) + stroke(r, [x + w, base - 24], [x + w, y], L);
  heavy += curve([x, y], [x + w / 2, y - 96], [x + w, y]) + curve([x + 2, y + 1], [x + w / 2, y - 92], [x + w - 2, y + 1]);
  line += stroke(r, [x + 14, base - 28], [x + 14, y + 6], fine) + stroke(r, [x + w - 14, base - 28], [x + w - 14, y + 6], fine);
  line += curve([x + 14, y + 6], [x + w / 2, y - 74], [x + w - 14, y + 6]);
  for (let yy = y + 20; yy < base - 40; yy += 34) line += ellipse(r, [x + 7, yy], 1.8, 1.8) + ellipse(r, [x + w - 7, yy], 1.8, 1.8);
  // a short chimney through the arch
  line += stroke(r, [784, y - 46], [782, y - 80], fine) + stroke(r, [816, y - 46], [818, y - 80], fine) + rect(r, 776, y - 88, 48, 9, fine);
  // the gauge
  line += ellipse(r, GAUGE.c, GAUGE.r, GAUGE.r) + ellipse(r, GAUGE.c, GAUGE.r - 4, GAUGE.r - 4);
  for (let k = 0; k <= 6; k++) {
    const a = Math.PI * (0.8 + (1.4 * k) / 6);
    line += stroke(r, [GAUGE.c[0] + Math.cos(a) * (GAUGE.r - 4), GAUGE.c[1] + Math.sin(a) * (GAUGE.r - 4)], [GAUGE.c[0] + Math.cos(a) * (GAUGE.r - 8), GAUGE.c[1] + Math.sin(a) * (GAUGE.r - 8)], tiny);
  }
  const plate = box(706, PLATE_Y - 21, 188, 32);
  line += poly(r, plate, fine) + ellipse(r, [713, PLATE_Y - 5], 1.6, 1.6) + ellipse(r, [887, PLATE_Y - 5], 1.6, 1.6);
  const body: Pt[] = [
    [x, base - 24],
    [x, y],
    [x + w * 0.25, y - 35],
    [x + w * 0.5, y - 47],
    [x + w * 0.75, y - 35],
    [x + w, y],
    [x + w, base - 24],
  ];
  const shade: Shade[] = [
    sh(plinth, 10, 5),
    sh([[x, y + 1], [x + 18, y + 1], [x + 18, base - 24], [x, base - 24]], 78, 4),
    sh([[x + w - 18, y + 1], [x + w, y + 1], [x + w, base - 24], [x + w - 18, base - 24]], 102, 4),
    sh(gear.outline, 35, 6),
  ];
  return { line, heavy, shade, wash: [body, plinth], plate, fill: [body, plinth, box(776, y - 88, 48, 44)] };
})();

/* ---------------------------------------------------------------- the transfer pipe: engine → every drawer */
/**
 * Out of the engine's right side, across to a riser beside the cabinet, down the riser,
 * and a short stub into each drawer row through the cabinet's side. Drawn for however
 * many rows a page has, so the same pipe serves any number of projects.
 */
export const PIPE = { out: [ENGINE.x + ENGINE.w, 392] as Pt, x: 1056, r: 18, half: 8.5, into: 1088 };
/** The engine's "working" lamp, next to the outlet. */
export const INDICATOR: Pt = [ENGINE.x + ENGINE.w - 34, 392];
export function pipeArt(rowsY: number[]) {
  const rr = seeded(5150);
  const { out, x, r: R, half: h, into } = PIPE;
  const o = { wobble: 0.45, overshoot: 1 };
  const yEnd = Math.max(...rowsY) + 4;
  let line = "";
  // the run across, the elbow, the riser (both walls of the tube)
  for (const s of [-1, 1]) {
    line += stroke(rr, [out[0], out[1] + s * h], [x - R, out[1] + s * h], o);
    line += curve([x - R, out[1] + s * h], [x - s * h, out[1] + s * h], [x - s * h, out[1] + R]);
    line += stroke(rr, [x - s * h, out[1] + R], [x - s * h, yEnd], o);
  }
  line += curve([x - h, yEnd], [x, yEnd + 9], [x + h, yEnd]);
  // a flange where it leaves the engine, and one on the riser
  line += rect(rr, out[0] - 2, out[1] - h - 5, 9, 2 * h + 10, o);
  line += rect(rr, x - h - 4, out[1] + R + 26, 2 * h + 8, 7, o);
  // a small valve on the riser at each drawer row, with a short feed into the cabinet's side
  const tiny = { wobble: 0.25, overshoot: 0.4 };
  for (const y of rowsY) {
    line += ellipse(rr, [x, y], h - 2.5, h - 2.5) + stroke(rr, [x - 2.5, y], [x + 2.5, y], tiny);
    line += stroke(rr, [x + h, y - 3], [into, y - 3], tiny) + stroke(rr, [x + h, y + 3], [into, y + 3], tiny);
  }
  const fill: Pt[][] = [
    box(out[0], out[1] - h, x - out[0], 2 * h),
    box(x - h, out[1] - h, 2 * h, yEnd - out[1] + h),
    ...rowsY.map((y) => box(x + h, y - 3, into - x - h, 6)),
  ];
  return { line, fill };
}
/** The route a project's token rides: out of the engine, along the pipe, into drawer b. */
export function transferRoute(b: { x: number; y: number; w: number; h: number }) {
  const { out, x, r: R } = PIPE;
  const y = b.y + b.h / 2;
  const n = (v: number) => Math.round(v * 10) / 10;
  return `M${n(out[0] - 20)} ${out[1]}H${x - R}Q${x} ${out[1]} ${x} ${out[1] + R}V${n(y - R)}Q${x} ${n(y)} ${x + R} ${n(y)}H${n(b.x + 30)}`;
}

/* ---------------------------------------------------------------- the incubator: the pot on the engine */
/** The pot is the engine's chimney with a lid; a thin pipe runs from it to a hanging tag. */
export const POT = { c: 800, lid: 174, top: 160, neck: [182, 216] as [number, number] };
export const TAG = { x: 448, y: 228, w: 152, h: 96 };
export const pot: Part & { lid: string; steam: string[] } = (() => {
  const rr = seeded(7171);
  const o = { wobble: 0.4, overshoot: 0.8 };
  const { c, lid } = POT;
  // two small handles on the neck, and the incubator pipe: out of the neck, left, down to the tag
  let line = ellipse(rr, [c - 30, 198], 4, 6) + ellipse(rr, [c + 30, 198], 4, 6);
  const h = 4.5;
  const ex = TAG.x + TAG.w / 2;
  for (const s of [-1, 1]) {
    line += stroke(rr, [c - 18, 200 + s * h], [ex + 12, 200 + s * h], o);
    line += curve([ex + 12, 200 + s * h], [ex - s * h, 200 + s * h], [ex - s * h, 212]);
    line += stroke(rr, [ex - s * h, 212], [ex - s * h, TAG.y - 2], o);
  }
  line += rect(rr, ex - h - 3, TAG.y - 6, 2 * h + 6, 5, o) + rect(rr, c - 22, 200 - h - 3, 5, 2 * h + 6, o);
  // the lid (drawn apart so it can rattle) and its knob
  const lidD = curve([c - 26, lid], [c, lid - 30], [c + 26, lid]) + stroke(rr, [c - 28, lid], [c + 28, lid], o) + ellipse(rr, [c, lid - 16], 3.5, 3.5);
  // three wisps of steam
  const steam = [-9, 0, 9].map((dx, k) => curve([c + dx, POT.top - 4], [c + dx + (k % 2 ? 7 : -7), POT.top - 16], [c + dx, POT.top - 28]));
  const fill: Pt[][] = [box(ex + 12, 200 - h, c - 18 - ex - 12, 2 * h), box(ex - h, 200 - h, 2 * h, TAG.y - 200 + h)];
  return { line, heavy: "", shade: [], fill, lid: lidD, steam };
})();

/* ---------------------------------------------------------------- ② the Blueprint Cabinet */
export const CAB = { x: 1108, y: 352, w: 384, base: 826, rail: [368, 414] as [number, number], area: { x: 1126, y: 426, w: 348, h: 378 } };
export const cabinet: Part & { wash: Pt[][] } = (() => {
  const { x, y, w, base } = CAB;
  let line = "";
  let heavy = "";
  const front = box(x, y, w, base - y);
  const side: Pt[] = [[x, y], back([x, y], 0.92), back([x, base], 0.92), [x, base]];
  heavy += poly(r, front, L);
  line += poly(r, side, fine);
  // cornice and kick plinth
  const cornice: Pt[] = [
    [x - 10, y - 14],
    [x + w + 10, y - 14],
    [x + w + 4, y],
    [x - 4, y],
  ];
  heavy += poly(r, cornice, L);
  line += stroke(r, [x + 4, base - 14], [x + w - 4, base - 14], fine);
  // the top rail: a name plate (the tabs for further pages sit to its right)
  line += rect(r, x + 20, CAB.rail[0], w - 40, CAB.rail[1] - CAB.rail[0], fine);
  const shade: Shade[] = [sh(side, 95, 4), sh(cornice, 5, 3), sh(box(x, base - 14, w, 14), 80, 3)];
  return { line, heavy, shade, wash: [front, side], fill: [front, side, cornice] };
})();

/** Where drawer k sits on a page, for the cabinet's layout (cols × rows). */
export function drawerBox(k: number, cols: number, rows: number) {
  const { x, y, w, h } = CAB.area;
  const gap = 7;
  const dw = (w - gap * (cols - 1)) / cols;
  const dh = (h - gap * (rows - 1)) / rows;
  const c = k % cols;
  const row = Math.floor(k / cols);
  return { x: x + c * (dw + gap), y: y + row * (dh + gap), w: dw, h: dh };
}
/** A drawer front: frame, bevel, a brass card holder and a cup pull (drawn per slot, seeded per slot). */
export function drawerArt(k: number, b: { x: number; y: number; w: number; h: number }) {
  const rr = seeded(900 + k);
  const o = { wobble: 0.5, overshoot: 1.2 };
  let d = rect(rr, b.x, b.y, b.w, b.h, o) + rect(rr, b.x + 4, b.y + 4, b.w - 8, b.h - 8, { wobble: 0.3, overshoot: 0.4 });
  // the cup pull sits low on the right, clear of the label card
  const hx = b.x + b.w - 34;
  const hy = b.y + b.h / 2 + 1;
  d += curve([hx - 13, hy - 4], [hx, hy + 7], [hx + 13, hy - 4]) + stroke(rr, [hx - 15, hy - 4], [hx + 15, hy - 4], { wobble: 0.2, overshoot: 0.5 });
  return d;
}

/* ---------------------------------------------------------------- ③ the Inspection Bench */
export const BENCH = { back: 712, front: 768, x0: 130, x1: 640 };
export const bench: Part & { top: Pt[] } = (() => {
  const { back: by, front: fy, x0, x1 } = BENCH;
  let line = "";
  let heavy = "";
  const top: Pt[] = [
    [x0 + 28, by],
    [x1 - 28, by],
    [x1, fy],
    [x0, fy],
  ];
  heavy += poly(r, top, L);
  const apron = box(x0, fy, x1 - x0, 20);
  heavy += poly(r, apron, L);
  for (const x of [x0 + 14, x1 - 32]) line += poly(r, box(x, fy + 20, 18, H - fy - 10), fine, false);
  line += stroke(r, [x0 + 32, 868], [x1 - 32, 868], fine);
  const shade: Shade[] = [sh(apron, 80, 3), sh(top, 4, 14)];
  return { line, heavy, shade, top, fill: [top, apron, ...[x0 + 14, x1 - 32].map((x) => box(x, fy + 20, 18, H - fy - 10))] };
})();
/* ---------------------------------------------------------------- the spotlight lamp */
/** Where the blueprint lies on the bench (1600×900 units): the lamp aims at its centre. */
export const SHEET = { x: 112, y: 372, w: 560, h: 368 };
/** The lamp hangs from the ceiling on a long cord: anchor, and the shade's mouth. */
export const LAMP = { anchor: [392, -10] as Pt, y: 300, mouth: 336, half: 46 };
export const lamp: Part & { bulb: Pt } = (() => {
  const { anchor, y, mouth, half } = LAMP;
  const x = anchor[0];
  const cone: Pt[] = [
    [x - 13, y],
    [x + 13, y],
    [x + half, mouth],
    [x - half, mouth],
  ];
  let line = stroke(r, anchor, [x, y - 14], tiny);
  // a ceiling rose and the cap the shade hangs from
  line += rect(r, x - 5, y - 14, 10, 14, tiny);
  line += poly(r, cone, fine) + ellipse(r, [x, mouth], half, 6);
  return { line, heavy: "", shade: [sh(cone, 80, 3)], fill: [cone], bulb: [x, mouth + 1] };
})();
/** The light: a faint cone from the shade's mouth to the sheet, and its pool. */
export const lightCone = (): Pt[] => [
  [LAMP.anchor[0] - LAMP.half + 6, LAMP.mouth],
  [LAMP.anchor[0] + LAMP.half - 6, LAMP.mouth],
  [SHEET.x + SHEET.w + 40, BENCH.front],
  [SHEET.x - 40, BENCH.front],
];

/* ---------------------------------------------------------------- drawer symbols (in a 32×32 box) */
const SYM: Record<Symbol, (rr: () => number) => string> = {
  book: (rr) => poly(rr, [[2, 8], [16, 5], [16, 27], [2, 29]], tiny) + poly(rr, [[16, 5], [30, 8], [30, 29], [16, 27]], tiny) + scribble(rr, 5, 13, 8) + scribble(rr, 19, 13, 8) + scribble(rr, 5, 18, 7),
  campus: (rr) => rect(rr, 3, 14, 8, 15, tiny) + rect(rr, 13, 7, 7, 22, tiny) + rect(rr, 22, 16, 8, 13, tiny) + curve([7, 10], [16, 0], [26, 12]),
  terminal: (rr) => rect(rr, 2, 5, 28, 22, tiny) + stroke(rr, [6, 12], [11, 16], tiny) + stroke(rr, [11, 16], [6, 20], tiny) + stroke(rr, [14, 21], [22, 21], tiny),
  globe: (rr) => ellipse(rr, [16, 15], 12, 12) + curve([16, 3], [24, 15], [16, 27]) + curve([16, 3], [8, 15], [16, 27]) + stroke(rr, [4, 15], [28, 15], tiny) + stroke(rr, [16, 27], [16, 31], tiny),
  clock: (rr) => rect(rr, 9, 2, 14, 28, tiny) + ellipse(rr, [16, 10], 5, 5) + stroke(rr, [16, 10], [16, 7], tiny) + stroke(rr, [16, 10], [18.5, 11], tiny) + stroke(rr, [16, 16], [16, 25], tiny),
  board: (rr) => rect(rr, 2, 5, 28, 20, tiny) + rect(rr, 5, 8, 7, 10, tiny) + rect(rr, 14, 8, 7, 10, tiny) + stroke(rr, [6, 25], [4, 31], tiny) + stroke(rr, [26, 25], [28, 31], tiny),
  laptop: (rr) => rect(rr, 6, 6, 20, 15, tiny) + poly(rr, [[4, 22], [28, 22], [31, 28], [1, 28]], tiny) + scribble(rr, 9, 11, 12),
  ballot: (rr) => rect(rr, 5, 12, 22, 17, tiny) + stroke(rr, [11, 12], [21, 12], { wobble: 0.1, overshoot: 0 }) + rect(rr, 11, 2, 10, 8, tiny) + rect(rr, 13, 18, 6, 5, tiny),
  sheet: (rr) => rect(rr, 6, 3, 20, 26, tiny) + scribble(rr, 9, 10, 13) + scribble(rr, 9, 15, 10) + scribble(rr, 9, 20, 12),
};
export const symbolPath = (s: Symbol, seed: number) => SYM[s](seeded(seed));
