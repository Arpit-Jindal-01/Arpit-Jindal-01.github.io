import type { CSSProperties } from "react";
import { PIGMENT } from "@/components/corridor/colour";
import { ellipse, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { curve, rect } from "@/components/rooms/draw";
import styles from "../factory.module.css";
import { MachineGroup, Paper, Shades, Wash, box, shader, type ArtProps, type Note } from "./kit";

/**
 * B · THE CONNECTION MACHINE (Sangam): a miniature campus on a raised table. Little
 * buildings carry signal masts; threads run mast to mast; tiny people stand between.
 * Awake, signals run along the threads, the masts light and the people move. The
 * buildings are an illustration, not a map of the real campus. Inspected, the campus
 * lifts into a plan of the system: the app, its API and Supabase.
 */

const r = seeded(9912);
const L = { wobble: 0.8, overshoot: 2.5 };
const fine = { wobble: 0.45, overshoot: 1 };
const tiny = { wobble: 0.3, overshoot: 0.4 };
const sh = shader(r);

const top: Pt[] = [
  [480, 528],
  [624, 528],
  [638, 556],
  [466, 556],
];
const BUILDINGS = [
  { x: 488, y: 502, w: 26, h: 36, roof: "gable" },
  { x: 528, y: 478, w: 22, h: 58, roof: "flat" },
  { x: 568, y: 496, w: 28, h: 44, roof: "gable" },
  { x: 606, y: 512, w: 16, h: 30, roof: "flat" },
] as const;
export const NODES: Pt[] = [
  [501, 480],
  [539, 458],
  [582, 474],
  [614, 494],
];
const LINKS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 2],
  [1, 3],
];
const PEOPLE: Pt[] = [
  [520, 552],
  [558, 553],
  [600, 552],
];

const art = (() => {
  let line = "";
  let heavy = "";
  heavy += poly(r, top, L);
  line += stroke(r, [466, 556], [466, 564], fine) + stroke(r, [638, 556], [638, 564], fine) + stroke(r, [466, 564], [638, 564], fine);
  for (const x of [478, 624]) line += stroke(r, [x, 564], [x, 606], fine) + stroke(r, [x + 8, 564], [x + 8, 606], fine);
  line += stroke(r, [486, 590], [624, 590], tiny);
  const fills: Pt[][] = [top, box(466, 556, 172, 8), box(478, 564, 8, 42), box(624, 564, 8, 42)];
  const shade = [sh(box(466, 556, 172, 8), 70, 3)];
  const walls: Pt[][] = [];
  for (const b of BUILDINGS) {
    const base = box(b.x, b.y, b.w, b.h);
    line += poly(r, base, fine);
    walls.push(base);
    fills.push(base);
    if (b.roof === "gable") {
      const roof: Pt[] = [
        [b.x - 3, b.y],
        [b.x + b.w / 2, b.y - 12],
        [b.x + b.w + 3, b.y],
      ];
      line += poly(r, roof, fine, false);
      fills.push(roof);
    } else line += stroke(r, [b.x - 2, b.y], [b.x + b.w + 2, b.y], fine);
    // windows
    for (let wy = b.y + 6; wy < b.y + b.h - 8; wy += 9) for (let wx = b.x + 4; wx < b.x + b.w - 5; wx += 8) line += rect(r, wx, wy, 4, 5, tiny);
    shade.push(sh(box(b.x + b.w - 5, b.y, 5, b.h), 90, 2));
  }
  // masts from the roofs to the nodes
  BUILDINGS.forEach((b, i) => (line += stroke(r, [b.x + b.w / 2, b.roof === "gable" ? b.y - 12 : b.y], NODES[i], tiny)));
  let links = "";
  for (const [a, b] of LINKS) links += curve(NODES[a], [(NODES[a][0] + NODES[b][0]) / 2, Math.min(NODES[a][1], NODES[b][1]) - 10], NODES[b]);
  let nodes = "";
  for (const n of NODES) nodes += ellipse(r, n, 4, 4);
  let people = "";
  for (const [x, y] of PEOPLE) people += ellipse(r, [x, y - 13], 2.2, 2.2) + stroke(r, [x, y - 11], [x, y - 5], tiny) + stroke(r, [x, y - 5], [x - 2, y], tiny) + stroke(r, [x, y - 5], [x + 2, y], tiny) + stroke(r, [x - 3, y - 9], [x + 3, y - 9], tiny);
  return { line, heavy, shade, fills, walls, links, nodes, people };
})();

/** The plan of the system it rises into (from the project's architecture). */
const PLAN = [
  { label: "React app", at: [470, 420] as Pt },
  { label: "Express + Socket.IO", at: [520, 392] as Pt },
  { label: "Supabase", at: [588, 420] as Pt },
];

export function ConnectionMachine({ id, filter, awake, open }: ArtProps) {
  return (
    <MachineGroup name="connection" awake={awake} open={open}>
      <Paper list={art.fills} />
      <Wash
        filter={filter}
        list={[
          { pts: top, fill: PIGMENT.wood, opacity: 0.55 },
          ...art.walls.map((w, i) => ({ pts: w, fill: i % 2 ? PIGMENT.sun : PIGMENT.terracotta, opacity: i % 2 ? 0.9 : 0.5 })),
        ]}
      />
      <Shades id={id} list={art.shade} />
      <path d={art.line} pathLength={1} className={styles.line} />
      <path d={art.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
      <path d={art.links} pathLength={1} className={`${styles.line} ${styles.light}`} />
      {/* signals running along the threads */}
      <path d={art.links} pathLength={1} className={styles.signal} />
      <g>
        {NODES.map((n, i) => (
          <circle key={i} cx={n[0]} cy={n[1]} r={5} fill={PIGMENT.terracotta} className={styles.nodeGlow} style={{ "--k": i } as CSSProperties} />
        ))}
      </g>
      <path d={art.nodes} pathLength={1} className={styles.line} />
      <g className={styles.bob}>
        <path d={art.people} pathLength={1} className={styles.line} />
      </g>
      <g className={styles.openOnly}>
        {PLAN.map((p, i) => (
          <text key={i} x={p.at[0]} y={p.at[1]} className={styles.svgNote}>
            {p.label}
          </text>
        ))}
      </g>
    </MachineGroup>
  );
}

export const CONNECTION = {
  focus: [552, 520] as Pt,
  size: 200,
  floor: 606,
  crop: { x: 446, y: 380, w: 210, h: 236 },
  notes: [
    { x: 300, y: 352, w: 168, text: "only verified @iiitnr.edu.in students can join" },
    { x: 300, y: 410, w: 150, text: "feed, dares, matchmaking, real-time chat" },
    { x: 306, y: 460, w: 140, text: "web + Android (a thin Capacitor shell)" },
  ] as Note[],
};
