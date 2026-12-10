import Link from "next/link";
import { otherWork, projects, type Project } from "@/data/projects";
import { hash } from "./Sketch";
import { Frame } from "./Frame";
import { seeded, stroke } from "@/components/corridor/sketch";
import { WallLife } from "./WallLife";
import styles from "./gallery.module.css";

/** How each picture hangs on the wall (desktop grid columns, rows and mat shape). */
const HANG: Record<string, { cols: number; ratio?: string }> = {
  // each row adds up to 12 columns; a frame without a ratio stretches to its row
  trackza: { cols: 8, ratio: "16 / 10" },
  sangam: { cols: 4 },
  rms: { cols: 4, ratio: "4 / 3" },
  wordoo: { cols: 4, ratio: "4 / 3" },
  prithvinet: { cols: 4, ratio: "4 / 3" },
  "midnight-nft-auction": { cols: 7, ratio: "16 / 10" },
  timelock: { cols: 5 },
  "copilot-cli": { cols: 7, ratio: "16 / 7" },
};

/** The screens that play in a picture when it comes alive: everything but the cover, at most five. */
const liveShots = (p: Project) => p.shots.filter((s) => s.src !== p.cover?.src).slice(0, 5);

/** Nail and two strings above a frame. */
function Hanger({ seed }: { seed: string }) {
  const r = seeded(hash(seed + "-hang"));
  const d = stroke(r, [50, 6], [14, 38], { wobble: 0.8, overshoot: 0 }) + stroke(r, [50, 6], [86, 38], { wobble: 0.8, overshoot: 0 });
  return (
    <svg className={styles.hanger} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={d} vectorEffect="non-scaling-stroke" />
      <circle cx="50" cy="6" r="2.6" />
    </svg>
  );
}

function Piece({ p, i }: { p: Project; i: number }) {
  const hang = HANG[p.slug] ?? { cols: 4, ratio: "4 / 3" };
  const tilt = ((hash(p.slug) % 100) / 100 - 0.5) * 1.6; // ±0.8°
  return (
    <li
      className={styles.piece}
      data-piece={p.slug}
      data-fill={hang.ratio ? undefined : ""}
      style={
        {
          "--cols": hang.cols,
          "--tilt": `${tilt.toFixed(2)}deg`,
          "--i": i,
        } as React.CSSProperties
      }
    >
      <Link href={`/work/${p.slug}`} className={styles.link} aria-describedby={`tag-${p.slug}`}>
        <div className={styles.hung}>
          <Hanger seed={p.slug} />
          <div className={styles.picture} data-picture>
            <Frame
              seed={p.slug}
              shot={p.cover}
              art={p.art}
              ratio={hang.ratio}
              sizes={`(max-width: 760px) 92vw, (max-width: 1100px) 46vw, ${Math.round((hang.cols / 12) * 90)}vw`}
              preload={i === 0}
              decorative
              live={liveShots(p)}
            />
          </div>
        </div>
        <div className={styles.placard}>
          <p className={styles.no}>
            No. {p.index} · {p.year}
          </p>
          <h2 className={styles.name}>{p.name}</h2>
          <p className={styles.meta}>
            {p.kicker} <span aria-hidden="true">·</span> {p.status}
          </p>
          <p className={styles.tag} id={`tag-${p.slug}`}>
            {p.tagline}
          </p>
          <span className={styles.cta} aria-hidden="true">
            read the case study →
          </span>
        </div>
      </Link>
    </li>
  );
}

/** The Work room's wall: every project hung as a framed picture with a museum placard. */
export function Gallery() {
  return (
    <>
      <ol className={styles.wall} aria-label="Projects" data-wall>
        {projects.map((p, i) => (
          <Piece key={p.slug} p={p} i={i} />
        ))}
        <li className={styles.pinned} style={{ "--cols": 5, "--i": projects.length } as React.CSSProperties}>
          <p className={styles.pinNote}>also on the desk</p>
          {otherWork.map((w) => (
            <div key={w.name}>
              <h2 className={styles.pinName}>{w.name}</h2>
              <p className={styles.pinBody}>{w.blurb}</p>
              <p className={styles.meta}>
                {w.stack.join(", ")} <span aria-hidden="true">·</span> {w.year} <span aria-hidden="true">·</span> {w.note}
              </p>
            </div>
          ))}
        </li>
      </ol>
      <WallLife />
    </>
  );
}
