import type { CSSProperties } from "react";
import { PIGMENT } from "@/components/corridor/colour";
import { TM, timeCase, timeFace, timeGearShade, timeGears, timeHands, timePendulum, timeWorks } from "./time-art";
import styles from "../factory.module.css";

const n1 = (n: number) => Math.round(n * 10) / 10;
const pts = (p: [number, number][]) => p.map((q) => `${n1(q[0])},${n1(q[1])}`).join(" ");
const origin = (p: [number, number]) => ({ transformOrigin: `${p[0]}px ${p[1]}px` }) as CSSProperties;

/**
 * E · The Time Machine, as an SVG group in hall coordinates. Used in the hall and,
 * on phones, in its own station. `id` keeps clip-path ids unique per copy; `filter`
 * is the watercolour filter of the SVG it sits in.
 */
export function TimeMachine({ id, filter, awake, open }: { id: string; filter: string; awake?: boolean; open?: boolean }) {
  const c = timeCase;
  return (
    <g className={styles.machine} data-machine-art="time" data-awake={awake || undefined} data-open={open || undefined} style={{ "--i": 7 } as CSSProperties}>
      <defs>
        {[...c.shade, ...timeGearShade].map((s, i) => (
          <clipPath key={i} id={`${id}-c${i}`}>
            <polygon points={pts(s.pts)} />
          </clipPath>
        ))}
      </defs>
      {c.fill.map((q, i) => (
        <polygon key={i} points={pts(q)} className={styles.paper} />
      ))}
      {/* colour: the case in wood, the face in sunlight, the sealed drawers and the lamp in terracotta */}
      <g className={styles.washes} filter={filter}>
        {c.wash.wood.map((q, i) => (
          <polygon key={i} points={pts(q)} fill={PIGMENT.wood} fillOpacity={0.55} className={styles.mWash} />
        ))}
        {c.wash.drawers.map((q, i) => (
          <polygon key={`d${i}`} points={pts(q)} fill={PIGMENT.terracotta} fillOpacity={0.6} className={styles.mWash} />
        ))}
        <circle cx={TM.lamp[0]} cy={TM.lamp[1]} r={9} fill={PIGMENT.terracotta} className={`${styles.mWash} ${styles.tmLamp}`} />
      </g>
      {c.shade.map((s, i) => (
        <path key={i} d={s.d} clipPath={`url(#${id}-c${i})`} className={styles.shade} />
      ))}
      <path d={c.line} pathLength={1} className={styles.line} />
      <path d={c.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />

      {/* the works behind the glazed trunk door */}
      {timeGears.map((g, i) => (
        <g key={i} className={`${styles.spin} ${i ? styles.spinBack : ""}`} style={{ ...origin(g.c), "--spin": `${3 + i * 1.4}s` } as CSSProperties}>
          {i === 0 && <path d={timeGearShade[0].d} clipPath={`url(#${id}-c${c.shade.length})`} className={styles.shade} />}
          <path d={g.d} pathLength={1} className={styles.line} />
        </g>
      ))}
      <g className={styles.swing} style={origin(TM.pend.pivot)} data-pendulum>
        <path d={timePendulum.line} pathLength={1} className={styles.line} />
      </g>

      {/* behind the face: the idea, in a little diagram (seen when the face swings open) */}
      <path d={timeWorks.line} pathLength={1} className={`${styles.line} ${styles.light} ${styles.tmWorks}`} />
      {/* the face is a door, hinged on its left */}
      <g className={styles.tmFace} style={origin(timeFace.hinge)} data-face>
        <circle cx={TM.face.c[0]} cy={TM.face.c[1]} r={TM.face.r} className={styles.paper} />
        <circle cx={TM.face.c[0]} cy={TM.face.c[1]} r={TM.face.r} fill={PIGMENT.sun} fillOpacity={0.9} filter={filter} className={`${styles.mWash} ${styles.blend}`} />
        <path d={timeFace.line} pathLength={1} className={styles.line} />
        <g className={styles.handHour} style={origin(TM.face.c)}>
          <path d={timeHands.hour} className={styles.hand} />
        </g>
        <g className={styles.handMinute} style={origin(TM.face.c)}>
          <path d={timeHands.minute} className={styles.hand} />
        </g>
      </g>
    </g>
  );
}

/** Handwritten callouts that appear beside the clock when you walk up to it (verified facts only). */
export const TIME_NOTES = [
  { x: 1126, y: 262, w: 168, text: "answers & stakes sealed until the unlock time" },
  { x: 1150, y: 338, w: 150, text: "YES or NO: locked once staked" },
  { x: 1160, y: 660, w: 120, text: "Soroban · Stellar testnet" },
];
