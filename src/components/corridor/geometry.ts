/**
 * Pure perspective maths shared by the server-drawn corridor and the client
 * door animations. World: x lateral, y height, z depth from the eye.
 */
export type Pt = [number, number];
export type Cam = { vp: Pt; focal: number; eye: number };
export type DoorGeom = {
  sx: -1 | 1; // which wall: -1 left, 1 right
  wallX: number; // wall plane
  inX: number; // back of the door recess (where the leaf hangs)
  z0: number; // near edge of the opening
  z1: number; // far edge
  dh: number; // door height
};

export function project(c: Cam, x: number, y: number, z: number): Pt {
  return [c.vp[0] + (c.focal * x) / z, c.vp[1] - (c.focal * (y - c.eye)) / z];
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
  const kz = g.z0 + ku * w * co;
  const knob = at(ku, 1.02);
  const knobR: Pt = [(c.focal * 0.035 * Math.max(0.25, co)) / kz, (c.focal * 0.04) / kz];
  return { leaf, panels, knob, knobR };
}

export const pts = (p: Pt[]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
