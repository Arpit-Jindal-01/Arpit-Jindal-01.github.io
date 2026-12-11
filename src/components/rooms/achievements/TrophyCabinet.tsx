"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ellipse, hatch, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { hash, SketchBorder } from "@/components/work/Sketch";
import { achievements, type Achievement } from "@/data/personal";
import { curve, rect } from "../draw";
import styles from "./trophy.module.css";

/* ------------------------------------------------------------------ the cabinet itself (600 × 680) */

const W = 600;
const H = 680;
const SHELVES = [250, 440, 620];

function CabinetFrame() {
  const r = seeded(hash("cabinet"));
  const o = { wobble: 0.8, overshoot: 4 };
  let line = rect(r, 22, 26, 556, 636, o) + rect(r, 44, 46, 512, 596, { wobble: 0.6, overshoot: 2 });
  line += poly(r, [[8, 26], [592, 26], [576, 6], [24, 6]], o);
  line += stroke(r, [60, 662], [60, 676], o) + stroke(r, [540, 662], [540, 676], o);
  let shade = "";
  for (const y of SHELVES) {
    line += stroke(r, [44, y], [556, y], { wobble: 0.5, overshoot: 2 }) + stroke(r, [44, y + 12], [556, y + 12], { wobble: 0.5, overshoot: 2 });
    const lip: Pt[] = [[44, y], [556, y], [556, y + 12], [44, y + 12]];
    shade += hatch(r, lip, 60, 6);
  }
  const back: Pt[] = [[44, 46], [556, 46], [556, 642], [44, 642]];
  const glass = stroke(r, [90, 210], [200, 60], { wobble: 0.6, overshoot: 0 }) + stroke(r, [110, 226], [220, 76], { wobble: 0.6, overshoot: 0 }) + stroke(r, [380, 610], [520, 450], { wobble: 0.6, overshoot: 0 });
  return (
    <svg className={styles.frame} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <clipPath id="cab-back">
        <polygon points={back.map((p) => p.join(",")).join(" ")} />
      </clipPath>
      <rect x="44" y="46" width="512" height="596" className={styles.backWash} />
      <path d={hatch(r, back, 90, 26)} clipPath="url(#cab-back)" className={styles.backLines} />
      <clipPath id="cab-lips">
        {SHELVES.map((y) => (
          <rect key={y} x="44" y={y} width="512" height="12" />
        ))}
      </clipPath>
      <path d={shade} clipPath="url(#cab-lips)" className={styles.shelfShade} />
      <path d={line} className={styles.wood} />
      <path d={glass} className={styles.glass} />
    </svg>
  );
}

/* ------------------------------------------------------------------ five trophies, each drawn in its own box */

type Art = { vb: [number, number]; line: string; wash: string; text?: { x: number; y: number; s: string; size: number } };

function art(kind: Achievement["art"]): Art {
  const r = seeded(hash("trophy-" + kind));
  const o = { wobble: 0.6, overshoot: 2 };
  switch (kind) {
    case "client": {
      // a two-handled cup with a star, on a stepped base
      const bowl = "M30 18 L110 18 Q112 78 70 94 Q28 78 30 18 Z";
      let line = stroke(r, [26, 18], [114, 18], o) + curve([30, 18], [28, 78], [70, 94]) + curve([110, 18], [112, 78], [70, 94]);
      line += curve([32, 30], [2, 36], [38, 66]) + curve([108, 30], [138, 36], [102, 66]);
      line += stroke(r, [64, 94], [62, 114], o) + stroke(r, [76, 94], [78, 114], o);
      line += rect(r, 46, 114, 48, 10, o) + rect(r, 36, 124, 68, 16, o);
      const star: Pt[] = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const R = i % 2 ? 8 : 18;
        star.push([Math.round(70 + Math.cos(a) * R), Math.round(48 + Math.sin(a) * R)]);
      }
      line += poly(r, star, { wobble: 0.3, overshoot: 1 });
      return { vb: [140, 142], line, wash: bowl + "M36 124 H104 V140 H36 Z M46 114 H94 V124 H46 Z" };
    }
    case "medal": {
      let line = poly(r, [[30, 2], [46, 2], [56, 48], [42, 50]], o, true) + poly(r, [[70, 2], [54, 2], [44, 48], [58, 50]], o, true);
      line += ellipse(r, [50, 74], 28, 28) + ellipse(r, [50, 74], 21, 21);
      line += rect(r, 24, 106, 52, 8, o);
      line += stroke(r, [36, 104], [44, 100], o) + stroke(r, [64, 104], [56, 100], o);
      return { vb: [100, 116], line, wash: "M50 46 A28 28 0 1 1 49.9 46 Z M30 2 H46 L56 48 L42 50 Z M70 2 H54 L44 48 L58 50 Z", text: { x: 50, y: 83, s: "4", size: 26 } };
    }
    case "quiz": {
      let line = rect(r, 16, 68, 68, 40, o) + curve([24, 68], [24, 40], [50, 40]) + curve([50, 40], [76, 40], [76, 68]);
      line += stroke(r, [20, 68], [80, 68], o);
      line += curve([10, 34], [4, 22], [12, 12]) + curve([90, 34], [96, 22], [88, 12]);
      line += stroke(r, [40, 26], [36, 14], o) + stroke(r, [60, 26], [64, 14], o);
      return { vb: [100, 112], line, wash: "M24 68 Q24 40 50 40 Q76 40 76 68 Z M16 68 H84 V108 H16 Z", text: { x: 50, y: 95, s: "TOP 8", size: 13 } };
    }
    case "badge": {
      // a talk-show microphone on a stand
      let line = rect(r, 37, 8, 26, 44, { wobble: 0.4, overshoot: 1 }) + stroke(r, [37, 22], [63, 22], o) + stroke(r, [37, 34], [63, 34], o);
      line += curve([30, 36], [30, 60], [50, 60]) + curve([70, 36], [70, 60], [50, 60]);
      line += stroke(r, [50, 60], [50, 100], o) + ellipse(r, [50, 104], 24, 5);
      line += curve([20, 14], [12, 28], [20, 42]) + curve([80, 14], [88, 28], [80, 42]) + curve([12, 8], [0, 28], [12, 48]) + curve([88, 8], [100, 28], [88, 48]);
      return { vb: [100, 112], line, wash: "M37 8 H63 V52 H37 Z M26 104 A24 5 0 1 0 74 104 A24 5 0 1 0 26 104 Z" };
    }
    case "bounty": {
      // a treasure chest with coins spilling out
      let line = rect(r, 14, 58, 72, 46, o) + curve([14, 58], [50, 26], [86, 58]) + stroke(r, [14, 70], [86, 70], o);
      line += rect(r, 44, 64, 12, 14, { wobble: 0.3, overshoot: 0 }) + stroke(r, [30, 44], [30, 104], o) + stroke(r, [70, 44], [70, 104], o);
      line += ellipse(r, [92, 102], 7, 4) + ellipse(r, [8, 104], 7, 4) + ellipse(r, [96, 94], 6, 3);
      line += stroke(r, [50, 24], [50, 12], o) + stroke(r, [34, 28], [26, 18], o) + stroke(r, [66, 28], [74, 18], o);
      return { vb: [104, 110], line, wash: "M14 58 Q50 26 86 58 Z M14 58 H86 V104 H14 Z" };
    }
  }
}

const SPOTS: Record<string, { cx: number; shelf: number; w: number; h: number }> = {
  foodcosta: { cx: 300, shelf: SHELVES[0], w: 176, h: 192 },
  hackbios: { cx: 180, shelf: SHELVES[1], w: 128, h: 160 },
  jigyasa: { cx: 140, shelf: SHELVES[2], w: 120, h: 150 },
  indiaai: { cx: 300, shelf: SHELVES[2], w: 120, h: 150 },
  risein: { cx: 460, shelf: SHELVES[2], w: 120, h: 150 },
};
const NEXT_SPOT = { cx: 420, shelf: SHELVES[1], w: 128, h: 160 };
const pct = (n: number, of: number) => `${Math.round((n / of) * 10000) / 100}%`;
const place = (s: { cx: number; shelf: number; w: number; h: number }) => ({
  left: pct(s.cx - s.w / 2, W),
  top: pct(s.shelf - s.h, H),
  width: pct(s.w, W),
  height: pct(s.h, H),
});

/** Pencil confetti that bursts from a trophy when it is picked up. */
function Confetti({ seed }: { seed: string }) {
  const r = seeded(hash("confetti-" + seed));
  const bits = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + r() * 0.3;
    const dist = 70 + r() * 90;
    return { dx: Math.round(Math.cos(a) * dist), dy: Math.round(Math.sin(a) * dist * 0.8 - 30), rot: Math.round(r() * 360), kind: i % 3, delay: Math.round(r() * 12) / 100 };
  });
  return (
    <span className={styles.confetti} aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className={styles.bit}
          data-kind={b.kind}
          style={{ "--dx": `${b.dx}px`, "--dy": `${b.dy}px`, "--rot": `${b.rot}deg`, "--d": `${b.delay}s` } as React.CSSProperties}
        >
          {b.kind === 0 ? "✦" : b.kind === 1 ? "" : "~"}
        </span>
      ))}
    </span>
  );
}

function Trophy({ a, i, on, onPick }: { a: Achievement; i: number; on: boolean; onPick: (id: string) => void }) {
  const t = art(a.art);
  const [vw, vh] = t.vb;
  return (
    <button
      type="button"
      className={styles.trophy}
      style={{ ...place(SPOTS[a.id]), "--i": i } as React.CSSProperties}
      id={a.id}
      data-id={a.id}
      data-on={on || undefined}
      data-big={a.id === "foodcosta" || undefined}
      aria-pressed={on}
      aria-controls="trophy-card"
      onClick={() => onPick(a.id)}
    >
      <span className={styles.lift}>
        <svg viewBox={`0 0 ${vw} ${vh}`} className={styles.art} aria-hidden="true" focusable="false">
          <path d={t.wash} className={styles.wash} />
          <path d={t.line} className={styles.line} />
          {t.text && (
            <text x={t.text.x} y={t.text.y} fontSize={t.text.size} textAnchor="middle" className={styles.engrave}>
              {t.text.s}
            </text>
          )}
        </svg>
        {on && <Confetti key={a.id} seed={a.id} />}
      </span>
      <span className={styles.plate}>
        <span className={styles.plateName}>{a.big}</span>
        <span className={styles.plateDate}>{a.date}</span>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ the card beside the cabinet */

/** A number that counts up each time its card is shown (final value without JS or motion). */
function Count({ n, prefix = "", suffix = "" }: { n: number; prefix?: string; suffix?: string }) {
  const [v, setV] = useState(n);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100);
      setV(Math.round(n * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return (
    <>
      {prefix}
      {v}
      {suffix}
    </>
  );
}

function Card({ a, i, onOpen, onStep }: { a: Achievement; i: number; onOpen: (a: Achievement) => void; onStep: (d: -1 | 1) => void }) {
  const last = i === achievements.length - 1;
  return (
    <div className={styles.cardIn} data-finale={last || undefined}>
      <p className={styles.kicker}>
        {last ? "Top shelf · the big one" : `Trophy ${String(i + 1).padStart(2, "0")} of ${String(achievements.length).padStart(2, "0")}`}
        {a.date && <span> · {a.date}</span>}
      </p>
      <div className={styles.titleRow}>
        <h2 className={styles.big}>{a.big}</h2>
        <span className={styles.stamp}>{a.stamp}</span>
      </div>
      <p className={styles.sub}>{a.sub}</p>
      <p className={styles.event}>{a.event}</p>
      {a.stats && (
        <ul className={styles.stats}>
          {a.stats.map((s) => (
            <li key={s.label}>
              <strong>
                <Count n={s.n} prefix={s.prefix} suffix={s.suffix} />
              </strong>
              <span>{s.label}</span>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.detail}>{a.detail}</p>
      <div className={styles.certRow}>
        <button type="button" className={styles.thumb} onClick={() => onOpen(a)} aria-label={`Open the certificate: ${a.title}`}>
          <span className={styles.thumbFrame} style={{ aspectRatio: `${a.cert.w} / ${a.cert.h}` }}>
            <SketchBorder seed={`thumb-${a.id}`} className={styles.border} />
            <Image src={a.cert.src} alt="" fill sizes="160px" className={styles.thumbImg} />
          </span>
        </button>
        <div className={styles.actions}>
          <button type="button" className={styles.view} onClick={() => onOpen(a)} aria-haspopup="dialog">
            See the certificate <span aria-hidden="true">↗</span>
          </button>
          {a.href && (
            <Link href={a.href.to} className={styles.link}>
              {a.href.label} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
      <div className={styles.step}>
        <button type="button" onClick={() => onStep(-1)} disabled={i === 0}>
          <span aria-hidden="true">←</span> Earlier win
        </button>
        <button type="button" onClick={() => onStep(1)} disabled={last}>
          Later win <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the room */

export function TrophyCabinet() {
  const [sel, setSel] = useState(achievements[achievements.length - 1].id);
  const [armed, setArmed] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Achievement | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => setArmed(true), []);

  // /achievements#jigyasa (the proof badges on the intro sheet): pick that trophy and show it
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!achievements.some((x) => x.id === id)) return;
      setSel(id);
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }),
      );
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const i = achievements.findIndex((a) => a.id === sel);
  const a = achievements[i];

  const pick = (id: string) => {
    setSel(id);
    // On narrow screens the card sits under the cabinet: bring it into view.
    if (window.matchMedia("(max-width: 900px)").matches) {
      requestAnimationFrame(() => card.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
    }
  };
  const step = (d: -1 | 1) => {
    const j = Math.max(0, Math.min(achievements.length - 1, i + d));
    setSel(achievements[j].id);
  };
  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(k)) return;
    if (!(e.target as HTMLElement).closest("[data-id]")) return;
    e.preventDefault();
    const j = k === "Home" ? 0 : k === "End" ? achievements.length - 1 : i + (k === "ArrowRight" || k === "ArrowUp" ? 1 : -1);
    if (j < 0 || j >= achievements.length) return;
    setSel(achievements[j].id);
    document.querySelector<HTMLButtonElement>(`[data-id="${achievements[j].id}"]`)?.focus();
  };

  const show = (x: Achievement) => {
    opener.current = document.activeElement as HTMLElement;
    setOpen(x);
    dlg.current?.showModal();
  };

  return (
    <>
      <div className={styles.room} data-armed={armed || undefined}>
        <div className={styles.cabinetCol}>
          <p className={styles.hint}>
            Shelved from the bottom up, in the order I won them. <span>Pick one up.</span>
          </p>
          <div className={styles.cabinet} onKeyDown={onKey} role="group" aria-label="Trophy cabinet: five wins">
            <CabinetFrame />
            {achievements.map((x, n) => (
              <Trophy key={x.id} a={x} i={n} on={x.id === sel} onPick={pick} />
            ))}
            <Link href="/contact" className={styles.nextSlot} style={place(NEXT_SPOT)}>
              <span className={styles.nextBox}>
                <SketchBorder seed="next-slot" className={styles.border} double={false} />
                <span>the next one goes here</span>
              </span>
              <span className={styles.nextCta}>Your project? →</span>
            </Link>
          </div>
        </div>

        <div id="trophy-card" ref={card} className={styles.card} aria-live="polite">
          <Card key={a.id} a={a} i={i} onOpen={show} onStep={step} />
        </div>
      </div>

      <dialog
        ref={dlg}
        className={styles.dialog}
        aria-labelledby="cert-title"
        data-tall={open && open.cert.h > open.cert.w ? "" : undefined}
        onClose={() => {
          setOpen(null);
          opener.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dlg.current?.close();
        }}
      >
        {open && (
          <div className={styles.sheet}>
            <figure className={styles.fig}>
              <Image src={open.cert.src} alt={open.cert.alt} width={open.cert.w} height={open.cert.h} sizes="(max-width: 760px) 92vw, 640px" className={styles.bigCert} />
              <figcaption className={styles.fine}>{open.cert.note}</figcaption>
            </figure>
            <div className={styles.sheetInfo}>
              <p className={styles.kicker}>{[open.id === "foodcosta" ? "First client" : null, open.date].filter(Boolean).join(" · ")}</p>
              <h2 id="cert-title" className={styles.dh}>
                {open.title}
              </h2>
              <p className={styles.event}>{open.event}</p>
              <form method="dialog">
                <button className={styles.view} autoFocus>
                  Close <span aria-hidden="true">×</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
