import { pageMeta } from "@/data/seo";
import Link from "next/link";
import { projects } from "@/data/projects";
import { achievements, education, POSITIONING, profile } from "@/data/personal";
import styles from "./quick.module.css";

export const metadata = pageMeta({
  title: "Quick view — Arpit Jindal",
  description: POSITIONING,
  path: "/quick",
});

/** Order on this page: the work first, newest and biggest at the top (the same order as /work). */
const ORDER = ["trackza", "rms", "sangam", "wordoo", "prithvinet", "midnight-nft-auction", "timelock", "copilot-cli"];

/**
 * A plain one-page summary for recruiters: who, what, the eight projects, the wins and how to get
 * in touch. No intro, no animation, no sound. Every fact comes from the same data as the rooms.
 */
export default function Quick() {
  const list = ORDER.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);
  const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <header className={styles.head}>
        <p className={styles.kicker}>Quick view</p>
        <h1 className={styles.name}>{profile.name}</h1>
        <p className={styles.position}>{POSITIONING}</p>
        <p className={styles.meta}>
          {education.degree}, {education.school} ({education.years}) · CGPA {education.cgpa} · {profile.location}
        </p>
        <ul className={styles.contact} aria-label="Contact">
          <li>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </li>
          <li>
            <a href={profile.links.linkedin} target="_blank" rel="noopener">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={profile.links.github} target="_blank" rel="noopener">
              GitHub
            </a>
          </li>
          <li>
            <a href={profile.resume} target="_blank" rel="noopener">
              Résumé (PDF)
            </a>
          </li>
        </ul>
      </header>

      <section aria-labelledby="q-projects" className={styles.section}>
        <h2 id="q-projects" className={styles.h2}>
          Projects
        </h2>
        <ol className={styles.projects}>
          {list.map((p) => {
            const live = p.links.find((l) => l.kind === "live");
            const repo = p.links.find((l) => l.kind === "repo");
            return (
              <li key={p.slug} className={styles.project}>
                <div className={styles.pHead}>
                  <h3 className={styles.pName}>{p.fullName ?? p.name}</h3>
                  <span className={styles.pKicker}>
                    {p.kicker} · {p.year}
                  </span>
                </div>
                <p className={styles.pLine}>{p.tagline}</p>
                <p className={styles.pStack}>{p.stack.join(" · ")}</p>
                <p className={styles.pLinks}>
                  <Link href={`/work/${p.slug}`}>Case study</Link>
                  {live && (
                    <a href={live.href} target="_blank" rel="noopener">
                      Live: {host(live.href)}
                    </a>
                  )}
                  {repo ? (
                    <a href={repo.href} target="_blank" rel="noopener">
                      GitHub
                    </a>
                  ) : (
                    <span className={styles.muted}>{p.source === "private" ? "Code is private (client work)" : "No public repository"}</span>
                  )}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="q-wins" className={styles.section}>
        <h2 id="q-wins" className={styles.h2}>
          Achievements
        </h2>
        <ul className={styles.wins}>
          {[...achievements].reverse().map((a) => (
            <li key={a.id}>
              <Link href={`/achievements#${a.id}`} className={styles.winTitle}>
                {a.title}
              </Link>{" "}
              <span className={styles.muted}>
                {a.event}
                {a.date ? `, ${a.date}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className={styles.back}>
        <Link href="/">Walk the illustrated corridor instead →</Link>
      </p>
    </main>
  );
}
