// Pencil geometry for the door personalities and the doodle easel. Everything is measured from
// the existing drawing (door openings, the end wall, the window), so nothing in it moves.
import type { DoorArt, Region } from "./scene";
import { poly, seeded, stroke, type Pt } from "./sketch";

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const f = (n: number) => n.toFixed(1);

/** The door opening as near/far edges (near = the taller edge, nearer the viewer). */
export function frameOf(d: DoorArt) {
  const xs = d.opening.map((p) => p[0]);
  const nearX = d.room.side === "left" ? Math.min(...xs) : Math.max(...xs);
  const farX = d.room.side === "left" ? Math.max(...xs) : Math.min(...xs);
  const near = d.opening.filter((p) => Math.abs(p[0] - nearX) < 0.5).sort((a, b) => a[1] - b[1]);
  const far = d.opening.filter((p) => Math.abs(p[0] - farX) < 0.5).sort((a, b) => a[1] - b[1]);
  const nearTop = near[0], nearBot = near[near.length - 1], farTop = far[0], farBot = far[far.length - 1];
  const h = nearBot[1] - nearTop[1];
  const w = Math.abs(farX - nearX);
  /** a point on the door plane: u from near (0) to far (1), v from top (0) to bottom (1) */
  const at = (u: number, v: number): Pt => lerp(lerp(nearTop, farTop, u), lerp(nearBot, farBot, u), v);
  return { nearTop, nearBot, farTop, farBot, h, w, at, out: d.room.side === "left" ? -1 : 1 };
}

export type Thumb = { x: number; y: number; w: number; h: number; rot: number; src: string };
export type Icon = { x: number; y: number; s: number; src: string; i: number; gx: number; gy: number };
export type DoorExtras = {
  slug: string;
  inside?: { thumbs?: Thumb[]; desk?: string; deskLight?: Pt[] };
  journey?: { line: string; ticks: { d: string; i: number }[] };
  icons?: Icon[];
  certs?: { frame: string; fill: Pt[]; seal: Pt }[];
  star?: string;
  note?: { box: Pt[]; lines: string; pin: Pt };
  envelope?: { body: Pt[]; flap: string; flapOpen: string; lines: string; dx: number; dy: number };
};

// Real project covers as 128 px thumbnails (public/projects/thumbs, made from the full screenshots:
// the static site has no image optimiser); no staff or salary screens.
const THUMBS = ["/projects/thumbs/trackza-landing.jpg", "/projects/thumbs/nft-auction.jpg", "/projects/thumbs/copilot-terminal-1.jpg"];
const thumbSrc = (s: string) => s;
// Tools listed in the Toolbox room (src/data/workbench.ts).
const TOOLS = ["react", "typescript", "nextjs", "nodejs", "python"];

export function doorExtras(d: DoorArt, seed: number): DoorExtras {
  const r = seeded(seed);
  const F = frameOf(d);
  const slug = d.room.slug;
  const o: DoorExtras = { slug };

  if (slug === "work") {
    // project thumbnails glimpsed inside the room, through the gap of the ajar door
    const tw = F.w * 0.34;
    o.inside = {
      thumbs: [0.24, 0.45, 0.66].map((v, i) => {
        const [x, y] = F.at(0.8, v);
        return { x, y, w: tw, h: tw * 0.7, rot: [-4, 3, -2][i], src: thumbSrc(THUMBS[i]) };
      }),
    };
  }

  if (slug === "about") {
    // a desk, a lamp and a chair back inside the room, in pencil
    const top = F.at(0.8, 0.64), left = F.at(0.64, 0.64), right = F.at(0.96, 0.64);
    const legL = F.at(0.67, 0.9), legR = F.at(0.93, 0.9);
    const s = F.h;
    let p = stroke(r, left, right, { wobble: 0.6, overshoot: 2 });
    p += stroke(r, [left[0] + 2, left[1]], [legL[0], legL[1]], { wobble: 0.5 });
    p += stroke(r, [right[0] - 2, right[1]], [legR[0], legR[1]], { wobble: 0.5 });
    // lamp: base, arm, shade
    const base: Pt = [top[0] + s * 0.03, top[1]];
    const elbow: Pt = [base[0] - s * 0.02, base[1] - s * 0.09];
    const head: Pt = [elbow[0] + s * 0.04, elbow[1] - s * 0.04];
    p += stroke(r, [base[0] - s * 0.012, base[1]], [base[0] + s * 0.012, base[1]], { wobble: 0.3 });
    p += stroke(r, base, elbow, { wobble: 0.4 }) + stroke(r, elbow, head, { wobble: 0.4 });
    p += poly(r, [[head[0] - s * 0.02, head[1]], [head[0] + s * 0.025, head[1] - s * 0.012], [head[0] + s * 0.03, head[1] + s * 0.02], [head[0] - s * 0.01, head[1] + s * 0.025]], { wobble: 0.3 });
    // a book on the desk
    p += poly(r, [[top[0] - s * 0.06, top[1]], [top[0] - s * 0.015, top[1]], [top[0] - s * 0.015, top[1] - s * 0.015], [top[0] - s * 0.06, top[1] - s * 0.015]], { wobble: 0.3 });
    // chair back
    const ch = F.at(0.72, 0.72);
    p += stroke(r, ch, [ch[0], ch[1] + s * 0.2], { wobble: 0.5 }) + stroke(r, [ch[0], ch[1]], [ch[0] + s * 0.05, ch[1] - s * 0.02], { wobble: 0.4 });
    o.inside = { desk: p, deskLight: [[head[0] + s * 0.03, head[1] + s * 0.02], [head[0] - s * 0.01, head[1] + s * 0.025], [top[0] - s * 0.08, top[1]], [top[0] + s * 0.09, top[1]]] };
  }

  if (slug === "journey") {
    // a timeline drawn up the wall beside the door frame, with milestone marks
    const off = F.w * 0.16 * F.out;
    const a = F.at(0, 0.97), b = F.at(0, 0.05);
    const A: Pt = [a[0] + off, a[1]], B: Pt = [b[0] + off, b[1]];
    o.journey = {
      line: stroke(r, A, B, { wobble: 0.8, overshoot: 0 }),
      ticks: [0.12, 0.33, 0.55, 0.77, 0.95].map((t, i) => {
        const p = lerp(A, B, t);
        const len = F.w * 0.13;
        return { i, d: stroke(r, [p[0] - len, p[1]], [p[0] + len, p[1]], { wobble: 0.3, overshoot: 0 }) + `M${f(p[0])} ${f(p[1] - len * 0.6)}l0.01 0` };
      }),
    };
  }

  if (slug === "toolbox") {
    // logos of tools from the Toolbox room, in a loose column on the open wall beside the door
    // (the wall above it is under the Contact sign); on click they gather at the door
    const s = F.h * 0.056;
    const target = F.at(0.18, 0.4);
    o.icons = TOOLS.map((t, i) => {
      const p = F.at(0, 0.12 + i * 0.13);
      const x = p[0] + F.out * (F.w * 0.24 + (i % 2 ? F.w * 0.06 : 0));
      const y = p[1];
      return { x, y, s, src: `/logos/${t}.svg`, i, gx: (target[0] - x) * 0.8, gy: (target[1] - y) * 0.8 };
    });
  }

  if (slug === "achievements") {
    // two small certificate frames on the wall above the door, and a pencil star
    const fh = F.h * 0.065, fw = F.w * 0.36;
    o.certs = [0.24, 0.72].map((u) => {
      const p = F.at(u, 0);
      const cx = p[0], cy = p[1] - F.h * 0.06;
      const box: Pt[] = [[cx - fw / 2, cy - fh / 2], [cx + fw / 2, cy - fh / 2], [cx + fw / 2, cy + fh / 2], [cx - fw / 2, cy + fh / 2]];
      const inner: Pt[] = box.map(([x, y]) => [x + (x < cx ? 1.6 : -1.6), y + (y < cy ? 1.6 : -1.6)]);
      return { frame: poly(r, box, { wobble: 0.3, overshoot: 1 }) + poly(r, inner, { wobble: 0.2 }), fill: inner, seal: [cx + fw * 0.22, cy + fh * 0.18] };
    });
    const sp = F.at(1.25, 0);
    const c: Pt = [sp[0] + F.w * 0.1 * -F.out, sp[1] - F.h * 0.06];
    const R = F.h * 0.028;
    const star: Pt[] = Array.from({ length: 10 }, (_, k) => {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 ? R * 0.45 : R;
      return [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr];
    });
    o.star = poly(r, star, { wobble: 0.2, overshoot: 0 });
  }

  if (slug === "contact") {
    // a paper note pinned above the door, and an envelope slipped under it
    const p = F.at(0.5, 0);
    const nw = F.w * 0.42, nh = F.h * 0.07;
    const cx = p[0], cy = p[1] - F.h * 0.075;
    const box: Pt[] = [[cx - nw / 2, cy - nh / 2], [cx + nw / 2, cy - nh / 2 + 1], [cx + nw / 2 - 0.5, cy + nh / 2], [cx - nw / 2 + 0.5, cy + nh / 2 - 0.6]];
    let lines = "";
    for (let k = 1; k <= 3; k++) lines += stroke(r, [cx - nw * 0.32, cy - nh / 2 + (nh * k) / 4.2], [cx + nw * (k === 3 ? 0.05 : 0.3), cy - nh / 2 + (nh * k) / 4.2], { wobble: 0.3, overshoot: 0 });
    o.note = { box, lines, pin: [cx, cy - nh / 2 + 1.2] };
    // envelope on the floor at the threshold
    const sill = F.at(0.55, 1);
    const ew = F.h * 0.1, eh = F.h * 0.042;
    const ex = sill[0] + F.out * -F.w * 0.25, ey = sill[1] + F.h * 0.02;
    const body: Pt[] = [[ex - ew / 2, ey - eh / 2], [ex + ew / 2, ey - eh / 2], [ex + ew / 2, ey + eh / 2], [ex - ew / 2, ey + eh / 2]];
    o.envelope = {
      body,
      flap: `M${f(ex - ew / 2)} ${f(ey - eh / 2)}L${f(ex)} ${f(ey + eh * 0.12)}L${f(ex + ew / 2)} ${f(ey - eh / 2)}`,
      flapOpen: `M${f(ex - ew / 2)} ${f(ey - eh / 2)}L${f(ex)} ${f(ey - eh * 1.25)}L${f(ex + ew / 2)} ${f(ey - eh / 2)}`,
      lines: stroke(r, [ex - ew * 0.3, ey + eh * 0.22], [ex + ew * 0.05, ey + eh * 0.22], { wobble: 0.2, overshoot: 0 }),
      dx: -F.out * F.h * 0.05,
      dy: F.h * 0.015,
    };
  }
  return o;
}

/** A sketching easel on the floor at the left of the end wall, mirroring the plant on the right. */
export function easel(regions: Region[], seed: number) {
  const r = seeded(seed);
  const wall = regions.find((g) => g.id === "end-wall")!.hit[0];
  const win = regions.find((g) => g.id === "window")!.hit[0];
  const x0 = Math.min(...wall.map((p) => p[0]));
  const floor = Math.max(...wall.map((p) => p[1]));
  const wx = Math.min(...win.map((p) => p[0]));
  const winTop = Math.min(...win.map((p) => p[1]));
  const span = wx - x0;
  const cx = x0 + span * 0.5;
  const bw = span * 0.72, bh = bw * 0.78;
  const boardTop = winTop + (floor - winTop) * 0.2;
  const board: Pt[] = [[cx - bw / 2, boardTop], [cx + bw / 2, boardTop], [cx + bw / 2, boardTop + bh], [cx - bw / 2, boardTop + bh]];
  const ledgeY = boardTop + bh + bh * 0.04;
  const footY = floor + (floor - winTop) * 0.06;
  const legs =
    stroke(r, [cx - bw * 0.1, boardTop - bh * 0.12], [cx - bw * 0.42, footY], { wobble: 0.6, overshoot: 2 }) +
    stroke(r, [cx + bw * 0.1, boardTop - bh * 0.12], [cx + bw * 0.42, footY], { wobble: 0.6, overshoot: 2 }) +
    stroke(r, [cx, boardTop - bh * 0.14], [cx + bw * 0.04, footY - bh * 0.12], { wobble: 0.5 });
  const ledge = stroke(r, [cx - bw * 0.56, ledgeY], [cx + bw * 0.56, ledgeY], { wobble: 0.4, overshoot: 2 }) + stroke(r, [cx - bw * 0.56, ledgeY + 2.4], [cx + bw * 0.56, ledgeY + 2.4], { wobble: 0.4 });
  const frame = poly(r, board, { wobble: 0.6, overshoot: 2 });
  const clip: Pt = [cx, boardTop - 1];
  const clipD = poly(r, [[clip[0] - bw * 0.1, clip[1] - 3], [clip[0] + bw * 0.1, clip[1] - 3], [clip[0] + bw * 0.1, clip[1] + 3], [clip[0] - bw * 0.1, clip[1] + 3]], { wobble: 0.2 });
  // a pencil resting on the ledge
  const pencil = stroke(r, [cx - bw * 0.42, ledgeY - 1.6], [cx - bw * 0.02, ledgeY - 1.6], { wobble: 0.2, overshoot: 0 });
  const hit: Pt[] = [[cx - bw * 0.62, boardTop - bh * 0.2], [cx + bw * 0.62, boardTop - bh * 0.2], [cx + bw * 0.62, footY + 2], [cx - bw * 0.62, footY + 2]];
  return { board, inner: board.map(([x, y]): Pt => [x + (x < cx ? 2 : -2), y + (y < boardTop + bh / 2 ? 2 : -2)]), legs, ledge, frame, clipD, pencil, hit, note: [cx, footY + bh * 0.42] as Pt, cx, size: bw };
}
