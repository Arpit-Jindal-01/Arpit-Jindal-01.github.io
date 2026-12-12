import { ellipse, hatch, poly, seeded, stroke, type LineOpts, type Pt, type Rng } from "@/components/corridor/sketch";

/**
 * THE DEVELOPER'S STUDIO (the Work room), drawn once in a 1200×600 box with the same seeded
 * pencil as the corridor: one room. On the left of the back wall hangs the Project Wall (a
 * framed panel; its frames are HTML laid over it). On the right, the workstation: a desk with a
 * large monitor, keyboard, mouse, notebooks and a pencil cup, and Arpit seen from behind at a
 * three-quarter angle, sitting in his chair, coding. He is a fictional drawing (short dark hair,
 * glasses, a dark jacket), not a likeness of any photograph. Graphite and cross-hatching on
 * paper; the only colour is the screen's own light.
 */

export const W = 1200;
export const H = 600;
/** The monitor's glass, where the HTML preview sits (art coordinates). */
export const SCREEN = { x: 770, y: 148, w: 360, h: 212 };
/** The framed panel the project frames hang in. */
export const PANEL = { x: 40, y: 46, w: 480, h: 338 };
/** Inside the panel: where the HTML wall goes. */
export const WALL_AREA = { x: 54, y: 58, w: 452, h: 314 };
/** The project card, leaning on the desk's drawers. */
export const CARD = { x: 976, y: 452, w: 218, h: 144 };
/** The CURRENTLY COOKING note, pinned to the wall above his head. */
export const NOTE = { x: 612, y: 104, w: 104, h: 58 };
/** Where his head turns from (the base of the neck). */
export const NECK: [number, number] = [670, 296];

const r = seeded(20261213);
const L: LineOpts = { wobble: 1, overshoot: 3 };
const fine: LineOpts = { wobble: 0.6, overshoot: 1.5 };
const tiny: LineOpts = { wobble: 0.3, overshoot: 0.6 };

export type Shade = { pts: Pt[]; d: string; tone: "dark" | "mid" | "light" };
export type Part = { line: string; heavy: string; shade: Shade[]; paper: Pt[][] };
const f = (n: number) => (Math.round(n * 10) / 10).toString();
const empty = (): Part => ({ line: "", heavy: "", shade: [], paper: [] });
/** The figure and his chair were drawn 20 units to the right; shift them clear of the screen. */
const sh = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [x - 20, y]);

function shade(pts: Pt[], tone: Shade["tone"], angle = 58): Shade {
  if (tone === "dark") return { pts, tone, d: hatch(r, pts, angle, 2.8) + hatch(r, pts, angle - 70, 6.5) };
  if (tone === "mid") return { pts, tone, d: hatch(r, pts, angle, 3.6) };
  return { pts, tone, d: hatch(r, pts, angle, 6) };
}
/** A smooth pencil curve through points (Catmull-Rom), with a small tremor. */
function smooth(rr: Rng, pts: Pt[], closed = false, jit = 0.8): string {
  const p = pts.map(([x, y]) => [x + (rr() - 0.5) * jit, y + (rr() - 0.5) * jit] as Pt);
  const n = p.length;
  const at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
const twice = (pts: Pt[], closed = false) => smooth(r, pts, closed, 0.8) + smooth(r, pts, closed, 1.6);
/** Hair as strokes that follow its flow, clipped to the hair's shape. */
function strands(rr: Rng, from: Pt[], to: Pt[], n: number, bend: number): string {
  let d = "";
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a: Pt = [from[0][0] + (from[1][0] - from[0][0]) * t + (rr() - 0.5) * 3, from[0][1] + (from[1][1] - from[0][1]) * t + (rr() - 0.5) * 3];
    const b: Pt = [to[0][0] + (to[1][0] - to[0][0]) * t + (rr() - 0.5) * 4, to[0][1] + (to[1][1] - to[0][1]) * t + (rr() - 0.5) * 3];
    const c: Pt = [(a[0] + b[0]) / 2 + (rr() - 0.5) * 4, Math.min(a[1], b[1]) - bend - rr() * 4];
    d += `M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}`;
  }
  return d;
}

/* ---------------------------------------------------------------- the room */
export const room: Part = (() => {
  const p = empty();
  p.line += stroke(r, [0, 24], [W, 23], { wobble: 1.6, overshoot: 0 }) + stroke(r, [0, 30], [W, 29], { wobble: 1.2, overshoot: 0 });
  p.heavy += stroke(r, [0, 404], [W, 403], { wobble: 1.6, overshoot: 0 });
  p.line += stroke(r, [0, 412], [W, 411], { wobble: 1.2, overshoot: 0 });
  for (const [a, b] of [[[0, 470], [560, 468]], [[0, 540], [600, 538]], [[0, 590], [400, 589]]] as [Pt, Pt][]) p.line += stroke(r, a, b, fine);
  p.shade.push(shade([[620, 488], [1192, 488], [1198, 596], [620, 596]], "light", 20));
  return p;
})();

/* ---------------------------------------------------------------- the Project Wall's panel */
export const panel: Part = (() => {
  const p = empty();
  const { x, y, w, h } = PANEL;
  const o: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  p.paper.push(o);
  p.heavy += poly(r, o, L);
  p.line += poly(r, [[x + 7, y + 7], [x + w - 7, y + 7], [x + w - 7, y + h - 7], [x + 7, y + h - 7]], fine);
  p.shade.push(shade([[x, y], [x + w, y], [x + w - 7, y + 7], [x + 7, y + 7]], "mid", 10), shade([[x, y], [x + 7, y + 7], [x + 7, y + h - 7], [x, y + h]], "light", 80));
  p.line += stroke(r, [x + 110, y], [x + 200, 30], tiny) + stroke(r, [x + w - 110, y], [x + w - 200, 30], tiny);
  p.heavy += ellipse(r, [x + 200, 30], 2.2, 2.2) + ellipse(r, [x + w - 200, 30], 2.2, 2.2);
  return p;
})();
/** The panel's shadow on the wall (drawn before the panel). */
export const panelShadow: Shade = shade([[PANEL.x + PANEL.w, PANEL.y + 8], [PANEL.x + PANEL.w + 9, PANEL.y + 15], [PANEL.x + PANEL.w + 9, PANEL.y + PANEL.h + 9], [PANEL.x + 12, PANEL.y + PANEL.h + 9], [PANEL.x + 4, PANEL.y + PANEL.h]], "light", 45);

/* ---------------------------------------------------------------- a low cabinet under the wall, with books and a plant */
export const cabinet: Part = (() => {
  const p = empty();
  const top: Pt[] = [[70, 432], [490, 432], [496, 444], [64, 444]];
  const front: Pt[] = [[64, 444], [496, 444], [496, 560], [64, 560]];
  p.paper.push(top, front);
  p.heavy += poly(r, top, fine) + poly(r, front, L);
  for (const x of [208, 352]) p.line += stroke(r, [x, 444], [x, 560], fine);
  for (const x of [196, 220, 340, 364]) p.line += stroke(r, [x, 498], [x, 508], { wobble: 0.3, overshoot: 0 });
  p.shade.push(shade([[64, 444], [496, 444], [496, 452], [64, 452]], "mid", 5), shade([[64, 548], [496, 548], [496, 560], [64, 560]], "light", 30));
  for (const x of [80, 476]) p.line += stroke(r, [x, 560], [x + (x < 200 ? -4 : 4), 576], fine);
  p.shade.push(shade([[70, 560], [490, 560], [500, 578], [60, 578]], "light", 15));
  // books, standing and lying
  const books: Pt[][] = [[[96, 384], [108, 384], [108, 432], [96, 432]], [[108, 392], [118, 392], [118, 432], [108, 432]], [[118, 388], [132, 388], [132, 432], [118, 432]], [[134, 396], [146, 394], [156, 432], [144, 432]], [[170, 420], [250, 420], [250, 432], [170, 432]], [[176, 410], [242, 410], [242, 420], [176, 420]]];
  for (const b of books) { p.paper.push(b); p.line += poly(r, b, tiny); }
  p.shade.push(shade(books[0], "mid", 80), shade(books[2], "light", 80), shade(books[4], "light", 0));
  // a plant in a pot
  const pot: Pt[] = [[400, 404], [440, 404], [434, 432], [406, 432]];
  p.paper.push(pot);
  p.heavy += poly(r, pot, fine);
  p.shade.push(shade(pot, "light", 70));
  for (const [a, b] of [[[420, 404], [396, 352]], [[420, 404], [420, 340]], [[420, 404], [446, 356]], [[420, 404], [404, 372]], [[420, 404], [440, 378]]] as [Pt, Pt][]) {
    p.line += smooth(r, [a, [(a[0] + b[0]) / 2 + (b[0] - a[0]) * 0.2, (a[1] + b[1]) / 2], b]);
    p.line += ellipse(r, b, 6, 3.4);
  }
  return p;
})();

/* ---------------------------------------------------------------- pencil cup */
export const cup: Part = (() => {
  const p = empty();
  const body: Pt[] = [[1148, 376], [1176, 376], [1174, 410], [1150, 410]];
  p.paper.push(body);
  p.line += poly(r, body, fine) + ellipse(r, [1162, 376], 14, 3.5);
  p.shade.push(shade(body, "light", 80));
  for (const [a, b] of [[[1154, 376], [1146, 340]], [[1162, 376], [1165, 334]], [[1170, 376], [1182, 346]]] as [Pt, Pt][]) {
    p.line += stroke(r, a, b, tiny) + stroke(r, [a[0] + 3, a[1]], [b[0] + 3, b[1]], tiny);
    p.heavy += stroke(r, b, [b[0] + 1.5, b[1] - 6], tiny);
  }
  return p;
})();

/* ---------------------------------------------------------------- monitor (turned a little towards him) */
export const monitor: Part = (() => {
  const p = empty();
  const bezel: Pt[] = [[760, 138], [1140, 138], [1140, 382], [760, 382]];
  p.paper.push(bezel, [[753, 143], [760, 138], [760, 382], [753, 378]], [[940, 382], [960, 382], [964, 406], [936, 406]]);
  p.heavy += poly(r, bezel, L);
  p.line += poly(r, [[SCREEN.x, SCREEN.y], [SCREEN.x + SCREEN.w, SCREEN.y], [SCREEN.x + SCREEN.w, SCREEN.y + SCREEN.h], [SCREEN.x, SCREEN.y + SCREEN.h]], fine);
  p.line += stroke(r, [760, 138], [753, 143], tiny) + stroke(r, [753, 143], [753, 378], fine) + stroke(r, [753, 378], [760, 382], tiny);
  p.shade.push(shade([[753, 143], [760, 138], [760, 382], [753, 378]], "mid", 80));
  p.shade.push(shade([[760, 360], [1140, 360], [1140, 382], [760, 382]], "light", 10));
  p.line += ellipse(r, [950, 371], 2.4, 2.4);
  p.line += stroke(r, [940, 382], [936, 404], fine) + stroke(r, [960, 382], [964, 404], fine);
  p.shade.push(shade([[940, 382], [960, 382], [964, 404], [936, 404]], "mid", 70));
  p.heavy += ellipse(r, [950, 410], 56, 7);
  return p;
})();
export const glass = {
  dark: shade([[SCREEN.x, SCREEN.y], [SCREEN.x + SCREEN.w, SCREEN.y], [SCREEN.x + SCREEN.w, SCREEN.y + SCREEN.h], [SCREEN.x, SCREEN.y + SCREEN.h]], "dark", 35),
  glint: stroke(r, [800, 345], [900, 162], fine) + stroke(r, [824, 352], [924, 170], tiny),
};

/* ---------------------------------------------------------------- the desk */
export const desk: Part = (() => {
  const p = empty();
  const top: Pt[] = [[640, 410], [1182, 410], [1194, 470], [620, 470]];
  const apron: Pt[] = [[620, 470], [1194, 470], [1194, 488], [620, 488]];
  const pedestal: Pt[] = [[1010, 488], [1188, 488], [1188, 592], [1010, 592]];
  const leg: Pt[] = [[628, 488], [642, 488], [642, 592], [628, 592]];
  p.paper.push(top, apron, pedestal, leg);
  p.heavy += poly(r, top, L) + stroke(r, [620, 488], [1194, 488], L) + stroke(r, [620, 470], [620, 488], fine) + stroke(r, [1194, 470], [1194, 488], fine);
  for (const y of [422, 436, 452]) p.line += stroke(r, [660 + r() * 30, y], [820 + r() * 300, y + 0.5], { wobble: 1.4, overshoot: 0 });
  p.shade.push(shade(apron, "mid", 15));
  p.line += poly(r, leg, fine);
  p.shade.push(shade(leg, "mid", 75));
  p.heavy += poly(r, pedestal, L);
  for (const y of [522, 556]) p.line += stroke(r, [1010, y], [1188, y], fine);
  p.shade.push(shade([[1010, 488], [1188, 488], [1188, 498], [1010, 498]], "mid", 10));
  return p;
})();

/* ---------------------------------------------------------------- on the desk */
export const things: Part = (() => {
  const p = empty();
  const b1: Pt[] = [[1014, 412], [1108, 412], [1114, 426], [1010, 426]];
  const b2: Pt[] = [[1020, 404], [1100, 404], [1106, 415], [1016, 415]];
  p.paper.push(b1, b2);
  p.line += poly(r, b1, fine) + poly(r, b2, fine);
  p.shade.push(shade([[1010, 422], [1114, 422], [1114, 426], [1010, 426]], "mid", 0));
  for (let x = 1024; x < 1096; x += 7) p.line += ellipse(r, [x, 404], 1.6, 1.4);
  p.heavy += stroke(r, [1030, 410], [1090, 407], tiny) + stroke(r, [1030, 412], [1090, 409], tiny);
  const kb: Pt[] = [[820, 426], [990, 426], [996, 448], [814, 448]];
  p.paper.push(kb);
  p.heavy += poly(r, kb, fine);
  for (let row = 0; row < 3; row++) {
    const y = 431 + row * 5.5;
    for (let x = 824 + row; x < 986; x += 8) p.line += stroke(r, [x, y], [x + 5, y], { wobble: 0.2, overshoot: 0 });
  }
  p.shade.push(shade([[814, 448], [996, 448], [996, 451], [814, 451]], "mid", 0));
  p.heavy += ellipse(r, [1004, 440], 9, 5.5);
  p.line += `M1004 434.5Q1006 424 1016 420`;
  return p;
})();

/* ---------------------------------------------------------------- chair (seen from behind) */
export const chair = {
  seat: (() => {
    const p = empty();
    const seat = sh([[600, 498], [790, 496], [794, 516], [604, 520]]);
    p.paper.push(seat);
    p.heavy += twice(seat, true);
    p.shade.push(shade(seat, "mid", 5));
    const col = sh([[690, 520], [700, 520], [700, 560], [690, 560]]);
    p.heavy += stroke(r, col[0], col[3], fine) + stroke(r, col[1], col[2], fine);
    p.shade.push(shade(col, "dark", 80));
    const hub = sh([[695, 562]])[0];
    for (const end of sh([[612, 578], [652, 594], [742, 594], [786, 578], [700, 572]])) {
      p.heavy += stroke(r, hub, end, fine);
      p.line += ellipse(r, [end[0], end[1] + 4], 5, 3.5);
    }
    return p;
  })(),
  back: (() => {
    const p = empty();
    const pad = sh([[618, 376], [690, 366], [764, 372], [772, 388], [770, 484], [756, 498], [628, 500], [614, 488], [612, 390]]);
    p.paper.push(pad);
    p.heavy += twice(pad, true);
    p.shade.push(shade(pad, "mid", 80));
    p.line += smooth(r, sh([[628, 412], [692, 404], [756, 410]])) + smooth(r, sh([[630, 470], [692, 466], [754, 470]]));
    return p;
  })(),
};

/* ---------------------------------------------------------------- Arpit, from behind */
/** His back in a dark jacket, his left arm by the chair, his neck and collar. */
export const torso: Part = (() => {
  const p = empty();
  const coat = sh([[612, 320], [640, 304], [668, 298], [712, 298], [744, 302], [764, 314], [768, 342], [764, 384], [616, 388], [608, 350]]);
  p.paper.push(coat);
  p.heavy += twice(coat, true);
  p.shade.push(shade(coat, "dark", 62));
  p.line += smooth(r, sh([[692, 304], [694, 340], [696, 384]])) + smooth(r, sh([[636, 330], [690, 322], [748, 330]]));
  const arm = sh([[614, 320], [600, 344], [596, 404], [606, 424], [626, 422], [632, 380], [628, 340]]);
  p.paper.push(arm);
  p.heavy += twice(arm, true);
  p.shade.push(shade(arm, "dark", 40));
  const neck = sh([[672, 282], [712, 284], [714, 302], [670, 302]]);
  p.paper.push(neck);
  p.line += stroke(r, neck[0], neck[3], fine) + stroke(r, neck[1], neck[2], fine);
  p.shade.push(shade(neck, "light", 70));
  p.heavy += smooth(r, sh([[666, 298], [690, 308], [716, 298]]));
  return p;
})();

/** His right arm, reaching forward to the keyboard. */
export const arm: Part = (() => {
  const p = empty();
  const upper = sh([[750, 306], [770, 314], [782, 356], [794, 392], [784, 404], [766, 398], [758, 352]]);
  const fore = sh([[776, 390], [796, 388], [876, 426], [872, 446], [784, 408]]);
  p.paper.push(fore, upper);
  p.heavy += twice(upper, true);
  p.line += twice(sh([[796, 388], [876, 426]])) + twice(sh([[784, 408], [872, 446]]));
  p.shade.push(shade(upper, "dark", 55), shade(fore, "dark", 20));
  p.line += stroke(r, sh([[868, 424]])[0], sh([[866, 446]])[0], tiny);
  return p;
})();

/** Hands on the keyboard (typing moves these). */
const rightShape = sh([[870, 428], [886, 424], [898, 430], [900, 440], [890, 446], [874, 446]]);
const leftShape = sh([[846, 428], [858, 425], [868, 430], [868, 438], [858, 442], [847, 440]]);
export const hands = {
  right: smooth(r, rightShape, true) + stroke(r, sh([[884, 438]])[0], sh([[896, 439]])[0], tiny),
  rightShape,
  left: smooth(r, leftShape, true) + stroke(r, sh([[854, 434]])[0], sh([[865, 435]])[0], tiny),
  leftShape,
};

/**
 * His head from behind, turned towards the screen: short dark hair from the crown, the right
 * ear, the edge of his cheek and jaw, and the arm of his glasses running forward past it.
 */
export const head: Part = (() => {
  const p = empty();
  const skull = sh([[652, 200], [676, 190], [704, 194], [726, 210], [737, 232], [739, 252], [735, 274], [724, 290], [704, 298], [682, 296], [662, 286], [650, 264], [646, 232]]);
  p.paper.push(skull);
  p.heavy += smooth(r, sh([[734, 228], [726, 208], [704, 193], [676, 189], [652, 200], [645, 232], [650, 264], [662, 286], [680, 296]]));
  p.line += smooth(r, sh([[737, 236], [739, 254], [735, 274], [724, 290], [706, 298]]));
  const hair = sh([[646, 236], [650, 212], [668, 194], [696, 187], [722, 197], [736, 216], [740, 236], [730, 238], [720, 244], [712, 258], [708, 272], [700, 286], [682, 292], [662, 284], [650, 264]]);
  const flow = strands(r, sh([[650, 262], [690, 192]]), sh([[700, 284], [738, 230]]), 28, 5) + strands(r, sh([[648, 236], [700, 190]]), sh([[684, 290], [728, 206]]), 20, 3);
  p.shade.push({ pts: hair, tone: "dark", d: hatch(r, hair, 70, 2.4) + hatch(r, hair, 15, 3.4) }, { pts: hair, tone: "dark", d: flow + strands(r, sh([[656, 270], [672, 196]]), sh([[694, 288], [734, 214]]), 24, 4) });
  p.line += smooth(r, sh([[662, 284], [672, 290], [684, 292]])) + smooth(r, sh([[730, 238], [720, 244], [712, 258], [708, 272]]));
  p.line += smooth(r, sh([[716, 252], [722, 248], [727, 256], [726, 270], [719, 278], [713, 274]])) + smooth(r, sh([[720, 258], [721, 268]]));
  p.heavy += stroke(r, sh([[722, 250]])[0], sh([[740, 246]])[0], { wobble: 0.2, overshoot: 0 }) + stroke(r, sh([[722, 252.4]])[0], sh([[740, 248.4]])[0], { wobble: 0.2, overshoot: 0 });
  p.heavy += poly(r, sh([[739, 240], [744, 239], [745, 254], [740, 255]]), tiny);
  p.shade.push(shade(sh([[706, 290], [726, 286], [716, 300], [700, 300]]), "mid", 30));
  return p;
})();

/** The pin for the CURRENTLY COOKING note (its words are HTML). */
export const notePin = ellipse(r, [NOTE.x + NOTE.w / 2, NOTE.y + 4], 2.6, 2.6);
