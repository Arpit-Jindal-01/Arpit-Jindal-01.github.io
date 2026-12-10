import { ellipse, hatch, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { leaf, rect, scribble } from "../draw";

/**
 * The elevator lobby, drawn once in a 1200×720 box with the same seeded pencil
 * strokes as the corridor. Each part keeps its own path set so it can be drawn
 * in on arrival, darken when it is touched and take a watercolour wash.
 */

export const W = 1200;
export const H = 720;
const r = seeded(7314);
const L = { wobble: 1.1, overshoot: 4 };
const fine = { wobble: 0.6, overshoot: 1.5 };

export type Shade = { pts: Pt[]; d: string };
const sh = (pts: Pt[], angle: number, gap: number): Shade => ({ pts, d: hatch(r, pts, angle, gap) });
const box = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/* ---- key geometry (shared with the HTML laid over the drawing) ---- */
export const FRAME = { x: 420, y: 92, w: 360, h: 508 };
export const OPENING = { x: 455, y: 252, w: 290, h: 348 };
export const DIAL = { cx: 600, cy: 206, r: 80 };
export const WINDOW = { x: 534, y: 214, w: 132, h: 26 };
export const PANEL = { x: 846, y: 292, w: 92, h: 262 };
export const BUTTONS: Pt[] = [
  [892, 352],
  [892, 404],
  [892, 456],
  [892, 508],
];
export const SLOT = { x: 866, y: 532, w: 52, h: 8 };
/** Floors on the dial: L, then 01 to 04 (degrees from straight up). */
export const STOPS = [-72, -36, 0, 36, 72];
const FLOOR_Y = 600;
const VP: Pt = [600, 330];

/* ---- the room ---- */
export const room = (() => {
  let line = "";
  // cornice and ceiling band
  line += stroke(r, [0, 40], [W, 38], { wobble: 2, overshoot: 0 });
  line += stroke(r, [0, 54], [W, 53], { wobble: 2, overshoot: 0 });
  for (let x = 14; x < W; x += 34) line += rect(r, x, 54, 16, 10, fine);
  // the floor line and skirting
  line += stroke(r, [0, FLOOR_Y], [W, FLOOR_Y - 2], { wobble: 2, overshoot: 0 });
  line += stroke(r, [0, FLOOR_Y - 16], [FRAME.x - 34, FLOOR_Y - 16], { wobble: 1.4, overshoot: 0 });
  line += stroke(r, [FRAME.x + FRAME.w + 34, FLOOR_Y - 16], [W, FLOOR_Y - 17], { wobble: 1.4, overshoot: 0 });
  // dado rail
  line += stroke(r, [0, 430], [FRAME.x - 34, 431], L) + stroke(r, [0, 438], [FRAME.x - 34, 439], fine);
  line += stroke(r, [FRAME.x + FRAME.w + 34, 431], [W, 430], L) + stroke(r, [FRAME.x + FRAME.w + 34, 439], [W, 438], fine);
  // wall panels below the rail
  for (const x of [40, 200]) line += rect(r, x, 462, 130, 108, fine);
  for (const x of [990]) line += rect(r, x, 462, 150, 108, fine);
  // pilasters either side of the elevator
  for (const x of [FRAME.x - 34, FRAME.x + FRAME.w + 6]) {
    line += poly(r, box(x, 70, 28, FLOOR_Y - 70), L);
    line += rect(r, x - 5, 62, 38, 12, fine) + rect(r, x - 5, FLOOR_Y - 26, 38, 10, fine);
    line += stroke(r, [x + 9, 90], [x + 9, FLOOR_Y - 34], fine) + stroke(r, [x + 19, 90], [x + 19, FLOOR_Y - 34], fine);
  }
  // floor tiles in perspective
  for (let i = -9; i <= 9; i++) {
    const x = 600 + i * 96;
    const t = (H - FLOOR_Y) / (H - VP[1]);
    line += stroke(r, [VP[0] + (x - VP[0]) * (1 - t) + (x - VP[0]) * 0, FLOOR_Y], [x, H], { wobble: 1, overshoot: 0 });
  }
  for (const y of [622, 652, 692]) line += stroke(r, [0, y], [W, y + (r() - 0.5) * 2], { wobble: 1.4, overshoot: 0 });
  const shade: Shade[] = [
    sh(box(0, 40, W, 14), 60, 5),
    sh(box(0, FLOOR_Y - 16, FRAME.x - 34, 16), 70, 4),
    sh(box(FRAME.x + FRAME.w + 34, FLOOR_Y - 17, W, 17), 70, 4),
    sh(box(FRAME.x - 34, 70, 8, FLOOR_Y - 70), 90, 3),
    sh(box(FRAME.x + FRAME.w + 26, 70, 8, FLOOR_Y - 70), 90, 3),
    sh([[0, 652], [W, 652], [W, H], [0, H]], 20, 7),
  ];
  return { line, shade };
})();

/* ---- sconces, a plant ---- */
export const fittings = (() => {
  let line = "";
  for (const x of [FRAME.x - 20, FRAME.x + FRAME.w + 20]) {
    line += rect(r, x - 8, 286, 16, 26, fine);
    line += poly(r, [[x - 20, 268], [x + 20, 268], [x + 12, 290], [x - 12, 290]], fine);
    line += ellipse(r, [x, 268], 20, 4);
  }
  // a plant in the right corner
  line += poly(r, [[1102, 600], [1168, 600], [1160, 538], [1110, 538]], L);
  line += stroke(r, [1106, 552], [1164, 552], fine);
  const stems: [Pt, Pt][] = [
    [[1135, 538], [1100, 452]],
    [[1135, 538], [1150, 430]],
    [[1135, 538], [1186, 470]],
    [[1135, 538], [1120, 410]],
    [[1135, 538], [1080, 494]],
  ];
  for (const [a, b] of stems) line += leaf(r, a, b, 11);
  return { line, shade: [sh([[1102, 600], [1168, 600], [1160, 538], [1110, 538]], 75, 5)] };
})();
export const SCONCES: Pt[] = [
  [FRAME.x - 20, 300],
  [FRAME.x + FRAME.w + 20, 300],
];

/* ---- the elevator: frame, dial, window ---- */
export const frame = (() => {
  const { x, y, w } = FRAME;
  let line = "";
  // stepped art-deco head
  line += poly(r, [[x, FLOOR_Y], [x, y + 60], [x + 40, y + 60], [x + 40, y + 24], [x + 90, y + 24], [x + 90, y], [x + w - 90, y], [x + w - 90, y + 24], [x + w - 40, y + 24], [x + w - 40, y + 60], [x + w, y + 60], [x + w, FLOOR_Y]], L, false);
  line += poly(r, [[x + 14, FLOOR_Y], [x + 14, y + 74], [x + 52, y + 74], [x + 52, y + 38], [x + 102, y + 38], [x + 102, y + 14], [x + w - 102, y + 14], [x + w - 102, y + 38], [x + w - 52, y + 38], [x + w - 52, y + 74], [x + w - 14, y + 74], [x + w - 14, FLOOR_Y]], fine, false);
  // the door surround
  const o = OPENING;
  line += poly(r, [[o.x - 10, FLOOR_Y], [o.x - 10, o.y - 10], [o.x + o.w + 10, o.y - 10], [o.x + o.w + 10, FLOOR_Y]], L, false);
  line += stroke(r, [o.x, o.y], [o.x + o.w, o.y], fine);
  // sunburst rays above the doors, either side of the dial
  for (const a of [-150, -128, -52, -30]) {
    const t = (a * Math.PI) / 180;
    line += stroke(r, [DIAL.cx + Math.cos(t) * (DIAL.r + 10), DIAL.cy + Math.sin(t) * (DIAL.r + 10)], [DIAL.cx + Math.cos(t) * (DIAL.r + 44), DIAL.cy + Math.sin(t) * (DIAL.r + 30)], fine);
  }
  // threshold plate
  line += poly(r, box(o.x - 16, FLOOR_Y - 2, o.w + 32, 10), fine);
  const shade: Shade[] = [
    sh(box(x, y + 60, 14, FLOOR_Y - y - 60), 90, 3.4),
    sh(box(x + w - 14, y + 60, 14, FLOOR_Y - y - 60), 90, 3.4),
    sh(box(x + 90, y, w - 180, 14), 0, 3.5),
    sh(box(o.x - 10, o.y - 10, o.w + 20, 10), 20, 4),
  ];
  return { line, shade };
})();

export const dial = (() => {
  const { cx, cy, r: R } = DIAL;
  let line = "";
  // half-moon housing
  let arc = "";
  for (let i = 0; i <= 18; i++) {
    const t = Math.PI + (Math.PI * i) / 18;
    arc += `${i ? "L" : "M"}${(cx + Math.cos(t) * R).toFixed(1)} ${(cy + Math.sin(t) * R).toFixed(1)}`;
  }
  line += arc + stroke(r, [cx - R - 4, cy], [cx + R + 4, cy], L);
  let inner = "";
  for (let i = 0; i <= 18; i++) {
    const t = Math.PI + (Math.PI * i) / 18;
    inner += `${i ? "L" : "M"}${(cx + Math.cos(t) * (R - 12)).toFixed(1)} ${(cy + Math.sin(t) * (R - 12)).toFixed(1)}`;
  }
  line += inner;
  // ticks for every stop and the half-floors between
  for (let a = -80; a <= 80; a += 9) {
    const t = ((a - 90) * Math.PI) / 180;
    const long = STOPS.includes(a) ? 12 : 5;
    line += stroke(r, [cx + Math.cos(t) * (R - 12), cy + Math.sin(t) * (R - 12)], [cx + Math.cos(t) * (R - 12 - long), cy + Math.sin(t) * (R - 12 - long)], { wobble: 0.3, overshoot: 0 });
  }
  line += ellipse(r, [cx, cy - 2], 7, 7);
  // the mechanical window below
  line += poly(r, box(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h), fine);
  const wash = arc + `L${cx + R} ${cy}Z`;
  return { line, wash, shade: [sh(box(WINDOW.x, WINDOW.y + WINDOW.h - 6, WINDOW.w, 6), 0, 2.5)] };
})();
/** Where each stop's label sits on the dial. */
export const STOP_LABELS = STOPS.map((a) => {
  const t = ((a - 90) * Math.PI) / 180;
  return [DIAL.cx + Math.cos(t) * (DIAL.r - 36), DIAL.cy + Math.sin(t) * (DIAL.r - 36) + 5] as Pt;
});

/* ---- the control panel ---- */
export const panel = (() => {
  const { x, y, w, h } = PANEL;
  let line = poly(r, [[x + 8, y], [x + w - 8, y], [x + w, y + 8], [x + w, y + h - 8], [x + w - 8, y + h], [x + 8, y + h], [x, y + h - 8], [x, y + 8]], L);
  line += poly(r, box(x + 8, y + 10, w - 16, h - 20), fine);
  // screws
  for (const p of [[x + 14, y + 16], [x + w - 14, y + 16], [x + 14, y + h - 16], [x + w - 14, y + h - 16]] as Pt[]) line += ellipse(r, p, 2.6, 2.6);
  // the engraved </> at the top
  line += stroke(r, [878, 316], [870, 322], fine) + stroke(r, [870, 322], [878, 328], fine);
  line += stroke(r, [896, 313], [888, 331], fine);
  line += stroke(r, [906, 316], [914, 322], fine) + stroke(r, [914, 322], [906, 328], fine);
  // the letter slot
  line += poly(r, box(SLOT.x, SLOT.y, SLOT.w, SLOT.h), fine);
  const wash = `M${x + 8} ${y}L${x + w - 8} ${y}L${x + w} ${y + 8}L${x + w} ${y + h - 8}L${x + w - 8} ${y + h}L${x + 8} ${y + h}L${x} ${y + h - 8}L${x} ${y + 8}Z`;
  return { line, wash, shade: [sh(box(SLOT.x, SLOT.y, SLOT.w, SLOT.h), 0, 1.8), sh(box(x + w - 6, y + 8, 6, h - 16), 90, 2.5)] };
})();
export const buttonArt = BUTTONS.map((c, i) => {
  const rr = seeded(900 + i);
  return {
    line: ellipse(rr, c, 16, 16) + ellipse(rr, c, 11, 11),
    wash: `M${c[0] - 16} ${c[1]}a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z`,
    tick: stroke(rr, [c[0] - 34, c[1]], [c[0] - 24, c[1]], fine),
  };
});

/* ---- the light that spills out of the car when the doors open ---- */
export const spill = `M${OPENING.x} ${FLOOR_Y}L${OPENING.x + OPENING.w} ${FLOOR_Y}L${OPENING.x + OPENING.w + 150} ${H}L${OPENING.x - 150} ${H}Z`;

/* ---- the doors: each leaf in its own 145×348 box ---- */
export const DOOR = { w: OPENING.w / 2, h: OPENING.h };
export const doorArt = [0, 1].map((side) => {
  const rr = seeded(5100 + side);
  const { w, h } = DOOR;
  let line = poly(rr, box(1, 1, w - 2, h - 2), L);
  line += poly(rr, box(18, 22, w - 36, 130), fine) + poly(rr, box(18, 172, w - 36, 150), fine);
  // a diamond inlay in each upper panel
  const c: Pt = [w / 2, 87];
  line += poly(rr, [[c[0], c[1] - 40], [c[0] + 30, c[1]], [c[0], c[1] + 40], [c[0] - 30, c[1]]], fine);
  // the meeting edge, a little heavier
  const edge = side === 0 ? w - 2 : 2;
  line += stroke(rr, [edge, 2], [edge, h - 2], L);
  const shade: Shade[] = [
    { pts: box(18, 172, w - 36, 150), d: hatch(rr, box(18, 172, w - 36, 150), side ? 55 : 125, 6) },
    { pts: box(side ? 0 : w - 10, 0, 10, h), d: hatch(rr, box(side ? 0 : w - 10, 0, 10, h), 90, 3) },
  ];
  return { line, shade, wash: `M1 1H${w - 1}V${h - 1}H1Z` };
});

/* ---- inside the car: a little scene for each floor (290×348) ---- */
export const CAR = { w: OPENING.w, h: OPENING.h };
const car = (seed: number, draw: (rr: () => number) => string) => draw(seeded(seed));
export const carRoom = car(61, (rr) => {
  const { w, h } = CAR;
  // back wall, floor and side walls in a shallow perspective
  return (
    poly(rr, [[30, 20], [w - 30, 20], [w - 30, h - 60], [30, h - 60]], fine) +
    stroke(rr, [0, 0], [30, 20], fine) +
    stroke(rr, [w, 0], [w - 30, 20], fine) +
    stroke(rr, [0, h], [30, h - 60], fine) +
    stroke(rr, [w, h], [w - 30, h - 60], fine)
  );
});
export const floorArt: Record<string, string> = {
  // 01 ideas: a wall of pinned sketches, a bulb, arrows between them
  ideas: car(71, (rr) => {
    let d = "";
    const notes: [number, number, number, number][] = [
      [44, 150, 70, 56],
      [126, 140, 62, 70],
      [198, 154, 54, 50],
      [60, 220, 58, 48],
      [190, 216, 60, 56],
    ];
    for (const [x, y, w, h] of notes) {
      d += rect(rr, x, y, w, h, fine);
      d += scribble(rr, x + 8, y + 16, w - 16) + scribble(rr, x + 8, y + 28, w - 24);
      d += ellipse(rr, [x + w / 2, y + 3], 2.5, 2.5);
    }
    // a light bulb
    d += ellipse(rr, [150, 246], 14, 16) + stroke(rr, [144, 262], [144, 272], fine) + stroke(rr, [156, 262], [156, 272], fine) + stroke(rr, [142, 274], [158, 274], fine);
    for (const a of [-60, -20, 20, 60]) {
      const t = ((a - 90) * Math.PI) / 180;
      d += stroke(rr, [150 + Math.cos(t) * 22, 246 + Math.sin(t) * 24], [150 + Math.cos(t) * 30, 246 + Math.sin(t) * 32], { wobble: 0.3, overshoot: 0 });
    }
    d += stroke(rr, [114, 178], [126, 172], fine) + stroke(rr, [188, 176], [198, 180], fine);
    return d;
  }),
  // 02 opportunities: a desk with a folder, a stack of papers and a note
  opportunities: car(72, (rr) => {
    let d = poly(rr, [[36, 236], [254, 236], [262, 248], [28, 248]], fine);
    d += stroke(rr, [40, 248], [40, 288], fine) + stroke(rr, [250, 248], [250, 288], fine);
    // folder
    d += poly(rr, [[60, 234], [70, 190], [150, 190], [140, 234]], fine) + poly(rr, [[70, 190], [80, 182], [110, 182], [116, 190]], fine);
    // paper stack
    for (let i = 0; i < 4; i++) d += poly(rr, [[164 + i, 232 - i * 5], [230 + i, 232 - i * 5], [228 + i, 226 - i * 5], [166 + i, 226 - i * 5]], { wobble: 0.3, overshoot: 0.5 });
    // a note on the wall
    d += rect(rr, 176, 140, 64, 52, fine) + scribble(rr, 184, 158, 48) + scribble(rr, 184, 172, 36);
    return d;
  }),
  // 03 collaborations: a table with two chairs and a board of stickies
  collaborations: car(73, (rr) => {
    let d = rect(rr, 60, 130, 170, 90, fine);
    for (const [x, y] of [[72, 144], [110, 140], [150, 146], [190, 142], [86, 180], [134, 182], [176, 178]] as Pt[]) d += rect(rr, x, y, 26, 24, { wobble: 0.4, overshoot: 0.6 });
    d += ellipse(rr, [145, 262], 64, 12) + stroke(rr, [145, 274], [145, 300], fine);
    // two chairs, facing each other
    d += poly(rr, [[54, 236], [54, 290], [70, 290]], fine, false) + stroke(rr, [54, 268], [80, 268], fine) + stroke(rr, [80, 268], [80, 300], fine);
    d += poly(rr, [[236, 236], [236, 290], [220, 290]], fine, false) + stroke(rr, [236, 268], [210, 268], fine) + stroke(rr, [210, 268], [210, 300], fine);
    return d;
  }),
  // 04 conversations: a quiet desk, a chair, one blank sheet
  conversations: car(74, (rr) => {
    let d = poly(rr, [[52, 236], [238, 236], [246, 248], [44, 248]], fine);
    d += stroke(rr, [56, 248], [56, 300], fine) + stroke(rr, [234, 248], [234, 300], fine);
    // chair behind the desk
    d += poly(rr, [[118, 236], [118, 186], [172, 186], [172, 236]], fine, false) + stroke(rr, [124, 198], [166, 198], fine);
    // a small lamp
    d += stroke(rr, [214, 236], [214, 196], fine) + poly(rr, [[198, 196], [230, 196], [222, 178], [206, 178]], fine);
    return d;
  }),
};
/** The blank sheet on the conversation desk (in car units). */
export const SHEET = { x: 104, y: 222, w: 84, h: 12 };

/* ---- floor 04, the conversation room, walked into through the lift doors (800×600, drawn wider than its box) ---- */
export const R4 = { w: 800, h: 600 };
/** Where the blank sheet lies on the desk. */
export const R4_PAPER = { x: 330, y: 372, w: 140, h: 44 };
export const room4 = (() => {
  const rr = seeded(8812);
  let line = "";
  // floor, skirting and a ceiling line, running out past the edges
  line += stroke(rr, [-500, 470], [1300, 468], { wobble: 2, overshoot: 0 });
  line += stroke(rr, [-500, 454], [1300, 453], { wobble: 1.4, overshoot: 0 });
  line += stroke(rr, [-500, 30], [1300, 31], { wobble: 2, overshoot: 0 });
  for (const y of [500, 540, 590]) line += stroke(rr, [-500, y], [1300, y + (rr() - 0.5) * 3], { wobble: 1.6, overshoot: 0 });
  // floorboards running towards the window
  for (let i = -8; i <= 8; i++) line += stroke(rr, [400 + i * 60, 470], [400 + i * 140, 640], { wobble: 1, overshoot: 0 });
  // the window, with a curtain on each side and a sill
  line += poly(rr, box(300, 70, 200, 190), L) + poly(rr, box(310, 80, 180, 170), fine);
  line += stroke(rr, [400, 80], [400, 250], fine) + stroke(rr, [310, 160], [490, 160], fine);
  line += poly(rr, box(288, 260, 224, 12), fine);
  line += `M280 52 Q296 150 284 262 M270 52 Q282 160 262 270` + `M520 52 Q504 150 516 262 M530 52 Q518 160 538 270`;
  line += stroke(rr, [250, 50], [550, 50], L);
  // a moon (or a sun) in the window, and a few far roofs
  line += ellipse(rr, [448, 118], 16, 16);
  line += poly(rr, [[310, 230], [338, 206], [366, 230], [390, 214], [420, 232], [452, 210], [490, 228]], fine, false);
  // the desk
  line += poly(rr, [[200, 404], [600, 404], [616, 420], [184, 420]], L);
  line += stroke(rr, [184, 420], [184, 432], L) + stroke(rr, [616, 420], [616, 432], L) + stroke(rr, [184, 432], [616, 432], L);
  line += poly(rr, box(204, 432, 20, 132), L) + poly(rr, box(576, 432, 20, 132), L);
  line += poly(rr, box(450, 432, 110, 56), fine) + stroke(rr, [490, 460], [520, 460], fine);
  // the chair, pulled out a little, waiting
  line += poly(rr, [[318, 404], [322, 318], [394, 318], [398, 404]], fine, false) + stroke(rr, [326, 340], [390, 340], fine) + stroke(rr, [326, 362], [390, 362], fine);
  // a desk lamp, a mug, a pen
  line += stroke(rr, [540, 404], [552, 340], fine) + stroke(rr, [552, 340], [586, 322], fine) + poly(rr, [[576, 312], [606, 306], [612, 330], [584, 336]], fine) + ellipse(rr, [536, 404], 16, 4);
  line += poly(rr, box(236, 380, 26, 24), fine) + `M262 386 q10 0 10 8 q0 8 -10 8`;
  line += stroke(rr, [486, 398], [530, 388], fine);
  // a bookshelf on the right
  line += poly(rr, box(640, 150, 120, 304), L);
  for (const y of [222, 298, 374]) line += stroke(rr, [640, y], [760, y], fine);
  let x = 648;
  for (const y of [150, 222, 298, 374]) {
    x = 648 + rr() * 6;
    while (x < 742) {
      const w = 9 + rr() * 9;
      const h = 44 + rr() * 22;
      line += poly(rr, box(x, y + 72 - h, w, h), { wobble: 0.3, overshoot: 0.5 });
      x += w + 2;
    }
  }
  // a plant on the left
  line += poly(rr, [[70, 454], [130, 454], [124, 404], [76, 404]], L);
  for (const [a, b] of [[[100, 404], [70, 330]], [[100, 404], [118, 310]], [[100, 404], [150, 350]], [[100, 404], [86, 300]]] as [Pt, Pt][]) line += leaf(rr, a, b, 10);
  const shade: Shade[] = [
    { pts: box(-500, 454, 1800, 16), d: hatch(rr, box(-500, 454, 1800, 16), 70, 5) },
    { pts: box(184, 420, 432, 12), d: hatch(rr, box(184, 420, 432, 12), 70, 4) },
    { pts: box(640, 150, 120, 304), d: hatch(rr, box(640, 150, 120, 304), 60, 9) },
    { pts: box(310, 80, 180, 170), d: hatch(rr, box(310, 80, 180, 170), 30, 11) },
  ];
  // light from the window and the lamp
  const glow = `M300 272 L500 272 L640 470 L160 470 Z`;
  return { line, shade, glow };
})();
