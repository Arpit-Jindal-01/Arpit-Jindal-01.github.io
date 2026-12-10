import Link from "next/link";
import { getProject, otherWork } from "@/data/projects";
import { MACHINES } from "./machines";
import styles from "./index.module.css";

/**
 * The workshop's inventory sheet: every machine and the project it stands for, in one
 * plain list. It is the way through the room for keyboards, screen readers and phones,
 * and a quick overview for everyone else.
 */
export function MachineIndex() {
  const big = MACHINES.filter((m) => m.kind === "installation");
  const small = MACHINES.filter((m) => m.kind === "bench");
  return (
    <section className={styles.sheet} aria-labelledby="machine-index">
      <h2 id="machine-index" className={styles.title}>
        Machine index
      </h2>
      <p className={styles.sub}>Five installations on the floor, three prototypes on the workbench. Each one is a real project.</p>
      <ol className={styles.list} aria-label="Projects">
        {[...big, ...small].map((m) => {
          const p = getProject(m.slug)!;
          return (
            <li key={m.id} className={styles.item} data-index={m.id} data-kind={m.kind}>
              <span className={styles.letter} aria-hidden="true">
                {m.letter}
              </span>
              <div className={styles.body}>
                <p className={styles.machine}>{m.name}</p>
                <h3 className={styles.name}>{p.name}</h3>
                <p className={styles.meta}>
                  {p.kicker} <span aria-hidden="true">·</span> {p.status}
                </p>
                <p className={styles.tagline}>{p.tagline}</p>
              </div>
              <Link href={`/work/${m.slug}`} className={styles.go} aria-label={`Inspect ${m.name}: the ${p.name} case study`}>
                inspect <span aria-hidden="true">→</span>
              </Link>
            </li>
          );
        })}
      </ol>
      {otherWork.map((w) => (
        <div key={w.name} className={styles.other}>
          <p className={styles.machine}>also on the desk</p>
          <h3 className={styles.name}>{w.name}</h3>
          <p className={styles.tagline}>{w.blurb}</p>
          <p className={styles.meta}>
            {w.stack.join(", ")} <span aria-hidden="true">·</span> {w.year} <span aria-hidden="true">·</span> {w.note}
          </p>
        </div>
      ))}
    </section>
  );
}
