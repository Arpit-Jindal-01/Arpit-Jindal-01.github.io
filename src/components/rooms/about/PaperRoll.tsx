"use client";

import gsap from "gsap";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent, type RefObject } from "react";
import { ellipse, seeded, stroke } from "@/components/corridor/sketch";
import { chapters } from "@/data/about-story";
import styles from "./remembers.module.css";

/**
 * THE LIVING TIMELINE: a long roll of drawing paper wound between two spools, with a crank.
 * Chapter names and milestone pins are drawn on the paper. Drag the paper, turn (or click) the crank,
 * or press a chapter or a pin; it snaps to the five notches and the room turns to that chapter.
 * Underneath it is a real tablist, so the keyboard (← → Home End) and screen readers use the same thing.
 */

/** Milestone pins on the paper: verified dates from personal.ts. */
const PINS: Record<number, { label: string; title: string }[]> = {
  2: [
    { label: "2025", title: "Started B.Tech CSE at IIIT Naya Raipur, 2025" },
    { label: "Sep ’26", title: "Joined the Money Matters and Web Development clubs, Sep 2026" },
  ],
  3: [
    { label: "TimeLock", title: "TimeLock Predictions, Nov 2025" },
    { label: "Sangam", title: "Sangam, Apr 2026" },
    { label: "TrackZa", title: "TrackZa, Nov 2026" },
  ],
  4: [
    { label: "SIGMOYD", title: "Internship at SIGMOYD, Oct – Dec 2025" },
    { label: "Jigyasa", title: "Jigyasa, Iris'26, IIM Indore, Jan 2026" },
    { label: "HackBIOS", title: "HackBIOS 3.0 (2K26), Oct 2026" },
    { label: "Food Costa", title: "First client, Food Costa, Nov 2026" },
  ],
};

const ROLLED = "c2-about-rolled";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* the paper's own pencil edges, drawn once in a stretchable 1000×64 box */
const EDGES = (() => {
  const r = seeded(5150);
  let d = stroke(r, [0, 3], [1000, 4], { wobble: 1.2, overshoot: 0 }) + stroke(r, [0, 61], [1000, 60], { wobble: 1.2, overshoot: 0 });
  for (let x = 25; x < 1000; x += 50) d += stroke(r, [x, 4], [x + 1, 10], { wobble: 0.3, overshoot: 0 });
  return d;
})();

function Spool({ side, phase }: { side: "l" | "r"; phase: RefObject<SVGGElement | null> }) {
  const r = seeded(side === "l" ? 51 : 52);
  return (
    <svg viewBox="0 0 40 76" className={styles.spool} aria-hidden="true" focusable="false">
      <path className={styles.spoolBody} d={`M6 10 L6 66 A14 5 0 0 0 34 66 L34 10 Z`} />
      <path className={styles.spoolLine} d={ellipse(r, [20, 10], 14, 5) + stroke(r, [6, 10], [6, 66], { wobble: 0.6, overshoot: 1 }) + stroke(r, [34, 10], [34, 66], { wobble: 0.6, overshoot: 1 }) + `M6 66 A14 5 0 0 0 34 66`} />
      <g ref={phase} className={styles.spoolStripes} />
    </svg>
  );
}

export function PaperRoll({ chapter, go, active }: { chapter: number; go: (n: number) => void; active: boolean }) {
  const win = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const stripesL = useRef<SVGGElement>(null);
  const stripesR = useRef<SVGGElement>(null);
  const crankArm = useRef<SVGGElement>(null);
  const geo = useRef({ seg: 200, x: 0 });
  const drag = useRef<{ mode: "paper" | "crank"; id: number; start: number; x0: number; a0?: number; turned: number; moved: boolean } | null>(null);
  const suppress = useRef(false);

  /** Where the strip sits when chapter n is in the window. */
  const xFor = (n: number) => -(n - 0.5) * geo.current.seg;

  /** Spools and crank turn with the paper. */
  const sync = useCallback((x: number) => {
    geo.current.x = x;
    const turns = -x / geo.current.seg; // one chapter = one turn of the crank
    const draw = (g: SVGGElement | null, k: number) => {
      if (!g) return;
      let d = "";
      for (let i = 0; i < 6; i++) {
        const a = turns * Math.PI * 2 * k + (i * Math.PI) / 3;
        if (Math.cos(a) <= 0) continue;
        const sx = 20 + 14 * Math.sin(a);
        d += `M${sx.toFixed(1)} ${14 + 1} L${sx.toFixed(1)} 64`;
      }
      g.innerHTML = `<path d="${d}" />`;
    };
    draw(stripesL.current, 0.7);
    draw(stripesR.current, 1.3);
    if (crankArm.current) {
      const a = turns * Math.PI * 2;
      const hx = 24 + 18 * Math.cos(a);
      const hy = 26 + 6 * Math.sin(a);
      crankArm.current.innerHTML = `<circle cx="24" cy="26" r="3" /><path d="M24 26 L${hx.toFixed(1)} ${hy.toFixed(1)}" /><path d="M${hx.toFixed(1)} ${hy.toFixed(1)} L${hx.toFixed(1)} ${(hy - 12).toFixed(1)}" /><circle cx="${hx.toFixed(1)}" cy="${(hy - 13).toFixed(1)}" r="4" />`;
    }
  }, []);

  const place = useCallback(
    (x: number, animate: boolean) => {
      const el = strip.current;
      if (!el) return;
      gsap.killTweensOf(el);
      if (!animate || calm()) {
        gsap.set(el, { x });
        sync(x);
        return;
      }
      gsap.to(el, { x, duration: 0.9, ease: "power3.out", onUpdate: () => sync(gsap.getProperty(el, "x") as number) });
    },
    [sync],
  );

  // measure: one chapter's width is a share of the window
  useLayoutEffect(() => {
    const w = win.current;
    if (!w) return;
    const measure = () => {
      const ww = w.clientWidth;
      geo.current.seg = ww < 420 ? Math.max(92, ww / 2.7) : Math.max(124, Math.min(280, ww / 2.6));
      w.style.setProperty("--seg", `${geo.current.seg}px`);
      w.style.setProperty("--lead", `${ww / 2}px`);
      place(xFor(chapter), false);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(w);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place]);

  // the room changed chapter (by any route): roll the paper to it
  useEffect(() => {
    if (!drag.current) place(xFor(chapter), true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter, place]);

  const settle = () => {
    const n = Math.min(chapters.length, Math.max(1, Math.round(0.5 - geo.current.x / geo.current.seg)));
    try {
      sessionStorage.setItem(ROLLED, "1");
    } catch {}
    win.current?.closest("[data-roll]")?.setAttribute("data-rolled", "");
    if (n !== chapter) go(n);
    else place(xFor(n), true);
  };

  const clampX = (x: number) => Math.min(xFor(1) + geo.current.seg * 0.45, Math.max(xFor(chapters.length) - geo.current.seg * 0.45, x));

  /* ---- dragging the paper ---- */
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    gsap.killTweensOf(strip.current);
    drag.current = { mode: "paper", id: e.pointerId, start: e.clientX, x0: geo.current.x, turned: 0, moved: false };
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.mode !== "paper" || d.id !== e.pointerId) return;
    const dx = e.clientX - d.start;
    if (!d.moved && Math.abs(dx) < 6) return;
    if (!d.moved) {
      d.moved = true;
      win.current?.setPointerCapture(e.pointerId);
    }
    const x = clampX(d.x0 + dx);
    gsap.set(strip.current, { x });
    sync(x);
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.mode !== "paper" || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.moved) {
      suppress.current = true; // the click that ends a drag is not a press
      setTimeout(() => (suppress.current = false), 0);
      settle();
    }
  };

  /* ---- turning the crank ---- */
  const crank = useRef<HTMLButtonElement>(null);
  const angleAt = (e: RPointerEvent<HTMLElement>) => {
    const b = crank.current!.getBoundingClientRect();
    return Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2));
  };
  const onCrankDown = (e: RPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    gsap.killTweensOf(strip.current);
    crank.current?.setPointerCapture(e.pointerId);
    drag.current = { mode: "crank", id: e.pointerId, start: 0, x0: geo.current.x, a0: angleAt(e), turned: 0, moved: false };
  };
  const onCrankMove = (e: RPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.mode !== "crank" || d.id !== e.pointerId) return;
    const a = angleAt(e);
    let da = a - d.a0!;
    if (da > Math.PI) da -= Math.PI * 2;
    if (da < -Math.PI) da += Math.PI * 2;
    d.a0 = a;
    d.turned += da;
    if (Math.abs(d.turned) > 0.25) d.moved = true;
    const x = clampX(d.x0 - (d.turned / (Math.PI * 2)) * geo.current.seg);
    gsap.set(strip.current, { x });
    sync(x);
  };
  const onCrankUp = (e: RPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.mode !== "crank" || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.moved) {
      suppress.current = true;
      setTimeout(() => (suppress.current = false), 0);
      settle();
    }
  };
  const onCrankClick = () => {
    if (suppress.current) return;
    try {
      sessionStorage.setItem(ROLLED, "1");
    } catch {}
    go((chapter % chapters.length) + 1);
  };

  /* ---- keyboard: the tablist ---- */
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = chapters.length;
    const to = e.key === "ArrowRight" ? (chapter % n) + 1 : e.key === "ArrowLeft" ? ((chapter + n - 2) % n) + 1 : e.key === "Home" ? 1 : e.key === "End" ? n : 0;
    if (!to) return;
    e.preventDefault();
    go(to);
    list.current?.querySelector<HTMLButtonElement>(`#ab-tab-${to}`)?.focus();
  };
  const press = (n: number) => {
    if (suppress.current) return;
    go(n);
  };

  // first visit: a small hint until the paper has been moved once
  const [hinted, setHinted] = useState(false);
  useEffect(() => {
    try {
      if (!sessionStorage.getItem(ROLLED)) setHinted(true);
    } catch {}
  }, []);

  return (
    <div className={styles.roll} data-roll data-active={active || undefined}>
      {hinted && (
        <span className={styles.rollHint} aria-hidden="true">
          drag the paper, or turn the crank →
        </span>
      )}
      <Spool side="l" phase={stripesL} />
      <div
        ref={win}
        className={styles.rollWindow}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClickCapture={(e) => {
          if (suppress.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <div ref={strip} className={styles.strip}>
          <svg viewBox="0 0 1000 64" preserveAspectRatio="none" className={styles.stripEdges} aria-hidden="true" focusable="false">
            <path d={EDGES} />
          </svg>
          <div ref={list} role="tablist" aria-label="Chapters of the room: drag the paper or use the arrow keys" className={styles.segs}>
            {chapters.map((c, i) => (
              <div key={c.id} className={styles.seg} data-on={chapter === i + 1 || undefined}>
                <button
                  id={`ab-tab-${i + 1}`}
                  type="button"
                  role="tab"
                  aria-selected={chapter === i + 1}
                  aria-controls="about-page"
                  tabIndex={chapter === i + 1 ? 0 : -1}
                  className={styles.segTab}
                  onClick={() => press(i + 1)}
                  onKeyDown={onKey}
                >
                  <span className={styles.segNo}>{c.no}</span>
                  <span className={styles.segTitle}>{c.title}</span>
                </button>
                <div className={styles.pins} aria-hidden="true">
                  {(PINS[i + 1] ?? []).map((p) => (
                    <button key={p.label} type="button" tabIndex={-1} className={styles.pin} title={p.title} onClick={() => press(i + 1)}>
                      <span className={styles.pinDot} />
                      <span className={styles.pinLabel}>{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className={styles.segBlank} aria-hidden="true">
              blank pages, still to be written…
            </div>
          </div>
        </div>
        <span className={styles.rollNotch} aria-hidden="true" />
      </div>
      <div className={styles.crankSide}>
        <Spool side="r" phase={stripesR} />
        <button
          ref={crank}
          type="button"
          className={styles.crank}
          aria-label="Turn the crank: next chapter"
          onPointerDown={onCrankDown}
          onPointerMove={onCrankMove}
          onPointerUp={onCrankUp}
          onPointerCancel={onCrankUp}
          onClick={onCrankClick}
        >
          <svg viewBox="0 0 48 40" aria-hidden="true" focusable="false">
            <g ref={crankArm} className={styles.crankArm} />
          </svg>
        </button>
      </div>
    </div>
  );
}
