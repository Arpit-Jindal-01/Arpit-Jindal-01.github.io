/**
 * THE ROOM THAT REMEMBERS — artwork.
 * One room, drawn once in the shared pencil kit, in two compositions:
 *  - "wide": 1200×720, seen straight on, window on the left wall, door on the right wall.
 *  - "tall": 720×980 for phones, re-laid (window and door on the back wall, wall stacked above the desk).
 * Furniture and objects are drawn in their own local coordinates and placed per composition,
 * so both compositions share the same strokes. Each thing lists the chapters it is in
 * (0 = the empty room at the start of the opening). Everything is seeded: no hydration drift.
 */
import { ellipse, hatch, poly, seeded, stroke, type Pt, type Rng } from "@/components/corridor/sketch";
import { rect, scribble } from "../draw";

export type Layout = "wide" | "tall";
export const VIEW: Record<Layout, { w: number; h: number }> = { wide: { w: 1200, h: 720 }, tall: { w: 720, h: 980 } };

const L = { wobble: 1.1, overshoot: 4 };
const fine = { wobble: 0.6, overshoot: 1 };
const tiny = { wobble: 0.4, overshoot: 0 };

export type Shade = { pts: Pt[]; d: string };
export type Label = { x: number; y: number; text: string; size?: number; rot?: number; anchor?: "start" | "middle" | "end"; tone?: "ink" | "soft" | "caps" };
/** A drawn thing: pencil line, optional hatching (clipped), paper fill that hides what's behind,
 *  colour wash, a dashed "not drawn yet" line, light it gives off, and handwriting. */
export type Drawn = {
  line: string;
  shade?: Shade[];
  fill?: Pt[][];
  wash?: { d: string; pigment: "wood" | "sun" | "terracotta"; o?: number }[];
  ghost?: string;
  glow?: Pt[];
  labels?: Label[];
  /** Arpit's pencil portrait (made from his own photo). */
  image?: { href: string; x: number; y: number; w: number; h: number };
};

const sh = (r: Rng, pts: Pt[], angle: number, gap: number): Shade => ({ pts, d: hatch(r, pts, angle, gap) });
const D = (pts: Pt[]) => `M${pts.map((p) => p.join(" ")).join("L")}Z`;
const rot = (pts: Pt[], c: Pt, deg: number): Pt[] => {
  const a = (deg * Math.PI) / 180;
  return pts.map(([x, y]) => [c[0] + (x - c[0]) * Math.cos(a) - (y - c[1]) * Math.sin(a), c[1] + (x - c[0]) * Math.sin(a) + (y - c[1]) * Math.cos(a)]);
};
const box = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const path = (r: Rng, p: Pt[], o = fine) => p.slice(1).map((q, i) => stroke(r, p[i], q, o)).join("");

/* ------------------------------------------------------------------ the room itself */
export type Mood = { beam: Pt[]; beamO: number; tint: number; walls: number };
export type Shell = {
  wall: Drawn;
  window: Drawn;
  /** Light per chapter, index 0 = the empty room, 1..5 = chapters. Beams all have 6 points so they morph. */
  mood: Mood[];
  sentence: { x: number; y: number; size: number; lines: string[]; pin: { x: number; y: number; scale: number }; card: Pt[] };
  chapterLine: { x: number; y: number; size: number; anchor: "start" | "middle" };
  final: { x: number; y: number; size: number; lines: string[] };
  dust: [number, number, number, number];
};

function wideShell(): Shell {
  const r = seeded(7101);
  // one-point perspective, vanishing point (600, 330); back wall 170..1030 × 40..560
  let line =
    poly(r, [[170, 40], [1030, 40], [1030, 560], [170, 560]], { wobble: 1.6, overshoot: 6 }) +
    stroke(r, [170, 40], [111, 0], L) +
    stroke(r, [1030, 40], [1089, 0], L) +
    stroke(r, [170, 560], [0, 651], L) +
    stroke(r, [1030, 560], [1200, 651], L) +
    stroke(r, [170, 546], [1030, 546], fine) +
    stroke(r, [170, 546], [0, 630], fine) +
    stroke(r, [1030, 546], [1200, 630], fine);
  for (const x of [-260, 60, 380, 820, 1140, 1460]) line += stroke(r, [600 + (x - 600) * ((560 - 330) / (720 - 330)), 560], [x, 720], { wobble: 1.4, overshoot: 0 });
  const win: Pt[] = [[40, 57], [130, 100], [130, 385], [40, 395]];
  const window: Drawn = {
    line: poly(r, win, L) + poly(r, [[50, 70], [120, 105], [120, 376], [50, 385]], fine) + stroke(r, [85, 80], [85, 390], fine) + stroke(r, [50, 228], [120, 242], fine) + poly(r, [[30, 398], [136, 386], [146, 396], [30, 410]], fine),
    shade: [sh(r, [[40, 57], [130, 100], [130, 112], [40, 68]], 20, 5)],
    wash: [{ d: D(win), pigment: "sun", o: 0.5 }],
  };
  const b1: Pt[] = [[130, 100], [130, 385], [760, 720], [430, 720], [300, 560], [250, 330]];
  return {
    wall: { line, shade: [sh(r, [[0, 630], [170, 546], [170, 560], [0, 651]], 60, 6), sh(r, [[1200, 630], [1030, 546], [1030, 560], [1200, 651]], -60, 6)] },
    window,
    mood: [
      { beam: b1, beamO: 0.6, tint: 0, walls: 1 },
      { beam: b1, beamO: 0.62, tint: 0, walls: 1 },
      { beam: [[130, 100], [130, 385], [560, 720], [330, 720], [240, 560], [210, 330]], beamO: 0.4, tint: 0.035, walls: 1 },
      { beam: [[130, 150], [130, 385], [420, 720], [300, 720], [200, 560], [170, 380]], beamO: 0.22, tint: 0.085, walls: 1 },
      { beam: [[130, 100], [130, 385], [700, 720], [380, 720], [280, 560], [240, 330]], beamO: 0.55, tint: 0.02, walls: 1 },
      { beam: [[130, 100], [130, 385], [700, 720], [380, 720], [280, 560], [240, 330]], beamO: 0, tint: 0, walls: 0.42 },
    ],
    sentence: {
      x: 600,
      y: 190,
      size: 40,
      lines: ["A person is not built in a day.", "They’re built by everything that happens along the way."],
      pin: { x: 355, y: 92, scale: 0.4 },
      card: [[186, 62], [524, 58], [526, 126], [188, 130]],
    },
    chapterLine: { x: 548, y: 90, size: 27, anchor: "start" },
    final: { x: 560, y: 268, size: 36, lines: ["THIS STORY IS STILL BEING WRITTEN."] },
    dust: [150, 260, 420, 300],
  };
}

function tallShell(): Shell {
  const r = seeded(7202);
  let line =
    poly(r, [[40, 60], [680, 60], [680, 820], [40, 820]], { wobble: 1.6, overshoot: 6 }) +
    stroke(r, [40, 60], [0, 25], L) +
    stroke(r, [680, 60], [720, 25], L) +
    stroke(r, [40, 820], [0, 862], L) +
    stroke(r, [680, 820], [720, 862], L) +
    stroke(r, [40, 806], [680, 806], fine);
  for (const x of [-200, 120, 360, 600, 920]) line += stroke(r, [360 + (x - 360) * 0.6, 820], [x, 980], { wobble: 1.4, overshoot: 0 });
  const win = box(90, 110, 160, 230);
  const window: Drawn = {
    line: poly(r, win, L) + poly(r, box(100, 120, 140, 210), fine) + stroke(r, [170, 120], [170, 330], fine) + stroke(r, [100, 225], [240, 225], fine) + poly(r, [[80, 340], [260, 340], [266, 352], [74, 352]], fine),
    wash: [{ d: D(win), pigment: "sun", o: 0.5 }],
  };
  const b1: Pt[] = [[90, 340], [250, 340], [470, 980], [150, 980], [100, 700], [90, 520]];
  return {
    wall: { line },
    window,
    mood: [
      { beam: b1, beamO: 0.6, tint: 0, walls: 1 },
      { beam: b1, beamO: 0.62, tint: 0, walls: 1 },
      { beam: [[90, 340], [250, 340], [400, 980], [160, 980], [110, 720], [92, 520]], beamO: 0.4, tint: 0.035, walls: 1 },
      { beam: [[110, 340], [230, 340], [330, 980], [180, 980], [120, 720], [110, 520]], beamO: 0.22, tint: 0.085, walls: 1 },
      { beam: [[90, 340], [250, 340], [450, 980], [150, 980], [100, 700], [90, 520]], beamO: 0.55, tint: 0.02, walls: 1 },
      { beam: [[90, 340], [250, 340], [450, 980], [150, 980], [100, 700], [90, 520]], beamO: 0, tint: 0, walls: 0.42 },
    ],
    sentence: {
      x: 360,
      y: 410,
      size: 36,
      lines: ["A person is not built in a day.", "They’re built by everything", "that happens along the way."],
      pin: { x: 475, y: 160, scale: 0.5 },
      card: [[300, 118], [652, 114], [654, 206], [302, 210]],
    },
    chapterLine: { x: 470, y: 250, size: 27, anchor: "middle" },
    final: { x: 250, y: 590, size: 33, lines: ["THIS STORY IS STILL", "BEING WRITTEN."] },
    dust: [110, 380, 260, 320],
  };
}

export const SHELL: Record<Layout, Shell> = { wide: wideShell(), tall: tallShell() };

/* ------------------------------------------------------------------ furniture */
function desk(): Drawn {
  const r = seeded(811);
  const top: Pt[] = [[16, 0], [496, 0], [512, 16], [0, 16]];
  const legL = box(18, 32, 22, 168);
  const legR = box(472, 32, 22, 168);
  const body: Pt[] = [[16, 0], [496, 0], [512, 16], [512, 32], [0, 32], [0, 16]];
  return {
    line: poly(r, top, L) + stroke(r, [0, 16], [0, 32], L) + stroke(r, [512, 16], [512, 32], L) + stroke(r, [0, 32], [512, 32], L) + poly(r, legL, L) + poly(r, legR, L) + rect(r, 330, 32, 130, 46) + stroke(r, [372, 56], [418, 56], fine),
    shade: [sh(r, [[0, 16], [512, 16], [512, 32], [0, 32]], 70, 5), sh(r, legL, 60, 6), sh(r, legR, 60, 6)],
    fill: [body, legL, legR, box(330, 32, 130, 46)],
    wash: [{ d: D(body), pigment: "wood", o: 0.55 }],
  };
}

function chair(): Drawn {
  const r = seeded(822);
  const rail: Pt[] = [[10, 0], [98, 6], [96, 40], [12, 36]];
  const seat: Pt[] = [[0, 128], [104, 132], [120, 152], [14, 150]];
  return {
    line:
      poly(r, rail, L) + stroke(r, [12, 36], [14, 128], L) + stroke(r, [96, 40], [96, 130], L) + stroke(r, [36, 40], [37, 128], fine) + stroke(r, [56, 41], [57, 129], fine) + stroke(r, [76, 41], [76, 130], fine) +
      poly(r, seat, L) + stroke(r, [14, 150], [16, 240], L) + stroke(r, [120, 152], [118, 236], L) + stroke(r, [104, 132], [104, 212], fine) + stroke(r, [0, 128], [2, 208], fine),
    shade: [sh(r, rail, 40, 5), sh(r, [[0, 128], [14, 150], [16, 162], [0, 140]], 60, 4)],
    fill: [[[10, 0], [98, 6], [96, 130], [12, 128]], seat],
    wash: [{ d: D(rail) + D(seat), pigment: "wood", o: 0.5 }],
  };
}

function shelf(): Drawn {
  const r = seeded(833);
  return {
    line: rect(r, 0, 0, 110, 180) + stroke(r, [6, 6], [6, 176], fine) + stroke(r, [104, 6], [104, 176], fine) + stroke(r, [6, 60], [104, 60], L) + stroke(r, [6, 120], [104, 120], L) + stroke(r, [0, 170], [110, 170], fine),
    shade: [sh(r, box(6, 6, 98, 12), 30, 4), sh(r, box(6, 66, 98, 10), 30, 4), sh(r, box(6, 126, 98, 10), 30, 4)],
    fill: [box(0, 0, 110, 180)],
    wash: [{ d: D(box(0, 0, 110, 180)), pigment: "wood", o: 0.4 }],
  };
}

function doorClosed(layout: Layout): Drawn {
  const r = seeded(layout === "wide" ? 7301 : 7302);
  if (layout === "wide") {
    const q: Pt[] = [[1080, 129], [1160, 96], [1160, 630], [1080, 587]];
    return { line: poly(r, q, L) + poly(r, [[1072, 124], [1168, 86], [1168, 640], [1072, 593]], fine) + ellipse(r, [1094, 360], 4, 6), shade: [sh(r, q, 75, 9)], fill: [q], wash: [{ d: D(q), pigment: "wood", o: 0.5 }] };
  }
  const q = box(535, 470, 115, 350);
  return { line: poly(r, q, L) + poly(r, box(526, 460, 133, 360), fine) + ellipse(r, [552, 650], 5, 5), shade: [sh(r, q, 75, 9)], fill: [q], wash: [{ d: D(q), pigment: "wood", o: 0.5 }] };
}

/** Chapter 05: the door has swung open and light pours through it. */
function doorOpen(layout: Layout): Drawn {
  const r = seeded(layout === "wide" ? 7311 : 7312);
  if (layout === "wide") {
    const leaf: Pt[] = [[1160, 96], [1200, 64], [1200, 706], [1160, 630]];
    return {
      line: poly(r, [[1072, 124], [1168, 86], [1168, 640], [1072, 593]], fine) + stroke(r, [1080, 129], [1080, 587], L) + poly(r, leaf, L),
      shade: [sh(r, leaf, 80, 8)],
      fill: [leaf],
      glow: [[1080, 129], [1160, 96], [1160, 630], [980, 720], [560, 720], [1080, 587]],
      ghost: stroke(r, [1100, 300], [1140, 286], tiny) + stroke(r, [1092, 420], [1150, 400], tiny) + ellipse(r, [1122, 220], 16, 10),
    };
  }
  const leaf: Pt[] = [[650, 470], [700, 440], [700, 860], [650, 820]];
  return {
    line: poly(r, box(526, 460, 133, 360), fine) + stroke(r, [535, 470], [535, 820], L) + poly(r, leaf, L),
    shade: [sh(r, leaf, 80, 8)],
    fill: [leaf],
    glow: [[535, 470], [650, 470], [650, 820], [560, 980], [240, 980], [535, 820]],
    ghost: ellipse(r, [590, 560], 22, 14) + stroke(r, [552, 660], [630, 650], tiny),
  };
}

/** Chapter 05: lines carry on past the walls, the drawing isn't finished. */
function edges(layout: Layout): Drawn {
  const r = seeded(layout === "wide" ? 7321 : 7322);
  if (layout === "wide") {
    return {
      line: "",
      ghost:
        stroke(r, [1030, 40], [1200, 40], tiny) + stroke(r, [170, 40], [0, 40], tiny) + stroke(r, [600, 40], [600, 0], tiny) +
        ellipse(r, [920, 20], 40, 12) + ellipse(r, [300, 18], 26, 8) + stroke(r, [1030, 300], [1072, 300], tiny) + stroke(r, [0, 690], [1200, 690], tiny),
    };
  }
  return { line: "", ghost: stroke(r, [680, 60], [720, 60], tiny) + stroke(r, [40, 60], [0, 60], tiny) + stroke(r, [360, 60], [360, 0], tiny) + ellipse(r, [560, 30], 34, 10) + ellipse(r, [150, 28], 22, 8) + stroke(r, [0, 940], [720, 940], tiny) };
}

/* ------------------------------------------------------------------ chapter 01: the beginning */
function paper(seed: number, w: number, h: number, deg: number, lines = 3): Drawn {
  const r = seeded(seed);
  const c: Pt = [w / 2, h / 2];
  const pts = rot(box(0, 0, w, h), c, deg);
  let line = poly(r, pts, fine);
  for (let i = 0; i < lines; i++) {
    const y = 8 + i * ((h - 12) / Math.max(lines, 1));
    const [a, b] = rot([[6, y], [w - 8 - r() * 10, y]], c, deg);
    line += stroke(r, a, b, { wobble: 0.5, overshoot: 0 });
  }
  return { line, fill: [pts] };
}

function books(): Drawn {
  const r = seeded(844);
  const b1 = box(0, 34, 130, 18);
  const b2 = box(10, 18, 112, 16);
  const b3 = box(4, 2, 120, 16);
  return {
    line: poly(r, b1, fine) + poly(r, b2, fine) + poly(r, b3, fine) + stroke(r, [16, 34], [16, 52], fine) + stroke(r, [24, 18], [24, 34], fine) + stroke(r, [18, 2], [18, 18], fine) + scribble(r, 34, 43, 80) + scribble(r, 40, 26, 66) + scribble(r, 34, 10, 76),
    shade: [sh(r, b2, 45, 4)],
    fill: [b1, b2, b3],
    wash: [{ d: D(b2), pigment: "terracotta", o: 0.5 }, { d: D(b1) + D(b3), pigment: "wood", o: 0.35 }],
  };
}

function notebook(): Drawn {
  const r = seeded(855);
  const left: Pt[] = [[0, 12], [70, 4], [74, 24], [4, 30]];
  const right: Pt[] = [[70, 4], [140, 10], [144, 28], [74, 24]];
  let line = poly(r, left, fine) + poly(r, right, fine);
  for (let i = 0; i < 2; i++) {
    line += stroke(r, [10, 15 + i * 6], [64, 10 + i * 6], tiny);
    line += stroke(r, [80, 11 + i * 6], [134, 15 + i * 6], tiny);
  }
  line += poly(r, [[120, 34], [190, 22], [191, 28], [121, 40]], fine) + stroke(r, [190, 22], [202, 24], fine) + stroke(r, [202, 24], [191, 28], fine);
  return { line, fill: [left, right], wash: [{ d: D(left) + D(right), pigment: "terracotta", o: 0.35 }] };
}

/** Two early sketches pinned to the wall: a light bulb and a little cube, the kind drawn in margins. */
function sketches(): Drawn {
  const r = seeded(866);
  const a = rot(box(0, 0, 96, 120), [48, 60], -4);
  const b = rot(box(116, 14, 92, 100), [162, 64], 5);
  let line = poly(r, a, fine) + poly(r, b, fine) + ellipse(r, [48, 6], 3, 3) + ellipse(r, [160, 20], 3, 3);
  line += ellipse(r, [48, 54], 20, 22) + stroke(r, [38, 74], [40, 90], fine) + stroke(r, [58, 74], [56, 90], fine) + stroke(r, [40, 84], [56, 84], fine) + stroke(r, [40, 90], [56, 90], fine);
  line += stroke(r, [42, 60], [48, 46], fine) + stroke(r, [48, 46], [54, 60], fine);
  for (const [x1, y1, x2, y2] of [[48, 24, 48, 18], [74, 40, 80, 36], [22, 40, 16, 36], [76, 62, 82, 64], [20, 62, 14, 64]]) line += stroke(r, [x1, y1], [x2, y2], fine);
  const f: Pt[] = [[140, 50], [176, 50], [176, 86], [140, 86]];
  line += poly(r, f, fine) + poly(r, [[140, 50], [152, 38], [188, 38], [176, 50]], fine) + poly(r, [[176, 50], [188, 38], [188, 74], [176, 86]], fine);
  return { line, shade: [sh(r, [[176, 50], [188, 38], [188, 74], [176, 86]], 60, 3)], fill: [a, b], wash: [{ d: D(a) + D(b), pigment: "sun", o: 0.55 }] };
}

/** Arpit's portrait, pinned beside the "hi, I'm Arpit" note: a pencil sketch made from his own photo. */
function portrait(): Drawn {
  const r = seeded(888);
  const p = rot(box(0, 6, 132, 150), [66, 80], -2.5);
  return {
    line: poly(r, p, fine) + poly(r, rot(box(44, 0, 46, 15), [66, 7], 4), fine),
    fill: [p],
    wash: [{ d: D(p), pigment: "sun", o: 0.4 }],
    image: { href: "/about/portrait-sketch.jpg", x: 8, y: 12, w: 116, h: 116 },
    labels: [{ x: 66, y: 146, text: "me, in pencil", size: 16, rot: -2.5, tone: "soft" }],
  };
}

/** A taped note. */
function sticky(seed: number, labels: Label[], deg = 3): Drawn {
  const r = seeded(seed);
  const p = rot(box(0, 8, 104, 92), [52, 54], deg);
  return { line: poly(r, p, fine) + poly(r, rot(box(30, 0, 44, 16), [52, 8], -6), fine), fill: [p], wash: [{ d: D(p), pigment: "terracotta", o: 0.35 }], labels };
}

/* ------------------------------------------------------------------ chapter 02: the campus */
/** A framed sketch of a campus building: an impression, captioned, not a likeness. */
function campus(): Drawn {
  const r = seeded(1201);
  let line = rect(r, 0, 0, 210, 160) + rect(r, 10, 10, 190, 140, fine);
  line += stroke(r, [20, 112], [190, 112], fine) + rect(r, 40, 58, 130, 54, fine) + rect(r, 90, 34, 30, 78, fine);
  line += stroke(r, [86, 34], [105, 20], fine) + stroke(r, [105, 20], [124, 34], fine) + stroke(r, [105, 20], [105, 12], tiny);
  for (let i = 0; i < 4; i++) {
    line += rect(r, 48 + i * 10, 66, 6, 8, tiny) + rect(r, 48 + i * 10, 84, 6, 8, tiny);
    line += rect(r, 128 + i * 10, 66, 6, 8, tiny) + rect(r, 128 + i * 10, 84, 6, 8, tiny);
  }
  line += rect(r, 98, 90, 14, 22, tiny) + stroke(r, [80, 112], [70, 124], tiny) + stroke(r, [130, 112], [140, 124], tiny);
  line += ellipse(r, [26, 96], 9, 12) + stroke(r, [26, 108], [26, 112], tiny) + ellipse(r, [186, 94], 9, 13) + stroke(r, [186, 107], [186, 112], tiny);
  line += stroke(r, [10, 124], [200, 124], tiny);
  return {
    line,
    shade: [sh(r, box(90, 34, 30, 78), 60, 4), sh(r, [[0, 0], [210, 0], [200, 10], [10, 10]], 20, 4)],
    fill: [box(0, 0, 210, 160)],
    wash: [{ d: D(box(10, 10, 190, 114)), pigment: "sun", o: 0.55 }, { d: D(box(40, 58, 130, 54)), pigment: "terracotta", o: 0.35 }],
    labels: [{ x: 105, y: 144, text: "IIIT Naya Raipur", size: 19 }],
  };
}

/** A path climbing the wall with milestone pins. */
function milestones(): Drawn {
  const r = seeded(1202);
  const way: Pt[] = [[6, 232], [34, 206], [64, 196], [88, 158], [118, 136], [142, 96], [168, 74], [186, 30]];
  let line = path(r, way, { wobble: 1.4, overshoot: 0 });
  const pins: Pt[] = [[34, 206], [118, 136], [182, 40]];
  for (const [x, y] of pins) line += ellipse(r, [x, y], 5, 5) + stroke(r, [x, y - 5], [x, y - 20], tiny) + poly(r, [[x, y - 20], [x + 14, y - 16], [x, y - 12]], tiny);
  return {
    line,
    ghost: path(r, [[186, 30], [196, 6], [204, -14]], tiny),
    labels: [
      { x: 48, y: 230, text: "2025 · B.Tech CSE begins", size: 17, anchor: "start" },
      { x: 132, y: 162, text: "Sep 2026 · clubs", size: 17, anchor: "start" },
      { x: 170, y: 36, text: "today", size: 17, anchor: "end" },
    ],
  };
}

/* ------------------------------------------------------------------ chapter 03: the builder */
function laptop(): Drawn {
  const r = seeded(1301);
  const screen: Pt[] = [[34, 0], [226, -2], [232, 106], [28, 108]];
  let line = poly(r, screen, L) + poly(r, [[44, 10], [216, 8], [222, 98], [38, 100]], fine);
  const rows: [number, number][] = [[54, 90], [68, 120], [68, 60], [82, 110], [82, 70], [68, 40], [54, 80]];
  rows.forEach(([x, w], i) => (line += stroke(r, [x, 24 + i * 11], [x + w, 24 + i * 11], tiny)));
  line += poly(r, [[28, 108], [232, 106], [260, 136], [0, 138]], L);
  for (let i = 0; i < 2; i++) line += stroke(r, [26 - i * 8, 116 + i * 9], [236 + i * 8, 114 + i * 9], tiny);
  return { line, fill: [screen, [[28, 108], [232, 106], [260, 136], [0, 138]]], wash: [{ d: D(screen), pigment: "terracotta", o: 0.4 }] };
}

function lamp(): Drawn {
  const r = seeded(1302);
  const shadeP: Pt[] = [[0, 40], [22, 8], [50, 22], [34, 54]];
  return {
    line: poly(r, shadeP, fine) + ellipse(r, [64, 166], 24, 5) + path(r, [[64, 162], [82, 92], [36, 34]], L) + ellipse(r, [82, 92], 4, 4),
    shade: [sh(r, shadeP, 40, 4)],
    fill: [shadeP],
    glow: [[0, 40], [34, 54], [170, 170], [-140, 170]],
    wash: [{ d: D(shadeP), pigment: "terracotta", o: 0.5 }],
  };
}

/** Architecture sketches on the wall: web → API → database. */
function codeWall(): Drawn {
  const r = seeded(1303);
  const A = box(0, 30, 112, 78);
  const B = box(154, 0, 112, 78);
  const C = box(308, 34, 112, 78);
  let line = poly(r, A, fine) + poly(r, B, fine) + poly(r, C, fine);
  line += stroke(r, [112, 64], [154, 44], fine) + poly(r, [[146, 40], [154, 44], [148, 51]], tiny, false);
  line += stroke(r, [266, 44], [308, 70], fine) + poly(r, [[298, 70], [308, 70], [304, 61]], tiny, false);
  line += scribble(r, 12, 72, 80) + scribble(r, 12, 88, 60) + scribble(r, 166, 42, 84) + scribble(r, 166, 58, 64) + scribble(r, 320, 76, 80) + scribble(r, 320, 92, 50);
  // a tiny table under the database card
  line += rect(r, 318, 122, 92, 30, tiny) + stroke(r, [318, 132], [410, 132], tiny) + stroke(r, [350, 122], [350, 152], tiny);
  return {
    line,
    ghost: rect(r, 154, 108, 112, 40, tiny),
    fill: [A, B, C],
    wash: [{ d: D(A) + D(B) + D(C), pigment: "sun", o: 0.5 }],
    labels: [
      { x: 56, y: 56, text: "web", size: 20 },
      { x: 210, y: 26, text: "API", size: 20 },
      { x: 364, y: 60, text: "database", size: 20 },
    ],
  };
}

/* prototypes on the shelf: small models of things built (local to the shelf, see PROTO_AT) */
function protoPhone(): Drawn {
  const r = seeded(1311);
  const o = box(0, 0, 24, 42);
  return { line: poly(r, o, fine) + rect(r, 3, 5, 18, 28, tiny) + ellipse(r, [12, 37], 2, 2), fill: [o], wash: [{ d: D(box(3, 5, 18, 28)), pigment: "terracotta", o: 0.5 }] };
}
function protoTill(): Drawn {
  const r = seeded(1312);
  const s: Pt[] = [[6, 0], [44, 0], [46, 24], [4, 24]];
  return { line: poly(r, s, fine) + poly(r, [[4, 24], [46, 24], [52, 32], [-2, 32]], fine) + scribble(r, 10, 10, 28), fill: [s], wash: [{ d: D(s), pigment: "sun", o: 0.55 }] };
}
function protoChart(): Drawn {
  const r = seeded(1313);
  const o = box(0, 0, 40, 44);
  let line = poly(r, o, fine);
  [14, 24, 10, 30].forEach((h, i) => (line += rect(r, 6 + i * 8, 38 - h, 5, h, tiny)));
  return { line, fill: [o], wash: [{ d: D(o), pigment: "wood", o: 0.4 }] };
}
function protoChain(): Drawn {
  const r = seeded(1314);
  let line = "";
  for (let i = 0; i < 3; i++) line += rect(r, i * 16, 6, 12, 12, tiny) + poly(r, [[i * 16, 6], [i * 16 + 4, 2], [i * 16 + 16, 2], [i * 16 + 12, 6]], tiny);
  line += stroke(r, [12, 12], [16, 12], tiny) + stroke(r, [28, 12], [32, 12], tiny);
  return { line, wash: [{ d: D(box(0, 2, 44, 16)), pigment: "terracotta", o: 0.4 }] };
}
function protoBook(): Drawn {
  const r = seeded(1315);
  const a: Pt[] = [[0, 10], [18, 4], [20, 16], [2, 20]];
  const b: Pt[] = [[18, 4], [36, 8], [36, 20], [20, 16]];
  return { line: poly(r, a, tiny) + poly(r, b, tiny) + ellipse(r, [10, 12], 3, 3), fill: [a, b], wash: [{ d: D(a) + D(b), pigment: "sun", o: 0.6 }] };
}

/* ------------------------------------------------------------------ chapter 04: the challenges */
function certificate(seed: number, w: number, h: number, label: string): Drawn {
  const r = seeded(seed);
  const o = box(0, 0, w, h);
  return {
    line: poly(r, o, fine) + rect(r, 6, 6, w - 12, h - 12, tiny) + scribble(r, 14, 18, w - 30) + scribble(r, 14, 28, w - 40) + ellipse(r, [w - 18, h - 18], 7, 7),
    shade: [sh(r, [[0, 0], [w, 0], [w - 6, 6], [6, 6]], 20, 3)],
    fill: [o],
    wash: [{ d: D(box(6, 6, w - 12, h - 12)), pigment: "sun", o: 0.55 }, { d: ellipse(r, [w - 18, h - 18], 7, 7), pigment: "terracotta", o: 0.7 }],
    labels: [{ x: w / 2, y: h + 17, text: label, size: 16 }],
  };
}

function teamNotes(): Drawn {
  const r = seeded(1402);
  const p = rot(box(0, 0, 110, 92), [55, 46], -3);
  return {
    line: poly(r, p, fine) + ellipse(r, [55, 4], 3, 3) + poly(r, [[40, 40], [70, 40], [70, 56], [55, 76], [40, 56]], fine) + stroke(r, [55, 44], [55, 70], tiny) + scribble(r, 10, 84, 40) + scribble(r, 76, 60, 26),
    fill: [p],
    wash: [{ d: D([[40, 40], [70, 40], [70, 56], [55, 76], [40, 56]]), pigment: "terracotta", o: 0.5 }],
    labels: [{ x: 55, y: 28, text: "Kavach", size: 19 }],
  };
}

function medal(): Drawn {
  const r = seeded(1403);
  return {
    line: stroke(r, [4, 0], [14, 22], tiny) + stroke(r, [24, 0], [14, 22], tiny) + stroke(r, [10, 0], [17, 14], tiny) + ellipse(r, [14, 31], 10, 10),
    wash: [{ d: ellipse(r, [14, 31], 10, 10), pigment: "sun", o: 0.8 }, { d: D([[4, 0], [10, 0], [14, 22]]), pigment: "terracotta", o: 0.6 }],
    labels: [{ x: 14, y: 35, text: "4th", size: 11 }],
  };
}

function ideas(): Drawn {
  const r = seeded(1404);
  let line = "";
  for (const [x, y, rad] of [[12, 30, 10], [34, 32, 9], [56, 28, 11]] as [number, number, number][]) {
    line += ellipse(r, [x, y], rad, rad * 0.85) + path(r, [[x - 5, y - 3], [x + 1, y + 2], [x + 4, y - 4]], tiny);
  }
  return { line, fill: [box(2, 20, 66, 22)], labels: [{ x: 34, y: 8, text: "unfinished ideas", size: 15 }] };
}

/* ------------------------------------------------------------------ chapter 05: what's next */
function openNotebook(): Drawn {
  const r = seeded(1501);
  const left: Pt[] = [[0, 18], [118, 4], [122, 38], [4, 50]];
  const right: Pt[] = [[118, 4], [236, 16], [240, 50], [122, 38]];
  let line = poly(r, left, L) + poly(r, right, L) + stroke(r, [118, 4], [122, 38], fine);
  line += scribble(r, 14, 22, 86) + scribble(r, 16, 31, 60);
  let ghost = "";
  for (let i = 0; i < 3; i++) ghost += stroke(r, [132, 16 + i * 9], [226, 24 + i * 9], tiny);
  line += poly(r, [[190, 56], [262, 40], [263, 46], [191, 62]], fine) + stroke(r, [262, 40], [274, 42], fine) + stroke(r, [274, 42], [263, 46], fine);
  return { line, ghost, fill: [left, right], wash: [{ d: D(left) + D(right), pigment: "sun", o: 0.55 }] };
}

/** An unfinished staircase climbing past the top of the room. */
function stair(): Drawn {
  const r = seeded(1502);
  const steps: Pt[] = [[0, 260]];
  for (let i = 0; i < 6; i++) steps.push([i * 36, 224 - i * 36], [(i + 1) * 36, 224 - i * 36]);
  const g: Pt[] = [[216, 44]];
  for (let i = 0; i < 5; i++) g.push([216 + i * 36, 8 - i * 36], [252 + i * 36, 8 - i * 36]);
  return { line: path(r, steps, L) + stroke(r, [0, 260], [216, 80], fine), shade: [sh(r, [[0, 260], [216, 80], [216, 44], [0, 224]], 70, 7)], ghost: path(r, g, tiny) };
}

/** The next step, drawn last, by the pencil still resting on it: the room isn't finished. (Same place as the stair.) */
function nextStep(): Drawn {
  const r = seeded(1503);
  return { line: path(r, [[216, 44], [216, 8], [252, 8]], L) };
}

/** A pencil, tip at (0, 0), lying up and to the right. */
function pencil(): Drawn {
  const r = seeded(1504);
  const at = (q: Pt[]) => rot(q, [0, 0], -52);
  const cone = at([[0, 0], [13, -4.5], [13, 4.5]]);
  const body = at([[13, -4.5], [60, -4.5], [60, 4.5], [13, 4.5]]);
  const ferrule = at([[60, -4.5], [65, -4.5], [65, 4.5], [60, 4.5]]);
  const eraser = at([[65, -4.5], [72, -4], [72, 4], [65, 4.5]]);
  const lead = at([[0, 0], [4, -1.4], [4, 1.4]]);
  return {
    line: poly(r, cone, fine) + poly(r, body, fine) + poly(r, ferrule, fine) + poly(r, eraser, fine) + stroke(r, at([[13, 0]])[0], at([[60, 0]])[0], tiny),
    fill: [lead, body, ferrule, eraser, cone],
    shade: [sh(r, lead, 40, 1.2)],
  };
}

/* ------------------------------------------------------------------ the list */
export type ThingId =
  | "door" | "doorOpen" | "edges" | "shelf" | "desk" | "chair" | "paper1" | "paper2" | "paper3"
  | "books" | "notebook" | "sketches" | "note" | "portrait"
  | "campus" | "milestones" | "acadNotes"
  | "codeWall" | "laptop" | "lamp" | "protoPhone" | "protoTill" | "protoChart" | "protoChain" | "protoBook"
  | "teamNotes" | "certJigyasa" | "certIndiaai" | "certRisein" | "certSigmoyd" | "certHackbios" | "certFoodcosta" | "medal" | "ideas"
  | "openNotebook" | "stair" | "nextStep" | "pencil";

export type Thing = {
  id: ThingId;
  art: Drawn | Record<Layout, Drawn>;
  /** Local size, for hit boxes. */
  size: [number, number];
  /** [x, y, scale] in each composition. */
  at: Record<Layout, [number, number, number]>;
  /** Chapters it is in: 0 = the empty room, 1..5. */
  in: number[];
};
export const artFor = (t: Thing, layout: Layout): Drawn => ("line" in t.art ? (t.art as Drawn) : (t.art as Record<Layout, Drawn>)[layout]);

const SHELF_AT: Record<Layout, [number, number, number]> = { wide: [196, 380, 1], tall: [446, 694, 0.7] };
/** Place something in shelf-local coordinates. */
const onShelf = (x: number, y: number): Record<Layout, [number, number, number]> => ({
  wide: [SHELF_AT.wide[0] + x * SHELF_AT.wide[2], SHELF_AT.wide[1] + y * SHELF_AT.wide[2], SHELF_AT.wide[2]],
  tall: [SHELF_AT.tall[0] + x * SHELF_AT.tall[2], SHELF_AT.tall[1] + y * SHELF_AT.tall[2], SHELF_AT.tall[2]],
});
const ALL = [0, 1, 2, 3, 4, 5];
const ORIGIN: Record<Layout, [number, number, number]> = { wide: [0, 0, 1], tall: [0, 0, 1] };

export const THINGS: Thing[] = [
  // the room's furniture, there from the start
  { id: "door", art: { wide: doorClosed("wide"), tall: doorClosed("tall") }, size: [0, 0], at: ORIGIN, in: [0, 1, 2, 3, 4] },
  { id: "doorOpen", art: { wide: doorOpen("wide"), tall: doorOpen("tall") }, size: [0, 0], at: ORIGIN, in: [5] },
  { id: "edges", art: { wide: edges("wide"), tall: edges("tall") }, size: [0, 0], at: ORIGIN, in: [5] },
  { id: "shelf", art: shelf(), size: [110, 180], at: { wide: SHELF_AT.wide, tall: SHELF_AT.tall }, in: ALL },
  { id: "desk", art: desk(), size: [512, 200], at: { wide: [344, 400, 1], tall: [60, 690, 0.75] }, in: ALL },
  { id: "paper1", art: paper(901, 46, 34, -8), size: [46, 34], at: { wide: [540, 380, 1], tall: [200, 676, 0.75] }, in: [0, 1] },
  { id: "paper2", art: paper(902, 40, 30, 12, 2), size: [40, 30], at: { wide: [770, 384, 1], tall: [372, 680, 0.75] }, in: [0, 1] },
  { id: "paper3", art: paper(903, 44, 32, 22, 2), size: [44, 32], at: { wide: [650, 640, 1], tall: [520, 880, 1] }, in: [0, 1, 5] },
  { id: "chair", art: chair(), size: [120, 240], at: { wide: [880, 440, 1], tall: [250, 770, 0.8] }, in: ALL },
  // 01 the beginning
  { id: "books", art: books(), size: [130, 52], at: { wide: [384, 348, 1], tall: [76, 651, 0.75] }, in: [1, 2, 3, 4] },
  { id: "notebook", art: notebook(), size: [202, 40], at: { wide: [600, 368, 1], tall: [230, 662, 0.75] }, in: [1, 2] },
  { id: "sketches", art: sketches(), size: [208, 124], at: { wide: [300, 170, 1], tall: [270, 304, 0.95] }, in: [1] },
  { id: "note", art: sticky(877, [{ x: 52, y: 62, text: "hi, I'm Arpit", size: 21, rot: 3 }]), size: [104, 100], at: { wide: [700, 196, 1], tall: [520, 318, 0.95] }, in: [1] },
  { id: "portrait", art: portrait(), size: [132, 156], at: { wide: [826, 184, 1], tall: [330, 432, 0.82] }, in: [1] },
  // 02 the campus
  { id: "campus", art: campus(), size: [210, 160], at: { wide: [296, 146, 1], tall: [70, 380, 0.95] }, in: [2, 3, 4] },
  { id: "milestones", art: milestones(), size: [200, 240], at: { wide: [800, 150, 1], tall: [300, 350, 0.95] }, in: [2] },
  { id: "acadNotes", art: sticky(1204, [{ x: 52, y: 52, text: "DSA", size: 22, rot: -2 }, { x: 52, y: 80, text: "OOP · DBMS", size: 20, rot: -2 }], -2), size: [104, 100], at: { wide: [640, 196, 1], tall: [520, 318, 0.95] }, in: [2] },
  // 03 the builder
  { id: "codeWall", art: codeWall(), size: [420, 152], at: { wide: [560, 148, 1], tall: [330, 300, 0.75] }, in: [3] },
  { id: "laptop", art: laptop(), size: [260, 140], at: { wide: [520, 264, 1], tall: [180, 586, 0.75] }, in: [3, 4] },
  { id: "lamp", art: lamp(), size: [100, 170], at: { wide: [750, 232, 1], tall: [330, 562, 0.75] }, in: [3] },
  { id: "protoBook", art: protoBook(), size: [36, 20], at: onShelf(36, -20), in: [3, 4] },
  { id: "protoPhone", art: protoPhone(), size: [24, 42], at: onShelf(14, 14), in: [3, 4] },
  { id: "protoTill", art: protoTill(), size: [50, 32], at: onShelf(46, 26), in: [3, 4] },
  { id: "protoChart", art: protoChart(), size: [40, 44], at: onShelf(12, 74), in: [3, 4] },
  { id: "protoChain", art: protoChain(), size: [44, 20], at: onShelf(56, 98), in: [3, 4] },
  // 04 the challenges
  { id: "teamNotes", art: teamNotes(), size: [110, 92], at: { wide: [186, 226, 1], tall: [86, 548, 0.8] }, in: [4] },
  { id: "certJigyasa", art: certificate(1411, 96, 68, "Jigyasa"), size: [96, 86], at: { wide: [570, 140, 1], tall: [300, 296, 0.8] }, in: [4] },
  { id: "certIndiaai", art: certificate(1412, 84, 62, "IndiaAI talk"), size: [84, 80], at: { wide: [690, 144, 1], tall: [390, 300, 0.8] }, in: [4] },
  { id: "certRisein", art: certificate(1413, 92, 66, "Rise In"), size: [92, 84], at: { wide: [796, 140, 1], tall: [470, 296, 0.8] }, in: [4] },
  { id: "certSigmoyd", art: certificate(1414, 92, 62, "SIGMOYD"), size: [92, 80], at: { wide: [910, 144, 1], tall: [560, 300, 0.8] }, in: [4] },
  { id: "certHackbios", art: certificate(1415, 100, 70, "HackBIOS"), size: [100, 88], at: { wide: [800, 244, 1], tall: [300, 384, 0.8] }, in: [4] },
  { id: "certFoodcosta", art: certificate(1416, 64, 86, "Food Costa"), size: [64, 104], at: { wide: [928, 238, 1], tall: [400, 380, 0.8] }, in: [4] },
  { id: "medal", art: medal(), size: [28, 42], at: onShelf(64, 126), in: [4] },
  { id: "ideas", art: ideas(), size: [70, 44], at: { wide: [784, 358, 1], tall: [380, 660, 0.75] }, in: [4] },
  // 05 what's next
  { id: "openNotebook", art: openNotebook(), size: [274, 62], at: { wide: [470, 344, 1], tall: [130, 650, 0.75] }, in: [5] },
  { id: "stair", art: stair(), size: [220, 260], at: { wide: [830, 170, 1], tall: [330, 270, 0.9] }, in: [5] },
  // drawn last, after "still being written": the pencil adds one more step and stops there
  { id: "nextStep", art: nextStep(), size: [0, 0], at: { wide: [830, 170, 1], tall: [330, 270, 0.9] }, in: [5] },
  { id: "pencil", art: pencil(), size: [0, 0], at: { wide: [830, 170, 1], tall: [330, 270, 0.9] }, in: [5] },
];

/** Dust motes: fixed, seeded positions inside the beam (fractions of the dust box). */
export const MOTES: [number, number, number][] = (() => {
  const r = seeded(1999);
  return Array.from({ length: 11 }, () => [r(), r(), 1 + r() * 1.6] as [number, number, number]);
})();
