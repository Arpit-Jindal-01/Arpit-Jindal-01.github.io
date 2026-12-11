import Link from "next/link";
import type { Project } from "@/data/projects";
import { projects } from "@/data/projects";
import { RoomArrival } from "@/components/rooms/RoomArrival";
import { Frame } from "./Frame";
import { SketchArrow, SketchBorder } from "./Sketch";
import { ShotViewer } from "./ShotViewer";
import { Showcase } from "./Showcase";
import { Device } from "./Device";
import { deviceFor, isPicture, isPhone } from "./devices";
import Image from "next/image";
import { BackToWorkshop } from "./BackToWorkshop";
import styles from "./case.module.css";

const SOURCE: Record<Project["source"], string> = {
  public: "Public repository",
  private: "Code is private",
  team: "Team repository",
  none: "Client work — no public code",
};

function Section({ id, n, title, children, wide, full }: { id: string; n: string; title: string; children: React.ReactNode; wide?: boolean; full?: boolean }) {
  return (
    <section className={styles.section} aria-labelledby={id} data-wide={wide ? "" : undefined} data-full={full ? "" : undefined}>
      <h2 id={id} className={styles.h2}>
        <span className={styles.n} aria-hidden="true">
          {n}
        </span>
        {title}
      </h2>
      <div className={styles.body}>{children}</div>
    </section>
  );
}

/**
 * The case-study template. Everything comes from the project's data entry;
 * a section with no data is simply left out.
 */
export function CaseStudy({ p }: { p: Project }) {
  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  // the cover is already shown at the top; don't repeat it under Screens
  const screens = p.shots.filter((s) => s.src !== p.cover?.src);
  const look = deviceFor(p);
  const coverIsScreen = !!p.cover && !isPicture(p, p.cover) && !isPhone(p.cover);
  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <RoomArrival slug="work" />
      <nav aria-label="Breadcrumb" className={styles.crumbs}>
        <BackToWorkshop slug={p.slug}>Work room</BackToWorkshop>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{p.name}</span>
      </nav>

      <header className={styles.hero}>
        <p className={styles.kicker}>
          No. {p.index} · {p.kicker}
        </p>
        <h1 className={styles.title}>{p.name}</h1>
        {p.fullName && <p className={styles.fullName}>{p.fullName}</p>}
        <p className={styles.tagline}>{p.tagline}</p>

        <dl className={styles.spec}>
          {[
            ["Year", p.year],
            ["Role", p.role],
            ["Team", p.team],
            ["Status", p.status],
            ["Code", SOURCE[p.source]],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        {p.links.length === 0 && <p className={styles.noLinks}>No public demo or code: {SOURCE[p.source].toLowerCase()}.</p>}
        {p.links.length > 0 && (
          <ul className={styles.links}>
            {p.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className={styles.linkBtn}>
                  <span className={styles.linkKind}>{l.kind === "live" ? "Live" : l.kind === "repo" ? "Code" : "Article"}</span>
                  {l.label}
                  <span aria-hidden="true"> ↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      <div className={styles.cover} data-small={p.cover?.fit === "contain" && p.cover.w < 1000 ? "" : undefined}>
        {coverIsScreen && p.cover && look.kind !== "picture" && look.kind !== "phone" ? (
          <Device kind={look.kind} title={look.title} url={look.url} ratio={p.cover.w / p.cover.h}>
            <Image src={p.cover.src} alt={p.cover.alt} width={p.cover.w} height={p.cover.h} sizes="(max-width: 1100px) 94vw, 1100px" preload loading="eager" />
          </Device>
        ) : (
          <Frame
            seed={`${p.slug}-cover`}
            shot={p.cover}
            art={p.art}
            ratio={p.cover ? (p.cover.h > p.cover.w ? "4 / 3" : p.cover.w / p.cover.h > 2.4 ? "16 / 7" : `${p.cover.w} / ${p.cover.h}`) : "16 / 9"}
            sizes="(max-width: 1100px) 92vw, 1100px"
            preload
          />
        )}
      </div>

      <p className={styles.intro}>{p.intro}</p>

      <div className={styles.trio}>
        {[
          ["The problem", p.problem],
          ["The context", p.context],
          ["The approach", p.solution],
        ].map(([h, t]) => (
          <article key={h} className={styles.card}>
            <SketchBorder seed={`${p.slug}-${h}`} className={styles.cardBorder} double={false} />
            <h2 className={styles.cardH}>{h}</h2>
            <p>{t}</p>
          </article>
        ))}
      </div>

      {p.experience.length > 0 && (
        <Section id="flow" n={num()} title="How it works" wide>
          <ol className={styles.flow} style={{ "--n": Math.min(p.experience.length, 5) } as React.CSSProperties}>
            {p.experience.map((s, k) => (
              <li key={k}>
                <span className={styles.step}>{k + 1}</span>
                <p>{s}</p>
                {k < p.experience.length - 1 && <SketchArrow seed={`${p.slug}-flow-${k}`} className={styles.flowArrow} />}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {p.contribution.length > 0 && (
        <Section id="did" n={num()} title="What I did">
          <ul className={styles.ticks}>
            {p.contribution.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Section>
      )}

      {p.architecture.length > 0 && (
        <Section id="arch" n={num()} title="How it's built" wide>
          <ol className={styles.arch}>
            {p.architecture.map((a, k) => (
              <li key={a.label}>
                <div className={styles.archBox}>
                  <SketchBorder seed={`${p.slug}-arch-${k}`} className={styles.cardBorder} double={false} />
                  <strong>{a.label}</strong>
                  <span>{a.detail}</span>
                </div>
                <SketchArrow seed={`${p.slug}-arch-a-${k}`} className={styles.archArrow} />
              </li>
            ))}
          </ol>
          <ul className={styles.stack} aria-label="Stack">
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Section>
      )}

      {p.features.length > 0 && (
        <Section id="features" n={num()} title="What it does">
          <ul className={styles.ticks}>
            {p.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </Section>
      )}

      {screens.length > 0 && (
        <Section id="screens" n={num()} title={look.kind === "picture" ? "From the world" : "Try the screens"} full>
          {look.kind === "picture" ? <ShotViewer slug={p.slug} shots={screens} /> : <Showcase slug={p.slug} shots={screens} look={look} />}
        </Section>
      )}

      {p.challenges.length > 0 && (
        <Section id="decisions" n={num()} title="Hard parts and decisions" wide>
          <div className={styles.challenges}>
            {p.challenges.map((c) => (
              <article key={c.title} className={styles.challenge}>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </article>
            ))}
          </div>
        </Section>
      )}

      {p.results.length > 0 && (
        <Section id="glance" n={num()} title="At a glance" wide>
          <dl className={styles.results}>
            {p.results.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {p.testimonial && (
        <Section id="client" n={num()} title="From the client">
          {p.testimonial.quote ? (
            <figure className={styles.testimonial}>
              <blockquote>{p.testimonial.quote}</blockquote>
              <figcaption>{p.testimonial.who}</figcaption>
            </figure>
          ) : (
            <figure className={styles.testimonial} data-pending="">
              <blockquote>A few words from the owner of Food Costa will go here, in their own words, once they have written them.</blockquote>
              <figcaption>{p.testimonial.who}</figcaption>
            </figure>
          )}
        </Section>
      )}

      {p.takeaways.length > 0 && (
        <Section id="takeaways" n={num()} title="What I took away">
          <ul className={styles.takeaways}>
            {p.takeaways.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>
      )}

      {p.note && <p className={styles.notePin}>{p.note}</p>}

      <nav className={styles.pager} aria-label="More projects">
        <Link href={`/work/${prev.slug}`} className={styles.pageLink} rel="prev">
          <span className={styles.pageDir}>← Previous</span>
          <span className={styles.pageName}>{prev.name}</span>
        </Link>
        <BackToWorkshop slug={p.slug} className={styles.pageWall}>
          Back to the workshop
        </BackToWorkshop>
        <Link href={`/work/${next.slug}`} className={styles.pageLink} rel="next" data-next="">
          <span className={styles.pageDir}>Next →</span>
          <span className={styles.pageName}>{next.name}</span>
        </Link>
      </nav>
    </main>
  );
}
