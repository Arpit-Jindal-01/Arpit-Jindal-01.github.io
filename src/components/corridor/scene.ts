/**
 * Builds the corridor drawing as plain data (SVG path strings + label
 * positions). The corridor is a real one-point-perspective box:
 *   x = lateral (0 = centre), y = height above floor, z = depth from the eye.
 * project() maps world points to the SVG canvas, so every door, rail and
 * floorboard converges on the same vanishing point.
 */
import { rooms, type Room } from "@/data/rooms";
import { camZ, leafShape, project, type Cam, type DoorGeom } from "./geometry";
import { ellipse, hatch, poly, retrace, seeded, stroke, type Pt, type Rng } from "./sketch";

export type Layout = {
  id: "wide" | "tall" | "tallR";
  width: number;
  height: number;
  vp: Pt; // vanishing point on the canvas
  focal: number;
  halfWidth: number; // corridor half width
  ceiling: number; // corridor height
  eye: number; // eye height
  near: number; // first depth drawn (just past the canvas edge)
  back: number; // depth of the end wall
  doorWidth: number;
  doorHeight: number;
  /** Door start depth by [side][depth]. */
  doorZ: { left: [number, number, number]; right: [number, number, number] };
  /** Hanging sign centre on the canvas, by [side][depth]. */
  sign: { left: [Pt, Pt, Pt]; right: [Pt, Pt, Pt] };
  signScale: [number, number, number];
  showNotes: boolean;
  /** Signs nearer than the walls hang from above the frame. */
  stringsToTop: boolean;
  fadeRadius: number;
  rug: { halfWidth: number; from: number; to: number };
  lamps: number[];
  beams: number[];
  /** camera turn in radians (the phone views face one wall); 0 looks straight down the corridor */
  yaw?: number;
  /** where the wall the camera faces starts (it can begin nearer than `near`) */
  nearFace?: number;
  /** a phone view only draws the doors of the wall it faces (the others are behind you) */
  doorSides?: ("left" | "right")[];
  /** lateral position of the ceiling lamps (default: the middle of the corridor) */
  lampX?: number;
};

export const wide: Layout = {
  id: "wide",
  width: 1600,
  height: 900,
  vp: [800, 430],
  focal: 560,
  halfWidth: 2,
  ceiling: 3,
  eye: 1.55,
  near: 1.2,
  back: 5.5,
  doorWidth: 0.7,
  doorHeight: 2.15,
  doorZ: { left: [2.0, 3.05, 4.1], right: [2.15, 3.2, 4.25] },
  sign: {
    left: [[300, 128], [455, 222], [548, 284]],
    right: [[1300, 138], [1150, 230], [1055, 290]],
  },
  signScale: [1, 0.86, 0.74],
  showNotes: true,
  stringsToTop: false,
  fadeRadius: 62,
  rug: { halfWidth: 0.72, from: 1.6, to: 5.0 },
  lamps: [2.5, 3.9],
  beams: [2.45, 3.55, 4.65],
};

/** Phone, facing the left wall (Work, Journey, Achievements); tallR faces the right wall. */
export const tall: Layout = {
  id: "tall",
  width: 600,
  height: 1100,
  vp: [190, 480],
  focal: 320,
  halfWidth: 1.5,
  ceiling: 3,
  eye: 1.55,
  near: 4.25,
  nearFace: -0.5,
  back: 4.6,
  doorWidth: 0.75,
  doorHeight: 2.15,
  doorZ: { left: [0.0, 1.03, 2.06], right: [0.0, 1.03, 2.06] },
  doorSides: ["left"],
  sign: {
    left: [[150, 150], [150, 250], [150, 350]],
    right: [[450, 170], [450, 270], [450, 370]],
  },
  signScale: [1, 1, 1],
  showNotes: false,
  stringsToTop: true,
  fadeRadius: 78,
  rug: { halfWidth: 0.4, from: 1.9, to: 4.3 },
  lamps: [1.6],
  lampX: -0.85,
  beams: [4.3],
  yaw: -1.12,
};

export const tallR: Layout = {
  ...tall,
  id: "tallR",
  vp: [410, 480],
  yaw: 1.12,
  lampX: 0.85,
  doorSides: ["right"],
};

export type Hatch = { id: string; clip: Pt[]; d: string; tone: "dark" | "mid" | "light" | "accent" };
export type Sign = {
  room: Room;
  centre: Pt;
  scale: number;
  stringTop: number;
  board: string; // sketched outline of the sign board
  strings: string;
  width: number;
  height: number;
  doorCentre: Pt;
  door: Pt[]; // door opening quad, for later hit-areas
  noteAt: Pt; // on the wall just above the door's frame, where its handwritten note goes
};

/** Everything that belongs to one door, so it can be lit, lifted and opened on its own. */
export type DoorArt = {
  room: Room;
  geom: DoorGeom;
  centre: Pt; // middle of the opening, on screen
  opening: Pt[]; // the hole in the wall: clips the room and the leaf
  interior: Pt[]; // the lit room behind
  spill: Pt[]; // light falling onto the corridor floor when open
  surfaces: Pt[][]; // jamb, head and threshold of the recess (paper)
  casing: Pt[]; // outer edge of the door trim on the wall (for the colour wash)
  hatches: Hatch[];
  heavy: string;
  mid: string;
  arrow: string[]; // pencil arrow on the floor, drawn on hover
  leaf: ReturnType<typeof leafShape>;
};

/** A paint layer of a colour region: polygons filled with one pigment. */
export type Paint = { polys: Pt[][]; pigment: "wood" | "sun" | "terracotta" | "white" | "pool"; opacity: number };
/** An area of the corridor that can be coloured in on its own. */
export type Region = {
  id: string;
  label: string;
  hit: Pt[][]; // pointer area (objects sit above surfaces, so no holes are needed here)
  holes: Pt[][]; // knocked out of the colour so it never spills onto what sits in front
  paint: Paint[];
  ellipses?: { c: Pt; rx: number; ry: number; pigment: Paint["pigment"]; opacity: number }[];
};

export type Scene = {
  layout: Layout;
  cam: Cam;
  doors: DoorArt[];
  heavy: string;
  mid: string;
  light: string;
  accent: string;
  hatches: Hatch[];
  signs: Sign[];
  windowGlow: Pt[];
  /** the sunbeam from the end window down to its pool on the floor; origin is the window sill's y */
  sun: { beam: Pt[]; origin: number };
  regions: Region[];
  /** the potted plant's leaves (drawn apart so they can sway) and the flowers that bloom on hover */
  plant: { mid: string; light: string; base: Pt; size: number; flowers: { c: Pt; r: number; turn: number }[] };
};

export function buildScene(L: Layout, seed = 7): Scene {
  const r: Rng = seeded(seed);
  const cam: Cam = { vp: L.vp, focal: L.focal, eye: L.eye, yaw: L.yaw ?? 0 };
  const doors: DoorArt[] = [];
  const P = (x: number, y: number, z: number): Pt => project(cam, x, y, z);
  const hw = L.halfWidth;
  const H = L.ceiling;
  const zn = L.near;
  // a turned camera sees further along the wall it faces: that wall starts at nearFace instead
  const face = Math.sign(L.yaw ?? 0);
  const nearAt = (x: number) => {
    if (!face || L.nearFace === undefined) return zn;
    const t = (x / hw + 1) / 2; // 0 at the left wall, 1 at the right
    const zl = face < 0 ? L.nearFace : zn;
    const zr = face < 0 ? zn : L.nearFace;
    return zl + (zr - zl) * t;
  };
  const zb = L.back;

  let heavy = "";
  let mid = "";
  let light = "";
  let accent = "";
  const hatches: Hatch[] = [];
  let hid = 0;
  const addHatch = (clip: Pt[], angle: number, gap: number, tone: Hatch["tone"]) => {
    hatches.push({ id: `${L.id}-h${hid++}`, clip, d: hatch(r, clip, angle, gap), tone });
  };

  // --- the box: wall/floor/ceiling corners and the end wall -----------------
  const corners: [number, number][] = [
    [-hw, 0],
    [hw, 0],
    [-hw, H],
    [hw, H],
  ];
  for (const [x, y] of corners) heavy += retrace(r, P(x, y, nearAt(x)), P(x, y, zb), { wobble: 2 });
  const backWall: Pt[] = [P(-hw, 0, zb), P(hw, 0, zb), P(hw, H, zb), P(-hw, H, zb)];
  heavy += poly(r, backWall, { wobble: 1.4 });

  // --- floorboards ------------------------------------------------------------
  const boards = Math.round((hw * 2) / 0.32);
  for (let i = 1; i < boards; i++) {
    const x = -hw + (i * 2 * hw) / boards;
    const zx = nearAt(x);
    light += stroke(r, P(x, 0, zx), P(x, 0, zb), { wobble: 1.6 });
    // a few staggered board joints
    for (let k = 0; k < 3; k++) {
      const z = zx + 0.4 + r() * (zb - zx - 0.6);
      const x2 = x + (2 * hw) / boards;
      if (x2 <= hw) light += stroke(r, P(x, 0, z), P(x2, 0, z), { wobble: 0.6, overshoot: 1 });
    }
  }
  // shadow along the skirting, both sides
  for (const s of [-1, 1]) {
    const edge: Pt[] = [P(s * hw, 0, nearAt(s * hw)), P(s * hw, 0, zb), P(s * (hw - 0.22), 0, zb), P(s * (hw - 0.22), 0, nearAt(s * (hw - 0.22)))];
    addHatch(edge, s < 0 ? 62 : 118, 7, "light");
  }

  // --- runner rug (the one place the accent colour lives in the room) ------
  const g = L.rug;
  const rug: Pt[] = [P(-g.halfWidth, 0, g.from), P(g.halfWidth, 0, g.from), P(g.halfWidth, 0, g.to), P(-g.halfWidth, 0, g.to)];
  accent += poly(r, rug, { wobble: 1.8 });
  const inset = 0.1;
  accent += poly(
    r,
    [
      P(-g.halfWidth + inset, 0, g.from + inset * 2),
      P(g.halfWidth - inset, 0, g.from + inset * 2),
      P(g.halfWidth - inset, 0, g.to - inset * 2),
      P(-g.halfWidth + inset, 0, g.to - inset * 2),
    ],
    { wobble: 1.2 },
  );
  addHatch(rug, 90, 12, "accent");

  // shapes kept for the colour regions (pure geometry: no random draws, so the drawing is unchanged)
  const beamFaces: Pt[][] = [];
  const lampShapes: { shade: Pt[]; bulb: Pt; rx: number; ry: number }[] = [];
  const frameShapes: { side: "left" | "right"; frame: Pt[]; inner: Pt[] }[] = [];
  let potShape: Pt[] = [];
  const plant = { mid: "", light: "", base: [0, 0] as Pt, size: 1, flowers: [] as { c: Pt; r: number; turn: number }[] };
  let plantHull: Pt[] = [];

  // --- ceiling: cornice, beams, lamps ---------------------------------------
  for (const s of [-1, 1]) mid += stroke(r, P(s * hw, H - 0.14, nearAt(s * hw)), P(s * hw, H - 0.14, zb), { wobble: 1.4 });
  for (const z of L.beams) {
    const a = P(-hw, H, z);
    const b = P(hw, H, z);
    const a2 = P(-hw, H - 0.16, z);
    const b2 = P(hw, H - 0.16, z);
    const a3 = P(-hw, H - 0.16, z + 0.18);
    const b3 = P(hw, H - 0.16, z + 0.18);
    mid += stroke(r, a, b) + stroke(r, a2, b2) + stroke(r, a2, a) + stroke(r, b2, b) + stroke(r, a3, b3, { wobble: 1 });
    addHatch([a2, b2, b3, a3], 8, 5, "mid");
    beamFaces.push([a2, b2, b3, a3], [a, b, b2, a2]);
  }
  const lx = L.lampX ?? 0; // phone views hang the lamp over the side they face, so it is in the picture
  for (const z of L.lamps) {
    const top = P(lx, H, z);
    const shadeTop = H - 0.38;
    const c = P(lx, shadeTop, z);
    mid += stroke(r, top, c, { wobble: 0.6, overshoot: 0 });
    const w1 = 0.09;
    const w2 = 0.26;
    const h = 0.2;
    // the shade is round, so it shows the camera the same outline from any side: lay it across the view
    const yw = L.yaw ?? 0;
    const S = (u: number, y: number) => P(lx + u * Math.cos(yw), y, z - u * Math.sin(yw));
    const shade: Pt[] = [S(-w1, shadeTop), S(w1, shadeTop), S(w2, shadeTop - h), S(-w2, shadeTop - h)];
    heavy += poly(r, shade, { wobble: 0.8, overshoot: 2 });
    addHatch(shade, 70, 4, "dark");
    const bulb = P(lx, shadeTop - h - 0.03, z);
    const lz = camZ(cam, lx, z);
    light += ellipse(r, bulb, (L.focal * 0.06) / lz, (L.focal * 0.04) / lz);
    lampShapes.push({ shade, bulb, rx: (L.focal * 0.06) / lz, ry: (L.focal * 0.04) / lz });
  }

  // --- end wall: a tall window letting light in ------------------------------
  const wx = Math.min(0.85, hw * 0.45);
  const win: Pt[] = [P(-wx, 0.85, zb), P(wx, 0.85, zb), P(wx, 2.45, zb), P(-wx, 2.45, zb)];
  heavy += poly(r, win, { wobble: 1 });
  mid += poly(r, [P(-wx - 0.08, 0.78, zb), P(wx + 0.08, 0.78, zb), P(wx + 0.08, 0.85, zb), P(-wx - 0.08, 0.85, zb)]);
  for (const mx of [-wx / 3, wx / 3]) mid += stroke(r, P(mx, 0.85, zb), P(mx, 2.45, zb), { wobble: 0.6 });
  mid += stroke(r, P(-wx, 1.75, zb), P(wx, 1.75, zb), { wobble: 0.6 });
  // wall around the window is shaded, the glass stays paper-white
  const wallL: Pt[] = [P(-hw, 0, zb), P(-wx, 0, zb), P(-wx, H, zb), P(-hw, H, zb)];
  const wallR: Pt[] = [P(wx, 0, zb), P(hw, 0, zb), P(hw, H, zb), P(wx, H, zb)];
  addHatch(wallL, 52, 6, "light");
  addHatch(wallR, 52, 6, "light");
  // light falling from the window onto the floor
  const lightPool: Pt[] = [P(-wx, 0, zb), P(wx, 0, zb), P(wx * 1.6, 0, zb - 1.6), P(-wx * 1.6, 0, zb - 1.6)];
  for (let i = 0; i < 4; i++) {
    const t = (i + 0.5) / 4;
    const x = -wx + 2 * wx * t;
    light += stroke(r, P(x, 0.85, zb), P(x * 1.6, 0, zb - 1.6), { wobble: 0.8, overshoot: 0 });
  }

  // potted plant in the far right corner
  {
    const px = hw - 0.45;
    const pz = zb - 0.35;
    const pot: Pt[] = [P(px - 0.18, 0.45, pz), P(px + 0.18, 0.45, pz), P(px + 0.13, 0, pz), P(px - 0.13, 0, pz)];
    heavy += poly(r, pot, { wobble: 0.6, overshoot: 2 });
    addHatch(pot, 75, 4, "mid");
    const base = P(px, 0.45, pz);
    const s = L.focal / camZ(cam, px, pz);
    potShape = pot;
    const leaves: [number, number][] = [
      [-0.5, 0.75], [-0.25, 1.05], [0.05, 1.15], [0.3, 0.95], [0.5, 0.7], [-0.1, 0.9], [0.18, 0.6],
    ];
    {
      const tips = leaves.map(([lx, ly]) => [base[0] + lx * s * 0.55, base[1] - ly * s * 0.55] as Pt);
      const xs = tips.map((t) => t[0]).concat(base[0]);
      const ys = tips.map((t) => t[1]).concat(base[1]);
      const pad = s * 0.04;
      plantHull = [
        [Math.min(...xs) - pad, Math.min(...ys) - pad],
        [Math.max(...xs) + pad, Math.min(...ys) - pad],
        [Math.max(...xs) + pad, base[1]],
        [Math.min(...xs) - pad, base[1]],
      ];
    }
    // the leaves are kept apart from the rest of the drawing, so they can sway and bloom on hover
    for (const [lx, ly] of leaves) {
      const tip: Pt = [base[0] + lx * s * 0.55, base[1] - ly * s * 0.55];
      const ctrl: Pt = [base[0] + lx * s * 0.15 + (r() - 0.5) * 6, base[1] - ly * s * 0.45];
      plant.mid += `M${base[0].toFixed(1)} ${base[1].toFixed(1)}Q${ctrl[0].toFixed(1)} ${ctrl[1].toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`;
      plant.light += ellipse(r, [(ctrl[0] + tip[0]) / 2, (ctrl[1] + tip[1]) / 2], s * 0.05, s * 0.025);
    }
    plant.base = base;
    plant.size = s;
    // flowers at four of the leaf tips, a little beyond them
    plant.flowers = [1, 2, 3, 0].map((i, k) => {
      const [lx, ly] = leaves[i];
      return { c: [base[0] + lx * s * 0.555, base[1] - ly * s * 0.555] as Pt, r: s * (0.05 - k * 0.006), turn: r() * 72 };
    });
  }

  // --- side walls: rails broken by doors, frames between them ---------------
  const signs: Sign[] = [];
  for (const side of ["left", "right"] as const) {
    const sx = side === "left" ? -1 : 1;
    const wallX = sx * hw;
    const starts: number[] = !L.doorSides || L.doorSides.includes(side) ? L.doorZ[side] : [];
    const gaps: [number, number][] = [];
    let cursor = nearAt(wallX);
    for (const z0 of starts) {
      gaps.push([cursor, z0 - 0.09]);
      cursor = z0 + L.doorWidth + 0.09;
    }
    gaps.push([cursor, zb]);
    for (const [a, b] of gaps) {
      if (b - a < 0.05) continue;
      // skirting (two lines) and dado rail
      mid += stroke(r, P(wallX, 0.14, a), P(wallX, 0.14, b), { wobble: 1 });
      mid += stroke(r, P(wallX, 0.95, a), P(wallX, 0.95, b), { wobble: 1.2 });
      light += stroke(r, P(wallX, 1.0, a), P(wallX, 1.0, b), { wobble: 1 });
    }
    // picture frames in the wider wall gaps
    for (const [a, b] of gaps) {
      const span = b - a;
      if (span < 0.3 || a > zb - 0.3) continue;
      const fw = Math.min(0.55, span * 0.55);
      const z0 = a + (span - fw) / 2;
      const z1 = z0 + fw;
      const y0 = 1.3;
      const y1 = y0 + Math.min(0.75, fw * 1.25);
      const frame: Pt[] = [P(wallX, y0, z0), P(wallX, y0, z1), P(wallX, y1, z1), P(wallX, y1, z0)];
      heavy += poly(r, frame, { wobble: 0.8, overshoot: 3 });
      const m = 0.06;
      const inner: Pt[] = [P(wallX, y0 + m, z0 + m), P(wallX, y0 + m, z1 - m), P(wallX, y1 - m, z1 - m), P(wallX, y1 - m, z0 + m)];
      light += poly(r, inner, { wobble: 0.6, overshoot: 1 });
      addHatch(inner, sx < 0 ? 35 : 145, 5, "light");
      frameShapes.push({ side, frame, inner });
    }

    starts.forEach((z0, depth) => {
      const room = rooms.find((x) => x.side === side && x.depth === depth)!;
      const z1 = z0 + L.doorWidth;
      const dh = L.doorHeight;
      const trim = 0.09;
      const recess = 0.1;
      const inX = sx * (hw + recess);
      const geom: DoorGeom = { sx: sx as -1 | 1, wallX, inX, z0, z1, dh };
      const dHatches: Hatch[] = [];
      const dHatch = (clip: Pt[], angle: number, gap: number, tone: Hatch["tone"]) => {
        dHatches.push({ id: `${L.id}-${room.slug}-h${dHatches.length}`, clip, d: hatch(r, clip, angle, gap), tone });
      };
      let dHeavy = "";
      let dMid = "";
      // casing
      const casing: Pt[] = [P(wallX, 0, z0 - trim), P(wallX, dh + trim, z0 - trim), P(wallX, dh + trim, z1 + trim), P(wallX, 0, z1 + trim)];
      dHeavy += poly(r, casing, { wobble: 1, overshoot: 4 }, false);
      const opening: Pt[] = [P(wallX, 0, z0), P(wallX, dh, z0), P(wallX, dh, z1), P(wallX, 0, z1)];
      dHeavy += poly(r, opening, { wobble: 0.8, overshoot: 3 }, false);
      // the recess: far jamb and head face us, the threshold is seen from above
      const jamb: Pt[] = [P(wallX, 0, z1), P(inX, 0, z1), P(inX, dh, z1), P(wallX, dh, z1)];
      const head: Pt[] = [P(wallX, dh, z0), P(wallX, dh, z1), P(inX, dh, z1), P(inX, dh, z0)];
      const sill: Pt[] = [P(wallX, 0, z0), P(wallX, 0, z1), P(inX, 0, z1), P(inX, 0, z0)];
      dMid += poly(r, jamb, { wobble: 0.6, overshoot: 2 });
      dHatch(jamb, 90, 3.5, "dark");
      dHatch(head, 20, 4, "mid");
      const interior: Pt[] = [P(inX, 0, z0), P(inX, dh, z0), P(inX, dh, z1), P(inX, 0, z1)];
      const spill: Pt[] = [P(wallX, 0, z0), P(wallX, 0, z1), P(sx * (hw - 0.95), 0, z1 + 0.15), P(sx * (hw - 0.95), 0, z0 - 0.35)];
      const zc0 = (z0 + z1) / 2;
      const arrow = [
        stroke(r, P(sx * (hw - 1.05), 0, zc0), P(sx * (hw - 0.3), 0, zc0), { wobble: 1, overshoot: 0 }),
        stroke(r, P(sx * (hw - 0.3), 0, zc0), P(sx * (hw - 0.55), 0, zc0 - 0.2), { wobble: 0.6, overshoot: 0 }),
        stroke(r, P(sx * (hw - 0.3), 0, zc0), P(sx * (hw - 0.55), 0, zc0 + 0.2), { wobble: 0.6, overshoot: 0 }),
      ];
      doors.push({
        room,
        geom,
        centre: P((wallX + inX) / 2, dh / 2, zc0),
        opening,
        interior,
        spill,
        surfaces: [jamb, head, sill],
        casing,
        hatches: dHatches,
        heavy: dHeavy,
        mid: dMid,
        arrow,
        leaf: leafShape(cam, geom, 0),
      });
      // soft shadow on the floor in front of the door
      const shade: Pt[] = [P(wallX, 0, z0), P(wallX, 0, z1), P(sx * (hw - 0.35), 0, z1 - 0.05), P(sx * (hw - 0.35), 0, z0 + 0.1)];
      addHatch(shade, sx < 0 ? 150 : 30, 5, "mid");

      // hanging sign
      const centre = L.sign[side][depth];
      const scale = L.signScale[depth];
      const w = Math.max(120, room.label.length * 15 + 44) * scale;
      const h = 46 * scale;
      const zc = (z0 + z1) / 2;
      const stringTop = L.stringsToTop ? -20 : Math.min(centre[1] - h / 2 - 8, L.vp[1] - (L.focal * (H - L.eye)) / zc);
      const bx = centre[0] - w / 2;
      const by = centre[1] - h / 2;
      const board = poly(r, [
        [bx, by],
        [bx + w, by],
        [bx + w, by + h],
        [bx, by + h],
      ], { wobble: 0.9, overshoot: 4 });
      const strings =
        stroke(r, [bx + 14 * scale, by], [bx + 14 * scale, stringTop], { wobble: 0.4, overshoot: 0 }) +
        stroke(r, [bx + w - 14 * scale, by], [bx + w - 14 * scale, stringTop], { wobble: 0.4, overshoot: 0 });
      const doorMid = P(wallX, dh / 2, zc);
      signs.push({ room, centre, scale, stringTop, board, strings, width: w, height: h, doorCentre: doorMid, door: opening, noteAt: P(wallX, dh + 0.3, zc) });
    });
  }

  // --- colour regions -------------------------------------------------------
  const sill: Pt[] = [P(-wx - 0.08, 0.78, zb), P(wx + 0.08, 0.78, zb), P(wx + 0.08, 0.85, zb), P(-wx - 0.08, 0.85, zb)];
  const floor: Pt[] = [P(-hw, 0, nearAt(-hw)), P(hw, 0, nearAt(hw)), P(hw, 0, zb), P(-hw, 0, zb)];
  const ceiling: Pt[] = [P(-hw, H, nearAt(-hw)), P(hw, H, nearAt(hw)), P(hw, H, zb), P(-hw, H, zb)];
  const wall = (sx: number): Pt[] => [P(sx * hw, 0, nearAt(sx * hw)), P(sx * hw, 0, zb), P(sx * hw, H, zb), P(sx * hw, H, nearAt(sx * hw))];
  const casings = (side: "left" | "right") => doors.filter((d) => d.room.side === side).map((d) => d.casing);
  const shades = lampShapes.map((l) => l.shade);
  const regions: Region[] = [
    {
      id: "floor",
      label: "Floor",
      hit: [floor],
      holes: [rug, potShape],
      paint: [
        { polys: [floor], pigment: "wood", opacity: 0.5 },
        { polys: [floor], pigment: "pool", opacity: 1 },
      ],
    },
    {
      id: "ceiling",
      label: "Ceiling and beams",
      hit: [ceiling],
      holes: shades,
      paint: [
        { polys: [ceiling], pigment: "sun", opacity: 0.38 },
        { polys: beamFaces, pigment: "wood", opacity: 0.8 },
      ],
    },
    ...(["left", "right"] as const).map((side): Region => {
      const w = wall(side === "left" ? -1 : 1);
      return {
        id: `wall-${side}`,
        label: `${side === "left" ? "Left" : "Right"} wall`,
        hit: [w],
        holes: [...casings(side), ...frameShapes.filter((f) => f.side === side).map((f) => f.frame), ...shades],
        paint: [
          { polys: [w], pigment: "sun", opacity: 0.55 },
          { polys: [w], pigment: "pool", opacity: 0.9 },
        ],
      };
    }),
    {
      id: "end-wall",
      label: "End wall",
      hit: [backWall],
      holes: [win, sill, potShape, ...shades],
      paint: [{ polys: [backWall], pigment: "sun", opacity: 0.72 }],
    },
    {
      id: "rug",
      label: "Runner rug",
      hit: [rug],
      holes: [],
      paint: [{ polys: [rug], pigment: "terracotta", opacity: 0.6 }],
    },
    {
      id: "window",
      label: "Window",
      hit: [win, sill],
      holes: [],
      paint: [
        { polys: [win], pigment: "sun", opacity: 0.85 },
        { polys: [sill], pigment: "wood", opacity: 0.85 },
      ],
    },
    ...frameShapes.map((f, i): Region => ({
      id: `frame-${f.side}-${i}`,
      label: `Picture frame ${i + 1}, ${f.side} wall`,
      hit: [f.frame],
      holes: [],
      paint: [
        { polys: [f.frame], pigment: "wood", opacity: 0.75 },
        { polys: [f.inner], pigment: "white", opacity: 1 },
        { polys: [f.inner], pigment: "terracotta", opacity: 0.42 },
        { polys: [f.inner], pigment: "sun", opacity: 0.45 },
      ],
    })),
    ...lampShapes.map((l, i): Region => ({
      id: `lamp-${i}`,
      label: lampShapes.length > 1 ? `Ceiling lamp ${i + 1}` : "Ceiling lamp",
      hit: [l.shade, [[l.bulb[0] - l.rx, l.bulb[1] - l.ry], [l.bulb[0] + l.rx, l.bulb[1] - l.ry], [l.bulb[0] + l.rx, l.bulb[1] + l.ry], [l.bulb[0] - l.rx, l.bulb[1] + l.ry]]],
      holes: [],
      paint: [{ polys: [l.shade], pigment: "terracotta", opacity: 0.75 }],
      ellipses: [{ c: l.bulb, rx: l.rx * 1.3, ry: l.ry * 1.3, pigment: "sun", opacity: 1 }],
    })),
    {
      id: "plant",
      label: "Potted plant",
      hit: [potShape, plantHull],
      holes: [],
      paint: [{ polys: [potShape], pigment: "terracotta", opacity: 0.8 }],
    },
  ];

  // beam: from the top of the window glass down to the far edge of the floor pool
  const beam: Pt[] = [win[3], win[2], lightPool[2], lightPool[3]];
  return { layout: L, cam, doors, heavy, mid, light, accent, hatches, signs, windowGlow: lightPool, sun: { beam, origin: win[0][1] }, regions, plant };
}
