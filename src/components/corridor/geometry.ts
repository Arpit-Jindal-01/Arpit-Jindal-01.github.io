/**
 * Pure perspective maths shared by the server-drawn corridor and the client
 * door animations. World: x lateral, y height, z depth from the eye.
 */
export type Pt = [number, number];
/** yaw: how far the camera is turned, in radians (negative = towards the left wall). */
export type Cam = { vp: Pt; focal: number; eye: number; yaw?: number };
export type DoorGeom = {
  sx: -1 | 1; // which wall: -1 left, 1 right
  wallX: number; // wall plane
  inX: number; // back of the door recess (where the leaf hangs)
  z0: number; // near edge of the opening
  z1: number; // far edge
  dh: number; // door height
};

/** Depth of a floor-plan point in front of the (possibly turned) camera. */
export function camZ(c: Cam, x: number, z: number) {
  const t = c.yaw ?? 0;
  return x * Math.sin(t) + z * Math.cos(t);
}

export function project(c: Cam, x: number, y: number, z: number): Pt {
  const t = c.yaw ?? 0;
  const xc = x * Math.cos(t) - z * Math.sin(t);
  const zc = camZ(c, x, z);
  return [c.vp[0] + (c.focal * xc) / zc, c.vp[1] - (c.focal * (y - c.eye)) / zc];
}

export const PANELS: [number, number][] = [
  [1.2, 1.95],
  [0.22, 1.0],
];

/**
 * The door leaf, hinged on its near edge, swung `angle` radians into the room
 * (so from the corridor it turns away from you and the lit room shows).
 * 0 = closed. Returns screen polygons for the leaf, its two panels and the knob.
 */
export function leafShape(c: Cam, g: DoorGeom, angle: number) {
  const w = g.z1 - g.z0;
  const s = Math.sin(angle);
  const co = Math.cos(angle);
  const at = (u: number, y: number) => project(c, g.inX + g.sx * u * w * s, y, g.z0 + u * w * co);
  const leaf: Pt[] = [at(0, 0), at(0, g.dh), at(1, g.dh), at(1, 0)];
  const panels = PANELS.map(([y0, y1]) => [at(0.17, y0), at(0.83, y0), at(0.83, y1), at(0.17, y1)] as Pt[]);
  const ku = 1 - 0.1 / w;
  const kz = camZ(c, g.inX + g.sx * ku * w * s, g.z0 + ku * w * co);
  const knob = at(ku, 1.02);
  const knobR: Pt = [(c.focal * 0.035 * Math.max(0.25, co)) / kz, (c.focal * 0.04) / kz];
  // name plaque on the upper panel: an affine map from a PLAQUE_W x PLAQUE_H box onto the leaf
  // (left to right on screen whichever wall the door is on, so the name never reads mirrored)
  // the near jamb hides the start of the leaf (more on far doors): keep the plaque on the part you see
  const hidden = Math.max(0, (g.z0 * (Math.abs(g.inX) / Math.abs(g.wallX) - 1)) / w);
  const u0 = Math.min(0.4, hidden + 0.08);
  const [ua, ub] = g.sx < 0 ? [u0, 0.93] : [0.93, u0];
  const o = at(ua, PLAQUE_Y[1]);
  const ex = at(ub, PLAQUE_Y[1]);
  const ey = at(ua, PLAQUE_Y[0]);
  const plaque = [(ex[0] - o[0]) / PLAQUE_W, (ex[1] - o[1]) / PLAQUE_W, (ey[0] - o[0]) / PLAQUE_H, (ey[1] - o[1]) / PLAQUE_H, o[0], o[1]];
  return { leaf, panels, knob, knobR, plaque };
}

/** The name plaque's own box (its text is laid out in these units) and its height band on the door. */
export const PLAQUE_W = 200;
export const PLAQUE_H = 64;
export const PLAQUE_Y: [number, number] = [1.4, 1.8];
export const matrix = (m: number[]) => `matrix(${m.map((v) => v.toFixed(4)).join(" ")})`;

export const pts = (p: Pt[]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
