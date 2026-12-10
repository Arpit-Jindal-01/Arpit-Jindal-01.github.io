import { ellipse, hatch, poly, seeded, stroke, type LineOpts, type Pt } from "@/components/corridor/sketch";
import { curve, rect, scribble } from "@/components/rooms/draw";

/**
 * E · THE TIME MACHINE (TimeLock Predictions): a tall case clock against the right wall.
 * Its face carries a padlock (answers stay sealed until the unlock time), its trunk shows
 * the gear train and pendulum, and its base has two sealed drawers, YES and NO (a side,
 * once staked, can't be changed). Drawn in scene units of the 1600×900 hall.
 */

const r = seeded(51234);
const L: LineOpts = { wobble: 0.9, overshoot: 3 };
const fine: LineOpts = { wobble: 0.5, overshoot: 1.2 };
const tiny: LineOpts = { wobble: 0.3, overshoot: 0.5 };
type Shade = { pts: Pt[]; d: string };
const sh = (pts: Pt[], angle: number, gap: number): Shade => ({ pts, d: hatch(r, pts, angle, gap) });
const box = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** Key geometry, shared with the component (rotation centres) and the HTML over it. */
export const TM = {
  x: 1316,
  w: 132,
  hoodTop: 252,
  hood: 300,
  waist: 452,
  plinth: 660,
  floor: 742,
  face: { c: [1382, 372] as Pt, r: 50 },
  pend: { pivot: [1382, 470] as Pt, len: 128 },
  gears: [
    { c: [1350, 494] as Pt, r: 20, n: 10 },
    { c: [1413, 486] as Pt, r: 15, n: 8 },
  ],
  lamp: [1426, 316] as Pt,
  /** The part of the hall to show on a phone, around the clock. */
  crop: { x: 1262, y: 222, w: 230, h: 540 },
};
const SIDE = 16; // the visible left side of the case, towards the vanishing point

function gear(c: Pt, R: number, n: number) {
  const depth = Math.max(4, R * 0.16);
  let d = "";
  const pts: Pt[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const s = (Math.PI * 2) / n;
    for (const [da, rr] of [
      [0, R - depth / 2],
      [s * 0.2, R + depth / 2],
      [s * 0.48, R + depth / 2],
      [s * 0.66, R - depth / 2],
    ] as const)
      pts.push([c[0] + Math.cos(a + da) * rr, c[1] + Math.sin(a + da) * rr]);
  }
  for (let i = 0; i < pts.length; i++) d += stroke(r, pts[i], pts[(i + 1) % pts.length], { wobble: 0.2, overshoot: 0.3 });
  d += ellipse(r, c, R * 0.3, R * 0.3) + ellipse(r, c, R * 0.08, R * 0.08);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.4;
    d += stroke(r, [c[0] + Math.cos(a) * R * 0.3, c[1] + Math.sin(a) * R * 0.3], [c[0] + Math.cos(a) * R * 0.78, c[1] + Math.sin(a) * R * 0.78], tiny);
  }
  return { d, outline: pts };
}

/** The case, hood, trunk and base (still); the moving parts are separate below. */
export const timeCase = (() => {
  const { x, w, hoodTop, hood, waist, plinth, floor } = TM;
  const x1 = x + w;
  let line = "";
  let heavy = "";
  // base: wider than the trunk, two sealed drawers
  const base: Pt[] = box(x - 12, plinth, w + 24, floor - plinth);
  heavy += poly(r, base, L);
  line += rect(r, x - 18, floor - 8, w + 36, 8, fine);
  const drawers = [box(x - 2, plinth + 14, w / 2 - 6, 50), box(x + w / 2 + 8, plinth + 14, w / 2 - 6, 50)];
  for (const dr of drawers) line += poly(r, dr, fine);
  // a little knob and a wax seal on each drawer
  for (const dr of drawers) {
    const cx = (dr[0][0] + dr[1][0]) / 2;
    line += ellipse(r, [cx, dr[0][1] + 34], 3, 3);
  }
  // a chain across both drawers, held by a padlock
  line += curve([x + 4, plinth + 30], [x + w / 2, plinth + 44], [x + w - 4, plinth + 30]);
  for (let k = 0; k < 9; k++) {
    const t = (k + 0.5) / 9;
    const px = x + 4 + (w - 8) * t;
    const py = plinth + 30 + Math.sin(Math.PI * t) * 7;
    line += ellipse(r, [px, py], 3.4, 2);
  }
  line += rect(r, x + w / 2 - 8, plinth + 38, 16, 13, fine) + curve([x + w / 2 - 5, plinth + 38], [x + w / 2, plinth + 28], [x + w / 2 + 5, plinth + 38]);
  // trunk with a glazed door showing the works
  heavy += stroke(r, [x, plinth], [x, hood], L) + stroke(r, [x1, plinth], [x1, hood], L);
  const door: Pt[] = box(x + 16, waist - 6, w - 32, plinth - waist - 10);
  line += poly(r, door, fine) + poly(r, box(x + 22, waist, w - 44, plinth - waist - 22), tiny);
  // hood: a cornice and a broken-arch pediment
  heavy += stroke(r, [x - 8, hood], [x1 + 8, hood], L) + stroke(r, [x - 8, hood], [x - 8, hood - 8], fine) + stroke(r, [x1 + 8, hood], [x1 + 8, hood - 8], fine);
  line += stroke(r, [x - 6, hood - 8], [x1 + 6, hood - 8], fine);
  heavy += curve([x - 4, hood - 8], [x + w / 2, hoodTop - 28], [x1 + 4, hood - 8]);
  line += ellipse(r, [x + w / 2, hoodTop + 4], 6, 6);
  // the face's square frame (the face itself is a door, drawn separately)
  line += poly(r, box(x + 8, hood + 10, w - 16, waist - hood - 22), fine);
  // the left side of the case, receding
  const side: Pt[] = [
    [x, hood],
    [x - SIDE, hood + 6],
    [x - SIDE, plinth],
    [x, plinth],
  ];
  line += poly(r, side, fine, false);
  const baseSide: Pt[] = [
    [x - 12, plinth],
    [x - 12 - SIDE, plinth + 6],
    [x - 12 - SIDE, floor - 4],
    [x - 12, floor],
  ];
  line += poly(r, baseSide, fine, false);
  // the "unlock" lamp beside the face
  line += ellipse(r, TM.lamp, 8, 8) + rect(r, TM.lamp[0] - 4, TM.lamp[1] + 8, 8, 5, tiny);
  // a brass plate under the face
  line += rect(r, x + 30, waist - 20, w - 60, 12, tiny);
  const shade: Shade[] = [sh(side, 95, 3.5), sh(baseSide, 95, 3.5), sh(box(x - 12, floor - 22, w + 24, 14), 20, 4)];
  const fill: Pt[][] = [
    base,
    side,
    baseSide,
    box(x, hood, w, plinth - hood),
    [
      [x - 8, hood],
      [x + w / 2, hoodTop - 18],
      [x1 + 8, hood],
    ],
  ];
  const wash = {
    wood: [box(x, hood, w, plinth - hood), base, side, baseSide],
    drawers,
  };
  return { line, heavy, shade, fill, wash };
})();

/** The clock face: a little door that swings open when you inspect the machine. */
export const timeFace = (() => {
  const { c, r: R } = TM.face;
  let line = ellipse(r, c, R, R) + ellipse(r, c, R - 6, R - 6);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const long = k % 3 === 0;
    line += stroke(r, [c[0] + Math.cos(a) * (R - 8), c[1] + Math.sin(a) * (R - 8)], [c[0] + Math.cos(a) * (R - (long ? 16 : 12)), c[1] + Math.sin(a) * (R - (long ? 16 : 12))], tiny);
  }
  // the padlock in the face
  const ly = c[1] + 20;
  line += rect(r, c[0] - 8, ly, 16, 12, tiny) + curve([c[0] - 5, ly], [c[0], ly - 11], [c[0] + 5, ly]) + ellipse(r, [c[0], ly + 6], 1.5, 1.5);
  return { line, hinge: [c[0] - R, c[1]] as Pt };
})();

/** Behind the face: a tiny pencil diagram of how the contract keeps time. */
export const timeWorks = (() => {
  const { c } = TM.face;
  let line = "";
  line += rect(r, c[0] - 34, c[1] - 26, 30, 16, tiny) + rect(r, c[0] + 4, c[1] - 26, 30, 16, tiny) + rect(r, c[0] - 15, c[1] + 6, 30, 16, tiny);
  line += stroke(r, [c[0] - 4, c[1] - 18], [c[0] + 4, c[1] - 18], tiny) + stroke(r, [c[0] - 19, c[1] - 10], [c[0] - 4, c[1] + 6], tiny) + stroke(r, [c[0] + 19, c[1] - 10], [c[0] + 4, c[1] + 6], tiny);
  line += scribble(r, c[0] - 30, c[1] + 32, 60);
  return { line };
})();

/** The hands (rotate about the face's centre). */
export const timeHands = (() => {
  const { c } = TM.face;
  return {
    hour: `M${c[0]} ${c[1] + 5}L${c[0]} ${c[1] - 24}M${c[0] - 3} ${c[1] - 18}L${c[0]} ${c[1] - 25}L${c[0] + 3} ${c[1] - 18}`,
    minute: `M${c[0]} ${c[1] + 7}L${c[0]} ${c[1] - 36}`,
  };
})();

export const timeGears = TM.gears.map((g) => ({ ...g, ...gear(g.c, g.r, g.n) }));
const g0 = timeGears[0];
export const timeGearShade = [sh(g0.outline, 40, 4)];

/** The pendulum (swings about its pivot). */
export const timePendulum = (() => {
  const [px, py] = TM.pend.pivot;
  const len = TM.pend.len;
  let line = stroke(r, [px - 1.5, py], [px - 1.5, py + len], { wobble: 0.2, overshoot: 0 }) + stroke(r, [px + 1.5, py], [px + 1.5, py + len], { wobble: 0.2, overshoot: 0 });
  line += ellipse(r, [px, py + len + 12], 14, 14) + ellipse(r, [px, py + len + 12], 8, 8);
  return { line, bob: [px, py + len + 12] as Pt };
})();
