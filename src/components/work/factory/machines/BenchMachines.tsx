import type { CSSProperties } from "react";
import { PIGMENT } from "@/components/corridor/colour";
import { ellipse, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { rect, scribble } from "@/components/rooms/draw";
import styles from "../factory.module.css";
import { MachineGroup, Paper, Shades, Wash, box, shader, type ArtProps, type Note } from "./kit";

/**
 * The three prototypes on the workbench (F, G, H). Small devices, drawn standing on the
 * bench top; each wakes on its own like the installations do.
 */

const r = seeded(5150);
const fine = { wobble: 0.45, overshoot: 1 };
const tiny = { wobble: 0.3, overshoot: 0.4 };
const L = { wobble: 0.7, overshoot: 2 };
const sh = shader(r);
const TOP = 792;

/** A travelling piece: it loops from (rx, ry) to (px, py) while the machine is awake. */
const travel = (from: Pt, to: Pt, k = 0) =>
  ({ "--rx": `${from[0]}px`, "--ry": `${from[1]}px`, "--px": `${to[0]}px`, "--py": `${to[1]}px`, "--k": k }) as CSSProperties;

/* ---------------- F · THE ORDER BOARD (TrackZa) ---------------- */
const board = box(764, 714, 74, 56);
const orders = (() => {
  let line = "";
  let heavy = poly(r, board, L);
  line += stroke(r, [772, 770], [766, TOP], fine) + stroke(r, [830, 770], [836, TOP], fine);
  // three tickets pinned in a row: every channel ends up as the same order
  for (let k = 0; k < 3; k++) {
    const x = 770 + k * 22;
    line += rect(r, x, 724, 18, 24, tiny) + scribble(r, x + 3, 732, 12) + scribble(r, x + 3, 738, 9);
    heavy += ellipse(r, [x + 9, 724], 1.6, 1.6);
  }
  line += stroke(r, [768, 756], [834, 756], tiny);
  // an envelope (an aggregator email) on the bench beside it
  line += rect(r, 728, 774, 26, 16, tiny) + stroke(r, [728, 774], [741, 784], tiny) + stroke(r, [741, 784], [754, 774], tiny);
  return { line, heavy, shade: [sh(box(764, 762, 74, 8), 20, 2)], fill: [board, box(728, 774, 26, 16)] };
})();

export function OrdersMachine({ id, filter, awake, open }: ArtProps) {
  return (
    <MachineGroup name="orders" awake={awake} open={open}>
      <Paper list={orders.fill} />
      <Wash filter={filter} list={[{ pts: board, fill: PIGMENT.wood, opacity: 0.7 }]} />
      <Shades id={id} list={orders.shade} />
      <path d={orders.line} pathLength={1} className={styles.line} />
      <path d={orders.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
      {/* an order leaves the envelope and joins the board */}
      <g className={styles.loop} style={travel([736, 776], [814, 726])}>
        <rect width={16} height={20} className={styles.paper} />
        <rect width={16} height={20} fill={PIGMENT.sun} fillOpacity={0.9} className={styles.mWash} />
        <path d="M3 7h10M3 12h7" className={`${styles.line} ${styles.light}`} pathLength={1} />
      </g>
      <g className={styles.openOnly}>
        <text x={762} y={704} className={styles.svgNote}>
          one order, every screen
        </text>
      </g>
    </MachineGroup>
  );
}

/* ---------------- G · THE BACK-OFFICE BOX (RMS) ---------------- */
const screen = box(862, 726, 62, 44);
const kb: Pt[] = [
  [860, 772],
  [926, 772],
  [934, 790],
  [852, 790],
];
const ledger = (() => {
  let line = "";
  const heavy = poly(r, screen, L) + poly(r, kb, L);
  line += rect(r, 866, 730, 54, 36, tiny);
  for (let k = 0; k < 4; k++) line += scribble(r, 870, 738 + k * 7, 30 + (k % 2) * 12);
  for (let k = 0; k < 6; k++) line += stroke(r, [862 + k * 11, 778], [868 + k * 11, 778], tiny) + stroke(r, [860 + k * 12, 784], [866 + k * 12, 784], tiny);
  return { line, heavy, shade: [sh(kb, 15, 3)], fill: [screen, kb] };
})();

export function LedgerMachine({ id, filter, awake, open }: ArtProps) {
  return (
    <MachineGroup name="ledger" awake={awake} open={open}>
      <Paper list={ledger.fill} />
      <Wash
        filter={filter}
        list={[
          { pts: box(866, 730, 54, 36), fill: PIGMENT.sun, opacity: 0.9 },
          { pts: kb, fill: PIGMENT.wood, opacity: 0.6 },
          { pts: screen, fill: PIGMENT.wood, opacity: 0.35 },
        ]}
      />
      <Shades id={id} list={ledger.shade} />
      <path d={ledger.line} pathLength={1} className={styles.line} />
      <path d={ledger.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
      {/* a cursor blinking on the screen */}
      <rect x={904} y={757} width={5} height={7} fill="var(--graphite)" className={styles.blink} />
      <g className={styles.openOnly}>
        <text x={850} y={716} className={styles.svgNote}>
          works offline
        </text>
      </g>
    </MachineGroup>
  );
}

/* ---------------- H · THE SEALED BALLOT BOX (Midnight NFT Auction) ---------------- */
const ballotFront = box(954, 742, 58, 48);
const ballotTop: Pt[] = [
  [960, 734],
  [1018, 734],
  [1012, 742],
  [954, 742],
];
const ballot = (() => {
  let line = "";
  const heavy = poly(r, ballotFront, L) + poly(r, ballotTop, L);
  line += stroke(r, [972, 738], [998, 738], { wobble: 0.2, overshoot: 0 });
  line += stroke(r, [1012, 742], [1018, 734], fine) + stroke(r, [1018, 734], [1018, 782], fine) + stroke(r, [1018, 782], [1012, 790], fine);
  // a padlock on the front
  line += rect(r, 977, 760, 12, 10, tiny) + ellipse(r, [983, 758], 4, 5);
  return { line, heavy, shade: [sh([[1012, 742], [1018, 734], [1018, 782], [1012, 790]], 80, 2)], fill: [ballotFront, ballotTop, [[1012, 742], [1018, 734], [1018, 782], [1012, 790]] as Pt[]] };
})();

export function BallotMachine({ id, filter, awake, open }: ArtProps) {
  return (
    <MachineGroup name="ballot" awake={awake} open={open}>
      {/* sealed bids drop into the slot (drawn first: they disappear into the box) */}
      {[0, 1].map((k) => (
        <g key={k} className={styles.loop} style={travel([976 + k * 6, 700], [976 + k * 6, 736], k)}>
          <rect width={20} height={13} className={styles.paper} />
          <rect width={20} height={13} fill={PIGMENT.terracotta} fillOpacity={0.55} className={styles.mWash} />
          <path d="M0 0l10 7l10 -7M0 0h20v13h-20z" className={`${styles.line} ${styles.light}`} pathLength={1} />
        </g>
      ))}
      <Paper list={ballot.fill} />
      <Wash
        filter={filter}
        list={[
          { pts: ballotFront, fill: PIGMENT.wood, opacity: 0.65 },
          { pts: ballotTop, fill: PIGMENT.wood, opacity: 0.4 },
        ]}
      />
      <Shades id={id} list={ballot.shade} />
      <path d={ballot.line} pathLength={1} className={styles.line} />
      <path d={ballot.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
      <g className={styles.openOnly}>
        <text x={950} y={724} className={styles.svgNote}>
          bids stay sealed
        </text>
      </g>
    </MachineGroup>
  );
}

const benchNote = (a: string, b: string): Note[] => [
  { x: 1092, y: 668, w: 150, text: a },
  { x: 1092, y: 724, w: 150, text: b },
];

export const ORDERS = {
  focus: [790, 752] as Pt,
  size: 120,
  floor: TOP,
  crop: { x: 716, y: 690, w: 134, h: 110 },
  notes: benchNote("every channel becomes one standard order", "aggregator emails read every 30 s"),
};
export const LEDGER = {
  focus: [894, 758] as Pt,
  size: 110,
  floor: TOP,
  crop: { x: 838, y: 704, w: 110, h: 96 },
  notes: benchNote("runs offline: all data stays on site", "in daily use since 13 Nov 2026"),
};
export const BALLOT = {
  focus: [986, 756] as Pt,
  size: 110,
  floor: TOP,
  crop: { x: 938, y: 690, w: 96, h: 110 },
  notes: benchNote("sealed bids other bidders can't see", "Compact contracts; the ledger is simulated, not mainnet"),
};
