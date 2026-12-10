import type { CSSProperties } from "react";
import { PIGMENT } from "@/components/corridor/colour";
import { ellipse, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { curve, rect } from "@/components/rooms/draw";
import styles from "../factory.module.css";
import { MachineGroup, Paper, Shades, Wash, box, origin, shader, type ArtProps, type Note } from "./kit";

/**
 * D · THE EARTH MACHINE (PrithviNet): a globe on a stand, a satellite on its arm, and a
 * small tube along the floor from a house (a citizen) to a desk with a flag (the regional
 * officer). Awake, the globe turns, the satellite circles, and a report travels down the
 * tube to the officer. Inspected, the four roles appear around it. No readings are shown:
 * the project is an academic prototype, and its values are not real measurements.
 */

const r = seeded(6627);
const L = { wobble: 0.8, overshoot: 2.5 };
const fine = { wobble: 0.45, overshoot: 1 };
const tiny = { wobble: 0.3, overshoot: 0.4 };
const sh = shader(r);

const G: Pt = [1172, 468];
const R = 50;
const FLOOR = 604;
const base: Pt[] = [
  [1140, 586],
  [1204, 586],
  [1212, 600],
  [1132, 600],
];
const house = { x: 1094, y: 566, w: 24, h: 22 };
const desk = { x: 1226, y: 574, w: 30, h: 14 };
const TUBE: [Pt, Pt, Pt] = [
  [1118, 584],
  [1172, 612],
  [1226, 584],
];

const art = (() => {
  let line = "";
  let heavy = "";
  heavy += ellipse(r, G, R, R);
  // the meridian ring and the stand
  line += curve([G[0] - 8, G[1] - R - 8], [G[0] + R + 22, G[1]], [G[0] - 8, G[1] + R + 8]);
  line += stroke(r, [G[0] - 8, G[1] + R + 8], [G[0], 586], fine) + stroke(r, [G[0] + 6, G[1] + R + 6], [G[0] + 6, 586], fine);
  heavy += poly(r, base, L);
  // the satellite's orbit
  line += ellipse(r, G, R + 20, R + 20);
  // the house and the officer's desk with its flag
  line += rect(r, house.x, house.y, house.w, house.h, fine);
  line += poly(r, [[house.x - 3, house.y], [house.x + house.w / 2, house.y - 12], [house.x + house.w + 3, house.y]], fine, false);
  line += rect(r, house.x + 9, house.y + 10, 6, 12, tiny);
  line += rect(r, desk.x, desk.y, desk.w, desk.h, fine) + stroke(r, [desk.x + 3, desk.y + desk.h], [desk.x + 3, FLOOR - 2], tiny) + stroke(r, [desk.x + desk.w - 3, desk.y + desk.h], [desk.x + desk.w - 3, FLOOR - 2], tiny);
  line += stroke(r, [desk.x + desk.w - 4, desk.y], [desk.x + desk.w - 4, desk.y - 26], tiny);
  // the tube between them
  const tube = curve(...TUBE);
  const shade = [sh(base, 20, 3), sh(box(house.x + house.w - 6, house.y, 6, house.h), 90, 2)];
  const fill = [base, box(house.x, house.y, house.w, house.h), box(desk.x, desk.y, desk.w, desk.h)];
  return { line, heavy, shade, fill, tube };
})();

/** Land, drawn twice side by side so it can slide across the globe as it turns. */
const land = (() => {
  const r2 = seeded(1203);
  let d = "";
  const blobs: [number, number, number, number][] = [
    [-28, -18, 18, 12],
    [6, -26, 14, 9],
    [20, 6, 16, 16],
    [-14, 18, 12, 10],
    [40, -8, 10, 14],
  ];
  for (const off of [0, 2 * R])
    for (const [x, y, w, h] of blobs) d += ellipse(r2, [G[0] + x + off, G[1] + y], w, h);
  for (const off of [0, 2 * R]) for (const k of [-36, -12, 12, 36]) d += curve([G[0] + k + off, G[1] - R], [G[0] + k + off + 10, G[1]], [G[0] + k + off, G[1] + R]);
  return d;
})();

const ROLES: { label: string; at: Pt }[] = [
  { label: "citizen", at: [1080, 548] },
  { label: "regional officer", at: [1190, 620] },
  { label: "officer", at: [1110, 402] },
  { label: "head admin", at: [1200, 398] },
];

export function EarthMachine({ id, filter, awake, open }: ArtProps) {
  return (
    <MachineGroup name="earth" awake={awake} open={open}>
      <defs>
        <clipPath id={`${id}-globe`}>
          <circle cx={G[0]} cy={G[1]} r={R - 1} />
        </clipPath>
      </defs>
      <Paper list={art.fill} />
      <circle cx={G[0]} cy={G[1]} r={R} className={styles.paper} />
      <Wash
        filter={filter}
        list={[
          { pts: base, fill: PIGMENT.wood },
          { pts: box(1094, 566, 24, 22), fill: PIGMENT.terracotta, opacity: 0.5 },
          { pts: box(1226, 574, 30, 14), fill: PIGMENT.wood },
        ]}
      />
      <circle cx={G[0]} cy={G[1]} r={R} fill={PIGMENT.sun} fillOpacity={0.85} filter={filter} className={`${styles.mWash} ${styles.blend}`} />
      <Shades id={id} list={art.shade} />
      <g clipPath={`url(#${id}-globe)`}>
        <g className={styles.turn} style={{ "--dx": `${-2 * R}px` } as CSSProperties}>
          <path d={land} className={`${styles.line} ${styles.light}`} pathLength={1} />
        </g>
      </g>
      <path d={art.line} pathLength={1} className={styles.line} />
      <path d={art.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
      <path d={art.tube} pathLength={1} className={styles.line} />
      <path d={art.tube} pathLength={1} className={styles.signal} />
      {/* the flag on the officer's desk */}
      <polygon points="1252,550 1268,556 1252,562" fill={PIGMENT.terracotta} filter={filter} className={styles.mWash} />
      {/* the satellite */}
      <g className={styles.spin} style={{ ...origin(G), "--spin": "7s" } as CSSProperties}>
        <rect x={G[0] - 5} y={G[1] - R - 25} width={10} height={10} className={styles.paper} />
        <path
          d={`M${G[0] - 5} ${G[1] - R - 25}h10v10h-10zM${G[0] - 17} ${G[1] - R - 22}h12v4h-12zM${G[0] + 5} ${G[1] - R - 22}h12v4h-12z`}
          className={`${styles.line} ${styles.heavy}`}
          pathLength={1}
        />
      </g>
      <g className={styles.openOnly}>
        {ROLES.map((x) => (
          <text key={x.label} x={x.at[0]} y={x.at[1]} className={styles.svgNote}>
            {x.label}
          </text>
        ))}
      </g>
    </MachineGroup>
  );
}

export const EARTH = {
  focus: [1172, 500] as Pt,
  size: 230,
  floor: FLOOR,
  crop: { x: 1070, y: 380, w: 210, h: 236 },
  notes: [
    { x: 936, y: 446, w: 150, text: "four roles, one regional map" },
    { x: 936, y: 498, w: 150, text: "a citizen's report reaches the right regional team" },
    { x: 946, y: 566, w: 130, text: "academic prototype" },
  ] as Note[],
};
