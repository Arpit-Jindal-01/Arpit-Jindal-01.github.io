"use client";

import { useEffect, useRef, useState } from "react";
import { poly, seeded, stroke, ellipse, type Pt } from "@/components/corridor/sketch";
import { hash } from "@/components/work/Sketch";
import { paper } from "@/components/sound/sound";
import { roleTags, type RoleTag } from "@/data/personal";
import styles from "./tags.module.css";

/*
 * The top of the Journey room: Arpit's roles in clubs, fests and teams, as paper tags hanging on a
 * pencil string. Brush the mouse past and they sway (a small spring per tag, run only while one is
 * moving); click or press one and it turns over to show what the role was. Everything is plain
 * HTML buttons, so it works by keyboard and screen reader, and without JavaScript the fronts and
 * backs are both in the page. Reduced motion: no swaying, and a tag turns over without spinning.
 */

const W = 160;
const H = 200;
/** the tag's outline: a luggage tag with the top corners cut off */
const SHAPE: Pt[] = [[26, 2], [W - 26, 2], [W - 2, 26], [W - 2, H - 2], [2, H - 2], [2, 26]];

function Outline({ seed }: { seed: string }) {
  const r = seeded(hash("tag-" + seed));
  const o = { wobble: 1.1, overshoot: 3 };
  const line = poly(r, SHAPE, o) + ellipse(r, [W / 2, 24], 11, 11) + ellipse(r, [W / 2, 24], 6, 6);
  const fill = `M${SHAPE.map((p) => p.join(" ")).join("L")}Z`;
  return (
    <svg className={styles.outline} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={fill} className={styles.card} />
      <circle cx={W / 2} cy={24} r={6} className={styles.hole} />
      <path d={line} className={styles.ink} />
    </svg>
  );
}

/** The string across the top, drawn once in a long thin box and stretched to the row. */
function Rail() {
  const r = seeded(hash("tag-rail"));
  const d = stroke(r, [0, 8], [1000, 6], { wobble: 2.2, overshoot: 0 }) + stroke(r, [0, 10], [1000, 9], { wobble: 1.4, overshoot: 0 });
  return (
    <svg className={styles.rail} viewBox="0 0 1000 16" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={d} className={styles.railInk} />
    </svg>
  );
}

function Tag({ t, i }: { t: RoleTag; i: number }) {
  const [over, setOver] = useState(false);
  return (
    <li className={styles.slot} style={{ "--i": i, "--drop": `${[18, 42, 26, 50, 22, 38][i % 6]}px` } as React.CSSProperties}>
      <div className={styles.swing} data-tag={t.id}>
        <span className={styles.string} aria-hidden="true" />
        <button
          type="button"
          className={styles.tag}
          aria-pressed={over}
          onClick={() => {
            setOver((v) => !v);
            paper(0.6);
            // a turned tag gets a small push, as if a hand flicked it
            document.dispatchEvent(new CustomEvent("c2-tag-flick", { detail: t.id }));
          }}
        >
          <span className={styles.inner}>
            <span className={styles.front}>
              <Outline seed={t.id} />
              <span className={styles.name}>{t.name}</span>
              <span className={styles.role}>{t.role}</span>
              <span className={styles.turn} aria-hidden="true">
                turn over ↻
              </span>
            </span>
            <span className={styles.back}>
              <Outline seed={t.id + "-b"} />
              <span className={styles.backRole}>{t.role}</span>
              <span className={styles.when}>{t.when}</span>
              <span className={styles.body}>{t.body}</span>
            </span>
          </span>
        </button>
      </div>
    </li>
  );
}

export function Tags() {
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const swings = [...el.querySelectorAll<HTMLElement>("[data-tag]")];
    const state = swings.map(() => ({ a: 0, v: 0 }));
    let raf = 0;
    let last = 0;
    let px: number | null = null;

    const frame = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      let moving = false;
      state.forEach((s, k) => {
        // a damped spring back to hanging straight
        s.v += (-38 * s.a - 3.2 * s.v) * dt;
        s.a += s.v * dt;
        if (Math.abs(s.a) < 0.05 && Math.abs(s.v) < 0.05) {
          s.a = 0;
          s.v = 0;
        } else moving = true;
        swings[k].style.transform = `rotate(${s.a.toFixed(2)}deg)`;
      });
      raf = moving ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const dx = px === null ? 0 : e.clientX - px;
      px = e.clientX;
      if (!dx) return;
      swings.forEach((sw, k) => {
        const r = sw.getBoundingClientRect();
        if (e.clientX < r.left - 4 || e.clientX > r.right + 4 || e.clientY < r.top || e.clientY > r.bottom) return;
        // the lower the hand brushes the tag, the harder it swings
        const lever = 0.4 + 0.6 * ((e.clientY - r.top) / r.height);
        state[k].v = Math.max(-90, Math.min(90, state[k].v + dx * 2.4 * lever));
      });
      kick();
    };
    const leave = () => {
      px = null;
    };
    const flick = (e: Event) => {
      const k = swings.findIndex((s) => s.dataset.tag === (e as CustomEvent<string>).detail);
      if (k < 0) return;
      state[k].v += k % 2 ? -40 : 40;
      kick();
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    document.addEventListener("c2-tag-flick", flick);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      document.removeEventListener("c2-tag-flick", flick);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className={styles.tags} aria-labelledby="tags-title">
      <div className={styles.head}>
        <h2 id="tags-title" className={styles.title}>
          Clubs, fests and teams
        </h2>
        <p className={styles.hint}>Brush past the tags, or click one to turn it over.</p>
      </div>
      <div className={styles.scroller}>
        <div className={styles.line}>
          <Rail />
          <ul ref={row} className={styles.row}>
            {roleTags.map((t, i) => (
              <Tag key={t.id} t={t} i={i} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
