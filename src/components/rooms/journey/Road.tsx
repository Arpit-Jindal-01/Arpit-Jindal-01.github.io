"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef } from "react";
import { SketchBorder } from "@/components/work/Sketch";
import { journey, type Milestone } from "@/data/personal";
import { scene } from "./scenes";
import styles from "./road.module.css";

/** Chapter cards that interrupt the road, placed before the milestone they open. */
const CHAPTERS: Record<string, { no: string; when: string; title: string }> = {
  iiitnr: { no: "Chapter 1", when: "2025", title: "A new campus and a first internship" },
  jigyasa: { no: "Chapter 2", when: "Early 2026", title: "Quizzes, talks and new stacks" },
  clubs: { no: "Chapter 3", when: "Late 2026", title: "Teams, a hackathon and a first client" },
};

/** Where the road does a loop-the-loop (wide screens only): the run-up to the hackathon. */
const LOOP_BEFORE = "hackbios";

function Scene({ id }: { id: string }) {
  const sc = scene(id);
  return (
    <svg viewBox="0 0 200 150" className={styles.scene} aria-hidden="true" focusable="false">
      {sc.wash && <path d={sc.wash} className={styles.wash} />}
      <path d={sc.line} pathLength={1} className={styles.ink} />
      {sc.text?.map((t) => (
        <text
          key={t.s + t.x}
          x={t.x}
          y={t.y}
          fontSize={t.size}
          textAnchor="middle"
          className={t.hand ? styles.hand : styles.type}
          transform={t.rot ? `rotate(${t.rot} ${t.x} ${t.y})` : undefined}
        >
          {t.s}
        </text>
      ))}
    </svg>
  );
}

function Card({ m }: { m: Milestone }) {
  return (
    <div className={styles.card}>
      <p className={styles.date}>{m.date}</p>
      <p className={styles.kind}>{m.kind}</p>
      <h2 className={styles.title}>{m.title}</h2>
      {m.role && <p className={styles.role}>{m.role}</p>}
      <p className={styles.summary}>{m.summary}</p>
      <ul className={styles.details}>
        {m.details.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {m.href && (
        <Link href={m.href} className={styles.more}>
          {m.href.startsWith("/work/") ? "Open the case study" : m.href === "/achievements" ? "See the certificate" : "Read more"} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

/** The pencil that draws the road, tip at the origin, pointing right. */
function Pencil() {
  return (
    <g className={styles.pencilShape}>
      <path d="M0 0L-16 -6L-16 6Z" className={styles.wood} />
      <path d="M0 0L-6 -2.3L-6 2.3Z" className={styles.lead} />
      <rect x={-70} y={-6} width={54} height={12} className={styles.body} />
      <path d="M-70 -2H-16" className={styles.facet} />
      <rect x={-80} y={-6} width={10} height={12} className={styles.ferrule} />
      <rect x={-92} y={-6} width={12} height={12} rx={4} className={styles.eraser} />
    </g>
  );
}

export function Road() {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const guide = useRef<SVGPathElement>(null);
  const ink = useRef<SVGPathElement>(null);
  const ink2 = useRef<SVGPathElement>(null);
  const pencil = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = wrap.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let len = 0;
    let table: { l: number; y: number }[] = [];
    let raf = 0;
    const stations = () => [...el.querySelectorAll<HTMLElement>("[data-station]")];

    /** Build the road through every milestone marker, from the start stamp to the end sign. */
    const layout = () => {
      // fonts.ready can resolve after the room is gone
      if (!live || !svg.current || !ink.current) return;
      if (!live) return; // a late font or resize callback after leaving the room
      const box = el.getBoundingClientRect();
      const wide = box.width > 760;
      const pts = [...el.querySelectorAll<HTMLElement>("[data-waypoint]")].map((m) => {
        const r = m.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top, loop: m.dataset.waypoint === LOOP_BEFORE };
      });
      let d = `M${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dy = b.y - a.y;
        if (wide && b.loop) {
          // a loop-the-loop on the way into the hackathon
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          d += `C${a.x} ${a.y + dy * 0.3} ${mx + 150} ${my - 40} ${mx + 40} ${my + 70}`;
          d += `S${mx - 130} ${my - 10} ${mx} ${my - 30}`;
          d += `S${b.x} ${b.y - dy * 0.3} ${b.x} ${b.y}`;
        } else {
          d += `C${a.x} ${a.y + dy * 0.55} ${b.x} ${b.y - dy * 0.55} ${b.x} ${b.y}`;
        }
      }
      svg.current!.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      svg.current!.setAttribute("width", String(box.width));
      svg.current!.setAttribute("height", String(box.height));
      for (const p of [guide.current!, ink.current!, ink2.current!]) p.setAttribute("d", d);
      len = ink.current!.getTotalLength();
      ink.current!.style.strokeDasharray = `${len} ${len}`;
      ink2.current!.style.strokeDasharray = `${len} ${len}`;
      // Sample the road about every 24px (each lookup walks the path, so fewer is faster);
      // draw() interpolates between samples.
      table = [];
      const n = Math.min(400, Math.max(60, Math.round(len / 24)));
      for (let i = 0; i <= n; i++) {
        const l = (len * i) / n;
        table.push({ l, y: ink.current!.getPointAtLength(l).y });
      }
      draw();
    };

    /** Ink the road down to the reading line (60% of the way down the screen), with the pencil at its tip. */
    const draw = () => {
      raf = 0;
      if (!len || !live) return;
      const box = el.getBoundingClientRect();
      // at the very bottom of the page the pencil finishes the road
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      const target = reduce || atEnd ? Infinity : window.innerHeight * 0.62 - box.top;
      let l = len;
      if (target !== Infinity) {
        // the first point on the road that reaches the reading line
        const i = table.findIndex((t) => t.y >= target);
        if (i < 0) l = len;
        else if (i === 0) l = 0;
        else {
          const a = table[i - 1];
          const b = table[i];
          l = a.l + ((b.l - a.l) * (target - a.y)) / (b.y - a.y || 1);
        }
      }
      ink.current!.style.strokeDashoffset = String(len - l);
      ink2.current!.style.strokeDashoffset = String(len - l);
      const p = ink.current!.getPointAtLength(l);
      const q = ink.current!.getPointAtLength(Math.max(0, l - 3));
      const ang = (Math.atan2(p.y - q.y, p.x - q.x) * 180) / Math.PI || 90;
      pencil.current!.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${ang})`);
      pencil.current!.style.opacity = l >= len - 1 ? "0" : "1";
      const reachY = reduce ? Infinity : target;
      for (const s of stations()) {
        const r = s.querySelector<HTMLElement>("[data-waypoint]")!.getBoundingClientRect();
        const y = r.top + r.height / 2 - box.top;
        s.toggleAttribute("data-reached", y <= reachY + 1);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    let live = true;
    el.setAttribute("data-armed", "");
    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.fonts?.ready.then(() => layout());
    return () => {
      live = false;
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={wrap} className={styles.road}>
      <svg ref={svg} className={styles.svg} aria-hidden="true" focusable="false">
        <path ref={guide} className={styles.guide} />
        <path ref={ink2} className={styles.ink2} />
        <path ref={ink} className={styles.inkRoad} />
        <g ref={pencil} className={styles.pencil}>
          <Pencil />
        </g>
      </svg>

      <div className={styles.start}>
        <span data-waypoint="start" className={styles.startDot} />
        <p className={styles.stamp}>
          <span>start here</span>
          Raipur · 2025
        </p>
      </div>

      <ol className={styles.list}>
        {journey.map((m, i) => {
          const ch = CHAPTERS[m.id];
          return (
            <Fragment key={m.id}>
              {ch && (
                <li className={styles.chapter} aria-hidden="false">
                  <div className={styles.chapterCard}>
                    <SketchBorder seed={`ch-${m.id}`} className={styles.border} />
                    <span className={styles.chNo}>{ch.no}</span>
                    <span className={styles.chWhen}>{ch.when}</span>
                    <span className={styles.chTitle}>{ch.title}</span>
                  </div>
                </li>
              )}
              <li className={styles.station} data-station data-side={i % 2 ? "right" : "left"} style={{ "--i": i } as React.CSSProperties}>
                <div className={styles.sceneCol}>
                  <Scene id={m.id} />
                </div>
                <div className={styles.mid}>
                  <span data-waypoint={m.id} className={styles.marker}>
                    <span className={styles.markerNo}>{String(i + 1).padStart(2, "0")}</span>
                  </span>
                </div>
                <Card m={m} />
              </li>
            </Fragment>
          );
        })}
      </ol>

      <div className={styles.end}>
        <span data-waypoint="end" className={styles.endDot} />
        <div className={styles.sign}>
          <p className={styles.signTitle}>To be continued…</p>
          <p className={styles.signText}>The next page isn&apos;t drawn yet. Got an idea for it?</p>
          <Link href="/contact" className={styles.more}>
            Let&apos;s talk <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
