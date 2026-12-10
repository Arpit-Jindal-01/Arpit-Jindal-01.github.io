import { PIGMENT } from "@/components/corridor/colour";
import { ellipse, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { rect } from "@/components/rooms/draw";
import styles from "../factory.module.css";
import { MachineGroup, Paper, Shades, Wash, box, shader, type ArtProps, type Note } from "./kit";

/**
 * C · THE COMMAND MACHINE (Copilot CLI for Beginners): a teleprinter. A sheet with a
 * plain-English request stands in its roller; awake, a paper tape prints the shell command
 * out of the side (the example from the project), a magnifier reads it over, and the RUN
 * key waits: the human decides. Inspected, the four steps of the workflow appear.
 */

const r = seeded(4410);
const L = { wobble: 0.8, overshoot: 2.5 };
const fine = { wobble: 0.45, overshoot: 1 };
const tiny = { wobble: 0.3, overshoot: 0.4 };
const sh = shader(r);

const front = box(556, 694, 140, 62);
const deck: Pt[] = [
  [566, 672],
  [690, 672],
  [696, 694],
  [556, 694],
];
const side: Pt[] = [
  [696, 694],
  [708, 686],
  [708, 748],
  [696, 756],
];
const sheet: Pt[] = [
  [608, 636],
  [672, 634],
  [674, 664],
  [606, 664],
];
const TAPE = { x0: 462, x1: 556, y: 706, h: 14 };
const RUN: Pt = [676, 722];
const MAG: Pt = [506, 692];

const art = (() => {
  let line = "";
  let heavy = "";
  heavy += poly(r, front, L) + poly(r, deck, L);
  line += poly(r, side, fine);
  // legs to the floor
  line += stroke(r, [566, 756], [566, 762], fine) + stroke(r, [688, 756], [688, 762], fine);
  // keys on the deck
  for (let row = 0; row < 3; row++)
    for (let k = 0; k < 9; k++) line += ellipse(r, [578 + k * 12 + row * 3, 677 + row * 6], 3.6, 1.6);
  // the roller and the sheet standing in it
  line += rect(r, 572, 662, 108, 10, fine) + ellipse(r, [572, 667], 3, 5) + ellipse(r, [680, 667], 3, 5);
  line += poly(r, sheet, fine);
  // the side slot, the tape and its little guide wheel
  line += stroke(r, [556, 704], [556, 722], fine);
  line += stroke(r, [TAPE.x0, TAPE.y], [TAPE.x1, TAPE.y], tiny) + stroke(r, [TAPE.x0, TAPE.y + TAPE.h], [TAPE.x1, TAPE.y + TAPE.h], tiny);
  line += stroke(r, [TAPE.x0, TAPE.y + TAPE.h], [TAPE.x0 - 10, 748], tiny) + stroke(r, [TAPE.x0, TAPE.y], [TAPE.x0 - 22, 744], tiny) + stroke(r, [TAPE.x0 - 22, 744], [TAPE.x0 - 10, 748], tiny);
  // a front panel with a vent, and the RUN key
  for (let k = 0; k < 4; k++) line += stroke(r, [568, 708 + k * 7], [626, 708 + k * 7], tiny);
  heavy += ellipse(r, RUN, 12, 12);
  line += ellipse(r, RUN, 16, 16);
  // the magnifier on its arm, over the tape
  line += stroke(r, [548, 694], [522, 682], fine) + stroke(r, [522, 682], [MAG[0] + 8, MAG[1] - 6], fine);
  heavy += ellipse(r, MAG, 11, 11);
  const shade = [sh(side, 80, 3), sh(box(556, 744, 140, 12), 20, 3)];
  const fill = [front, deck, side, sheet, box(TAPE.x0, TAPE.y, TAPE.x1 - TAPE.x0, TAPE.h)];
  const words = "";
  return { line, heavy, shade, fill, words };
})();

const STEPS = ["describe it", "Copilot suggests", "explain each part", "you decide, then run"];

export function CommandMachine({ id, filter, awake, open }: ArtProps) {
  const t = TAPE;
  return (
    <MachineGroup name="command" awake={awake} open={open}>
      <defs>
        <clipPath id={`${id}-tape`}>
          <rect x={t.x0} y={t.y} width={t.x1 - t.x0} height={t.h} />
        </clipPath>
      </defs>
      <Paper list={art.fill} />
      <Wash
        filter={filter}
        list={[
          { pts: front, fill: PIGMENT.wood },
          { pts: deck, fill: PIGMENT.wood, opacity: 0.45 },
          { pts: side, fill: PIGMENT.wood, opacity: 0.75 },
          { pts: sheet, fill: PIGMENT.sun, opacity: 0.8 },
        ]}
      />
      <Shades id={id} list={art.shade} />
      <path d={art.line} pathLength={1} className={styles.line} />
      <path d={art.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
      {/* the request, in plain English (the project's own example) */}
      <text x={612} y={648} className={styles.svgHand}>
        count number
      </text>
      <text x={612} y={659} className={styles.svgHand}>
        of folders
      </text>
      <path d={art.words} pathLength={1} className={`${styles.line} ${styles.light}`} />
      {/* the command, printed onto the tape */}
      <g clipPath={`url(#${id}-tape)`}>
        <g className={styles.ticker}>
          <text x={t.x1 + 4} y={t.y + 10} className={styles.svgMono}>
            find . -maxdepth 1 -type d | wc -l
          </text>
        </g>
      </g>
      <circle cx={RUN[0]} cy={RUN[1]} r={11} fill={PIGMENT.terracotta} filter={filter} className={`${styles.mWash} ${styles.blink}`} />
      <text x={RUN[0]} y={RUN[1] + 3} textAnchor="middle" className={styles.svgKey}>
        RUN
      </text>
      <g className={styles.bob}>
        <circle cx={MAG[0]} cy={MAG[1]} r={9} fill={PIGMENT.sun} fillOpacity={0.5} className={styles.mWash} />
      </g>
      <g className={styles.openOnly}>
        {STEPS.map((s, i) => (
          <text key={s} x={570} y={546 + i * 15} className={styles.svgNote}>
            {i + 1}. {s}
          </text>
        ))}
      </g>
    </MachineGroup>
  );
}

export const COMMAND = {
  focus: [590, 690] as Pt,
  size: 190,
  floor: 762,
  crop: { x: 440, y: 590, w: 280, h: 186 },
  notes: [
    { x: 330, y: 588, w: 150, text: "plain English in, a shell command out" },
    { x: 322, y: 640, w: 150, text: "Copilot explains every part before anything runs" },
    { x: 340, y: 706, w: 120, text: "you decide, then run" },
  ] as Note[],
};
