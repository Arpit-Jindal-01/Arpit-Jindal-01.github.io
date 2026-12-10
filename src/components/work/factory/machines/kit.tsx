import type { CSSProperties } from "react";
import { ellipse, hatch, stroke, type Pt, type Rng } from "@/components/corridor/sketch";
import styles from "../factory.module.css";

/** Shared drawing helpers and SVG pieces for the workshop's machines. */

export type Shade = { pts: Pt[]; d: string };
export type Box = { x: number; y: number; w: number; h: number };
export type Note = { x: number; y: number; w: number; text: string };
export type ArtProps = { id: string; filter: string; awake?: boolean; open?: boolean };

export const box = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
export const shader = (r: Rng) => (pts: Pt[], angle: number, gap: number): Shade => ({ pts, d: hatch(r, pts, angle, gap) });

/** A toothed wheel, drawn as one pencil outline with a hub and spokes. */
export function gear(r: Rng, c: Pt, R: number, n: number, spokes = 4) {
  const depth = Math.max(4, R * 0.16);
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
  let d = "";
  for (let i = 0; i < pts.length; i++) d += stroke(r, pts[i], pts[(i + 1) % pts.length], { wobble: 0.2, overshoot: 0.3 });
  d += ellipse(r, c, R * 0.3, R * 0.3) + ellipse(r, c, R * 0.08, R * 0.08);
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * Math.PI * 2 + 0.4;
    d += stroke(r, [c[0] + Math.cos(a) * R * 0.3, c[1] + Math.sin(a) * R * 0.3], [c[0] + Math.cos(a) * R * 0.78, c[1] + Math.sin(a) * R * 0.78], { wobble: 0.3, overshoot: 0.5 });
  }
  return { d, outline: pts, c, r: R };
}

const n1 = (n: number) => Math.round(n * 10) / 10;
export const pts = (p: Pt[]) => p.map((q) => `${n1(q[0])},${n1(q[1])}`).join(" ");
export const origin = (p: Pt) => ({ transformOrigin: `${n1(p[0])}px ${n1(p[1])}px` }) as CSSProperties;

/** Paper behind a machine's solid parts, so lines behind them do not show through. */
export function Paper({ list }: { list: Pt[][] }) {
  return (
    <>
      {list.map((q, i) => (
        <polygon key={i} points={pts(q)} className={styles.paper} />
      ))}
    </>
  );
}

/** Hatching, each clipped to its own shape. */
export function Shades({ id, list }: { id: string; list: Shade[] }) {
  return (
    <>
      <defs>
        {list.map((s, i) => (
          <clipPath key={i} id={`${id}-s${i}`}>
            <polygon points={pts(s.pts)} />
          </clipPath>
        ))}
      </defs>
      {list.map((s, i) => (
        <path key={i} d={s.d} clipPath={`url(#${id}-s${i})`} className={styles.shade} />
      ))}
    </>
  );
}

/** One machine's watercolour regions: hidden until the machine is awake. */
export function Wash({ filter, list }: { filter: string; list: { pts: Pt[]; fill: string; opacity?: number }[] }) {
  return (
    <g className={styles.washes} filter={filter}>
      {list.map((w, i) => (
        <polygon key={i} points={pts(w.pts)} fill={w.fill} fillOpacity={w.opacity ?? 0.6} className={styles.mWash} />
      ))}
    </g>
  );
}

/** The outer group every machine shares: state attributes drive its CSS. */
export function MachineGroup({ name, awake, open, children }: { name: string; awake?: boolean; open?: boolean; children: React.ReactNode }) {
  return (
    <g className={styles.machine} data-machine-art={name} data-awake={awake || undefined} data-open={open || undefined} style={{ "--i": 7 } as CSSProperties}>
      {children}
    </g>
  );
}
