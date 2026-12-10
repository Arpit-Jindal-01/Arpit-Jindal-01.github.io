import type { CSSProperties } from "react";
import { PIGMENT } from "@/components/corridor/colour";
import { ellipse, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { curve, rect, scribble } from "@/components/rooms/draw";
import styles from "../factory.module.css";
import { MachineGroup, Paper, Shades, Wash, box, gear, origin, shader, type ArtProps, type Note } from "./kit";

/**
 * A · THE LANGUAGE MACHINE (Wordoo / READLE): an oversized open book on a lectern, fed by
 * a hopper of letter tiles. Awake, the tiles drop out of the hopper and settle on the page
 * as a word, while two Hindi letters drift over the other page (Wordoo has English and
 * Hindi language packs). Inspected, the letters line up into a little plan of the app:
 * screening first, then the games, then the parent report.
 */

const r = seeded(7781);
const L = { wobble: 0.9, overshoot: 3 };
const fine = { wobble: 0.5, overshoot: 1.2 };
const tiny = { wobble: 0.3, overshoot: 0.5 };
const sh = shader(r);

const SPINE = 318;
const leftPage: Pt[] = [
  [202, 602],
  [SPINE, 586],
  [SPINE, 640],
  [198, 652],
];
const rightPage: Pt[] = [
  [SPINE, 586],
  [434, 602],
  [438, 652],
  [SPINE, 640],
];
const hopper: Pt[] = [
  [272, 488],
  [364, 488],
  [328, 540],
  [308, 540],
];
const lecternTop: Pt[] = [
  [214, 652],
  [424, 652],
  [412, 668],
  [226, 668],
];

const art = (() => {
  let line = "";
  let heavy = "";
  // lectern: a slanted top on a column and a cross foot
  heavy += poly(r, lecternTop, L);
  line += stroke(r, [300, 668], [304, 742], L) + stroke(r, [336, 668], [332, 742], L);
  line += poly(r, [[252, 742], [384, 742], [394, 758], [242, 758]], fine);
  // the book: two pages and their curl, with lines of text
  heavy += poly(r, leftPage, L) + poly(r, rightPage, L);
  line += curve([202, 602], [258, 588], [SPINE, 586]) + curve([SPINE, 586], [378, 588], [434, 602]);
  line += stroke(r, [198, 652], [196, 658], fine) + stroke(r, [438, 652], [440, 658], fine) + stroke(r, [196, 658], [SPINE, 646], fine) + stroke(r, [SPINE, 646], [440, 658], fine);
  for (let k = 0; k < 4; k++) line += scribble(r, 214, 612 + k * 9 - k * 0.8, 88) + scribble(r, 330, 604 + k * 9 + k * 0.8, 92);
  // the hopper on two rods, with a spout over the book
  line += stroke(r, [246, 652], [250, 472], fine) + stroke(r, [390, 652], [386, 472], fine) + stroke(r, [246, 478], [390, 478], fine);
  heavy += poly(r, hopper, L);
  line += ellipse(r, [318, 488], 46, 8);
  line += rect(r, 308, 540, 20, 14, fine);
  // a sorting comb under the spout, and a little crank wheel
  for (let x = 300; x <= 336; x += 9) line += stroke(r, [x, 556], [x, 566], tiny);
  line += stroke(r, [296, 566], [340, 566], tiny);
  const crank = gear(r, [392, 520], 15, 8);
  line += stroke(r, [390, 520], [404, 540], tiny) + ellipse(r, [405, 542], 3, 3);
  const shade = [sh([[SPINE - 4, 588], [SPINE + 4, 588], [SPINE + 4, 640], [SPINE - 4, 640]], 90, 2), sh(hopper, 60, 4), sh(lecternTop, 10, 4), sh(box(300, 668, 34, 74), 85, 4)];
  const fill = [leftPage, rightPage, lecternTop, hopper, box(300, 668, 34, 74), [[252, 742], [384, 742], [394, 758], [242, 758]] as Pt[]];
  return { line, heavy, shade, fill, crank };
})();

/** Letter tiles: where they wait in the hopper, where they land on the page, and in the plan. */
const TILES = [
  { ch: "R", rest: [286, 476], page: [336, 616], plan: [214, 606] },
  { ch: "E", rest: [306, 470], page: [358, 618], plan: [234, 604] },
  { ch: "A", rest: [326, 474], page: [380, 620], plan: [254, 602] },
  { ch: "D", rest: [346, 470], page: [402, 622], plan: [274, 600] },
] as const;
const HINDI = [
  { ch: "अ", at: [236, 580] },
  { ch: "क", at: [276, 572] },
] as const;

export function LanguageMachine({ id, filter, awake, open }: ArtProps) {
  return (
    <MachineGroup name="language" awake={awake} open={open}>
      <Paper list={art.fill} />
      <Wash
        filter={filter}
        list={[
          { pts: leftPage, fill: PIGMENT.sun, opacity: 0.9 },
          { pts: rightPage, fill: PIGMENT.sun, opacity: 0.9 },
          { pts: lecternTop, fill: PIGMENT.wood },
          { pts: box(300, 668, 34, 74), fill: PIGMENT.wood },
          { pts: hopper, fill: PIGMENT.terracotta, opacity: 0.55 },
        ]}
      />
      <Shades id={id} list={art.shade} />
      <path d={art.line} pathLength={1} className={styles.line} />
      <path d={art.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
      <g className={styles.spin} style={{ ...origin(art.crank.c), "--spin": "3s" } as CSSProperties}>
        <path d={art.crank.d} pathLength={1} className={styles.line} />
      </g>
      {/* the plan the letters make when you inspect the machine */}
      <g className={styles.openOnly}>
        <text x={206} y={578} className={styles.svgNote}>
          screening → games → report
        </text>
      </g>
      {TILES.map((t, i) => (
        <g
          key={t.ch}
          className={styles.tile}
          style={
            {
              "--rx": `${t.rest[0]}px`,
              "--ry": `${t.rest[1]}px`,
              "--px": `${t.page[0]}px`,
              "--py": `${t.page[1]}px`,
              "--qx": `${t.plan[0]}px`,
              "--qy": `${t.plan[1]}px`,
              "--k": i,
            } as CSSProperties
          }
        >
          <rect x={-8} y={-9} width={16} height={18} rx={2} className={styles.tileFace} />
          <text x={0} y={4.5} textAnchor="middle" className={styles.tileText}>
            {t.ch}
          </text>
        </g>
      ))}
      {HINDI.map((h, i) => (
        <text key={h.ch} x={h.at[0]} y={h.at[1]} className={styles.drift} style={{ "--k": i } as CSSProperties}>
          {h.ch}
        </text>
      ))}
    </MachineGroup>
  );
}

export const LANGUAGE = {
  focus: [318, 600] as Pt,
  size: 300,
  floor: 758,
  crop: { x: 176, y: 440, w: 280, h: 340 },
  notes: [
    { x: 28, y: 436, w: 160, text: "English & Hindi language packs" },
    { x: 20, y: 500, w: 172, text: "a short screening first, then six mini-games that adapt" },
    { x: 24, y: 580, w: 160, text: "not a diagnostic tool: it never labels a child" },
  ] as Note[],
};
