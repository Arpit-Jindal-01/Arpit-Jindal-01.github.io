"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, memo, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { PIGMENT } from "@/components/corridor/colour";
import { SketchBorder } from "@/components/work/Sketch";
import { achievements, beyond, building, chapters, education, journey, mine, objectNotes, OPENING } from "@/data/about-story";
import { artFor, MOTES, SHELL, THINGS, VIEW, type Drawn, type Layout } from "./room-art";
import { cover } from "@/components/transitions/page-turn";
import { PaperRoll } from "./PaperRoll";
import styles from "./remembers.module.css";

/* ------------------------------------------------------------------ layout: landscape room or portrait (phone) room */
const PHONE = "(max-width: 760px)";
function useLayout(): Layout | null {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(PHONE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => (window.matchMedia(PHONE).matches ? "tall" : "wide"),
    () => null,
  );
}

const SEEN = "c2-about-opened";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pts = (p: [number, number][]) => p.map((q) => q.join(",")).join(" ");
/** A chapter line on the wall: one line, or two at the first sentence (or clause) break. */
const split = (line: string) => {
  const m = line.match(/^(.+?[.,])\s+(.+)$/);
  return m && m[2].length > 4 ? [m[1], m[2]] : [line];
};

/* ------------------------------------------------------------------ one drawn thing */
function Art({ id, art }: { id: string; art: Drawn }) {
  return (
    <>
      {art.glow && <polygon points={pts(art.glow)} fill="url(#about-glow)" className={styles.glow} data-glow />}
      {art.fill?.map((f, i) => (
        <polygon key={`f${i}`} points={pts(f)} className={styles.paperFill} />
      ))}
      {art.wash && (
        <g data-washwrap>
          <g className={styles.wash} filter="url(#about-watercolour)" data-wash>
            {art.wash.map((w, i) => (
              <path key={i} d={w.d} fill={PIGMENT[w.pigment]} fillOpacity={w.o ?? 0.5} />
            ))}
          </g>
        </g>
      )}
      {art.shade?.map((s, i) => (
        <g key={`s${i}`}>
          <clipPath id={`ab-${id}-${i}`}>
            <polygon points={pts(s.pts)} />
          </clipPath>
          <path d={s.d} clipPath={`url(#ab-${id}-${i})`} className={styles.shade} data-shade />
        </g>
      ))}
      {art.image && <image href={art.image.href} x={art.image.x} y={art.image.y} width={art.image.w} height={art.image.h} className={styles.photo} data-image />}
      {art.ghost && <path d={art.ghost} className={styles.ghost} data-ghost />}
      {art.line && <path d={art.line} pathLength={1} className={styles.ln} />}
      {art.labels?.map((l, i) => (
        <text
          key={`l${i}`}
          x={l.x}
          y={l.y}
          className={l.tone === "soft" ? styles.labelSoft : styles.label}
          style={{ fontSize: l.size ?? 18, textAnchor: l.anchor ?? "middle" }}
          transform={l.rot ? `rotate(${l.rot} ${l.x} ${l.y})` : undefined}
          data-label
        >
          {l.text}
        </text>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ pencil portrait */
// public/about/portrait-sketch.jpg is Arpit's own photo (public/about/portrait.jpg), redrawn as a pencil
// sketch (grayscale colour-dodge against its blurred negative, graphite tint, paper grain), rendered once
// at full size so it stays sharp when small. Not a generated likeness.
const PENCIL = {
  src: "/about/portrait-sketch.jpg",
  alt: "A pencil sketch of Arpit Jindal, made from his photo: smiling, wearing glasses and a blazer.",
};

function PencilPortrait() {
  return <Image src={PENCIL.src} alt={PENCIL.alt} width={480} height={480} sizes="110px" className={styles.pagePortrait} />;
}

/* ------------------------------------------------------------------ the room (drawn once; GSAP moves it between chapters) */
const Room = memo(function Room({ layout }: { layout: Layout }) {
  const { w, h } = VIEW[layout];
  const s = SHELL[layout];
  const lineH = s.sentence.size * 1.3;
  const [dx, dy, dw, dh] = s.dust;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={styles.svg} role="group" aria-label="The room. Things in it can be looked at closer." data-layout={layout}>
      <defs>
        {/* the corridor's watercolour wash (same recipe as Corridor.tsx) */}
        <filter id="about-watercolour" x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="9" result="blot" />
          <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.6 0 0 0 0.56" result="blotA" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.5 0 0 0 0.66" result="grainA" />
          <feComposite in="SourceGraphic" in2="blotA" operator="in" result="w1" />
          <feComposite in="w1" in2="grainA" operator="in" result="w2" />
          <feMorphology in="SourceAlpha" operator="erode" radius="1.6" result="inner" />
          <feComposite in="SourceAlpha" in2="inner" operator="out" result="rimA" />
          <feFlood floodColor="#7a5c42" floodOpacity="0.32" />
          <feComposite in2="rimA" operator="in" result="rim" />
          <feMerge>
            <feMergeNode in="w2" />
            <feMergeNode in="rim" />
          </feMerge>
        </filter>
        <linearGradient id="about-beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity={0.75} />
          <stop offset="85%" stopColor={PIGMENT.sun} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="about-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity={0.85} />
          <stop offset="100%" stopColor={PIGMENT.sun} stopOpacity={0.08} />
        </linearGradient>
        {s.sentence.lines.map((_, i) => (
          <clipPath key={i} id={`ab-write-s${i}`}>
            <rect data-write={`s${i}`} x={0} y={0} width={w} height={h} />
          </clipPath>
        ))}
        {chapters.map((c, i) =>
          split(c.line).map((_, j) => (
            <clipPath key={`${i}-${j}`} id={`ab-write-c${i + 1}-${j}`}>
              <rect data-write={`c${i + 1}-${j}`} x={0} y={0} width={w} height={h} />
            </clipPath>
          )),
        )}
        <radialGradient id="about-tint" cx="0.5" cy="0.55" r="0.62">
          <stop offset="0%" stopColor="#292824" stopOpacity={1} />
          <stop offset="70%" stopColor="#292824" stopOpacity={0.8} />
          <stop offset="100%" stopColor="#292824" stopOpacity={0} />
        </radialGradient>
        {s.final.lines.map((_, i) => (
          <clipPath key={i} id={`ab-write-f${i}`}>
            <rect data-write={`f${i}`} x={0} y={0} width={w} height={h} />
          </clipPath>
        ))}
      </defs>

      {/* light first, so the pencil sits on top of it */}
      <polygon points={pts(s.mood[0].beam)} fill="url(#about-beam)" className={styles.beam} data-beam aria-hidden="true" />
      <g className={styles.dust} data-dust aria-hidden="true">
        {MOTES.map(([fx, fy, rad], i) => (
          <circle
            key={i}
            cx={dx + fx * dw}
            cy={dy + fy * dh}
            r={rad}
            style={
              {
                "--d": `${(i % 5) * 1.3}s`,
                "--t": `${9 + (i % 4) * 2}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </g>

      <g data-part="shell" aria-hidden="true">
        <Art id={`${layout}-wall`} art={s.wall} />
        <Art id={`${layout}-window`} art={s.window} />
      </g>

      {THINGS.map((t) => {
        const [x, y, k] = t.at[layout];
        const note = objectNotes[t.id];
        return (
          <g
            key={t.id}
            data-thing={t.id}
            data-in={t.in.join(" ")}
            transform={x || y || k !== 1 ? `translate(${x} ${y}) scale(${k})` : undefined}
            className={note ? styles.thing : undefined}
            aria-hidden={note ? undefined : true}
            {...(note && {
              "data-explore": "",
              role: "button",
              tabIndex: 0,
              "aria-label": `Look closer: ${note.title}`,
              "aria-haspopup": "dialog" as const,
            })}
          >
            {note && <rect data-hit className={styles.hit} rx={8} />}
            {t.id === "pencil" ? (
              <g data-pencil>
                <Art id={`${layout}-${t.id}`} art={artFor(t, layout)} />
              </g>
            ) : (
              <g aria-hidden="true">
                <Art id={`${layout}-${t.id}`} art={artFor(t, layout)} />
              </g>
            )}
          </g>
        );
      })}

      {/* the opening sentence, written on the blank wall, then pinned up as a small card */}
      <g data-pin-card className={styles.pinCard} aria-hidden="true">
        <polygon points={pts(s.sentence.card)} className={styles.paperFill} />
        <polygon points={pts(s.sentence.card)} className={styles.cardEdge} />
      </g>
      <g data-sentence aria-hidden="true">
        {s.sentence.lines.map((l, i) => (
          <text
            key={i}
            x={s.sentence.x}
            y={s.sentence.y + i * lineH}
            className={i ? styles.handSoft : styles.hand}
            style={{ fontSize: s.sentence.size }}
            clipPath={`url(#ab-write-s${i})`}
            data-line={i}
          >
            {l}
          </text>
        ))}
      </g>

      {/* each chapter's handwritten line */}
      {chapters.map((c, i) => (
        <g key={c.id} data-chline={i + 1} aria-hidden="true">
          {split(c.line).map((l, j) => (
            <text
              key={j}
              x={s.chapterLine.x}
              y={s.chapterLine.y + j * s.chapterLine.size * 1.15}
              className={styles.hand}
              style={{
                fontSize: s.chapterLine.size,
                textAnchor: s.chapterLine.anchor,
              }}
              clipPath={`url(#ab-write-c${i + 1}-${j})`}
              data-chpart={j}
            >
              {l}
            </text>
          ))}
        </g>
      ))}
      {s.final.lines.map((l, i) => (
        <text key={i} x={s.final.x} y={s.final.y + i * s.final.size * 1.2} className={styles.final} style={{ fontSize: s.final.size }} clipPath={`url(#ab-write-f${i})`} data-final={i} aria-hidden="true">
          {l}
        </text>
      ))}

      {/* the time of day over the whole room */}
      <rect x={0} y={0} width={w} height={h} fill="url(#about-tint)" className={styles.tint} data-tint aria-hidden="true" />
    </svg>
  );
});

/* ------------------------------------------------------------------ the engine: opening, then moving between chapters */
type Engine = { skip: () => void; go: (n: number) => void };

function useRoomEngine(root: React.RefObject<HTMLDivElement | null>, layout: Layout | null, onChapter: (n: number) => void, onDone: () => void): Engine {
  const api = useRef<Engine>({ skip: () => {}, go: () => {} });

  useLayoutEffect(() => {
    const el = root.current;
    const svg = el?.querySelector("svg");
    if (!el || !svg || !layout) return;
    const S = SHELL[layout];
    const q = <T extends Element = SVGElement>(sel: string) => Array.from(svg.querySelectorAll<T>(sel));
    const things = q<SVGGElement>("[data-in]");
    const has = (g: SVGGElement, n: number) => g.dataset.in!.split(" ").includes(String(n));
    const lines = (gs: Element[]) => gs.flatMap((g) => Array.from(g.querySelectorAll("path[pathLength]")));
    const extras = (gs: Element[]) => gs.flatMap((g) => Array.from(g.querySelectorAll("[data-shade], [data-label], [data-ghost], [data-glow], [data-image], [data-washwrap]")));
    const shellLn = q("[data-part=shell] path[pathLength]");
    const shellEx = q("[data-part=shell] [data-shade]");
    const shellG = svg.querySelector("[data-part=shell]")!;
    const winWash = svg.querySelector("[data-part=shell] [data-wash]")!;
    const sentence = svg.querySelector<SVGGElement>("[data-sentence]")!;
    const card = svg.querySelector<SVGGElement>("[data-pin-card]")!;
    const beam = svg.querySelector("[data-beam]")!;
    const dust = svg.querySelector("[data-dust]")!;
    const tint = svg.querySelector("[data-tint]")!;
    // the ending: one more step, drawn by a pencil that then stays where it stopped
    const late = q<SVGGElement>("[data-thing=nextStep], [data-thing=pencil]");
    const pencilG = svg.querySelector<SVGGElement>("[data-pencil]")!;
    const stepLine = lines(q("[data-thing=nextStep]"));
    const REST = { x: 252, y: 8 };
    gsap.set(pencilG, REST);

    type Write = { text: SVGTextElement; r: SVGRectElement; w: number };
    // clip rectangles that "write" text left to right, fitted to the text's own box
    const fit = (text: SVGTextElement | null, key: string): Write | null => {
      const r = svg.querySelector<SVGRectElement>(`[data-write="${key}"]`);
      if (!text || !r) return null;
      const b = text.getBBox();
      r.setAttribute("x", String(b.x - 6));
      r.setAttribute("y", String(b.y - 10));
      r.setAttribute("height", String(b.height + 20));
      return { text, r, w: b.width + 12 };
    };
    const sWrites = q<SVGTextElement>("[data-line]").map((t, i) => fit(t, `s${i}`)!);
    const cGroups = chapters.map((_, i) => svg.querySelector<SVGGElement>(`[data-chline="${i + 1}"]`)!);
    const cWrites = cGroups.map((g, i) => Array.from(g.querySelectorAll<SVGTextElement>("[data-chpart]")).map((t, j) => fit(t, `c${i + 1}-${j}`)!));
    const fWrites = q<SVGTextElement>("[data-final]").map((t, i) => fit(t, `f${i}`)!);
    const written = (x: Write, on: boolean) => gsap.set(x.r, { attr: { width: on ? x.w : 0 } });
    const writeIn = (t: gsap.core.Timeline, x: Write, at: number | string, pace = 480) =>
      t.fromTo(
        x.r,
        { attr: { width: 0 } },
        {
          attr: { width: x.w },
          duration: Math.max(0.8, x.w / pace),
          ease: "none",
          immediateRender: false,
        },
        at,
      );

    const lineH = S.sentence.size * 1.3;
    const cy = S.sentence.y + ((S.sentence.lines.length - 1) * lineH) / 2;
    const pinned = {
      scale: S.sentence.pin.scale,
      x: S.sentence.pin.x - S.sentence.x,
      y: S.sentence.pin.y - cy,
      svgOrigin: `${S.sentence.x} ${cy}`,
    };

    const moodVars = (n: number) => {
      const m = S.mood[n];
      return {
        beam: { attr: { points: pts(m.beam) }, opacity: m.beamO },
        tint: { opacity: m.tint },
        shell: { opacity: m.walls },
        dust: { opacity: n === 5 ? 0 : n === 3 ? 0.4 : 1 },
        wash: n >= 1 && n <= 4,
      };
    };
    const setMood = (n: number) => {
      const v = moodVars(n);
      gsap.set(beam, v.beam);
      gsap.set(tint, v.tint);
      gsap.set(shellG, v.shell);
      gsap.set(dust, v.dust);
      winWash.toggleAttribute("data-on", v.wash);
    };
    const tweenMood = (t: gsap.core.Timeline, n: number, at: number | string) => {
      const v = moodVars(n);
      t.to(beam, { ...v.beam, duration: 1.4, ease: "sine.inOut" }, at);
      t.to(tint, { ...v.tint, duration: 1.4, ease: "sine.inOut" }, at);
      t.to(shellG, { ...v.shell, duration: 1.2 }, at);
      t.to(dust, { ...v.dust, duration: 1 }, at);
      t.call(() => winWash.toggleAttribute("data-on", v.wash), [], at);
    };

    let cur = 0;
    let tl: gsap.core.Timeline | null = null;

    /** Show chapter n at once (reduced motion). */
    const show = (n: number) => {
      things.forEach((g) => gsap.set(g, { autoAlpha: has(g, n) ? 1 : 0 }));
      const on = things.filter((g) => has(g, n));
      gsap.set(lines(on), { strokeDashoffset: 0 });
      gsap.set(extras(on), { opacity: 1 });
      setMood(n);
      cWrites.forEach((parts, i) => {
        gsap.set(cGroups[i], { opacity: i + 1 === n ? 1 : 0 });
        parts.forEach((x) => written(x, i + 1 === n));
      });
      fWrites.forEach((x) => {
        gsap.set(x.text, { opacity: n === 5 ? 1 : 0 });
        written(x, n === 5);
      });
    };

    const go = (to: number) => {
      tl?.progress(1);
      tl?.kill();
      tl = null;
      const from = cur;
      if (to === from || to < 1 || to > chapters.length) return;
      cur = to;
      onChapter(to);
      if (calm()) return show(to);
      const leaving = things.filter((g) => has(g, from) && !has(g, to));
      const entering = things.filter((g) => !has(g, from) && has(g, to) && !late.includes(g));
      const t = gsap.timeline({ defaults: { ease: "power2.inOut" } });
      tl = t;
      // the old chapter is rubbed out…
      if (leaving.length) {
        t.to(lines(leaving), { strokeDashoffset: 1, duration: 0.55, stagger: 0.02 }, 0);
        t.to(extras(leaving), { opacity: 0, duration: 0.3 }, 0);
        t.set(leaving, { autoAlpha: 0 }, 0.62);
      }
      t.to(cGroups[from - 1], { opacity: 0, duration: 0.3 }, 0);
      if (from === 5)
        t.to(
          fWrites.map((x) => x.text),
          { opacity: 0, duration: 0.3 },
          0,
        );
      // …the light changes…
      tweenMood(t, to, 0);
      // …and the new one draws itself in
      if (entering.length) {
        t.set(lines(entering), { strokeDashoffset: 1 }, 0);
        t.set(extras(entering), { opacity: 0 }, 0);
        t.set(entering, { autoAlpha: 1 }, 0.45);
        t.to(lines(entering), { strokeDashoffset: 0, duration: 1, stagger: 0.05 }, 0.5);
        t.to(extras(entering), { opacity: 1, duration: 0.5, stagger: 0.02 }, 1.1);
      }
      cWrites[to - 1].forEach((x) => t.set(x.r, { attr: { width: 0 } }, 0));
      t.set(cGroups[to - 1], { opacity: 1 }, 0.8);
      cWrites[to - 1].forEach((x, j) => writeIn(t, x, 0.85 + j * 0.8));
      if (to === 5) {
        fWrites.forEach((x) => t.set(x.r, { attr: { width: 0 } }, 0));
        t.set(
          fWrites.map((x) => x.text),
          { opacity: 1 },
          1.6,
        );
        fWrites.forEach((x, i) => writeIn(t, x, 1.7 + i * 0.9, 380));
        // …and once it's written, the pencil adds the next step and stops
        const at = t.duration() + 0.5;
        t.set(stepLine, { strokeDashoffset: 1 }, 0);
        t.set(lines(late.filter((g) => g.dataset.thing === "pencil")), { strokeDashoffset: 0 }, 0);
        t.set(extras(late), { opacity: 1 }, 0);
        t.set(pencilG, { x: 236, y: 20, opacity: 0 }, 0);
        t.set(late, { autoAlpha: 1 }, at);
        t.set(stepLine, { strokeDashoffset: 1 }, at);
        t.to(pencilG, { x: 216, y: 44, opacity: 1, duration: 0.6, ease: "power2.out" }, at);
        t.to(stepLine, { strokeDashoffset: 0, duration: 1.4, ease: "none" }, at + 0.7);
        t.to(pencilG, { y: 8, duration: 0.7, ease: "none" }, at + 0.7);
        t.to(pencilG, { x: 252, duration: 0.7, ease: "none" }, at + 1.4);
      }
    };

    const ctx = gsap.context(() => {
      const done = () => {
        tl = null;
        cur = 1;
        el.dataset.phase = "room";
        onChapter(1);
        onDone();
      };

      // before anything happens only the empty room and chapter 01 exist
      things.forEach((g) => gsap.set(g, { autoAlpha: has(g, 0) || has(g, 1) ? 1 : 0 }));
      cGroups.forEach((g) => gsap.set(g, { opacity: 0 }));
      fWrites.forEach((x) => gsap.set(x.text, { opacity: 0 }));

      if (calm()) {
        // reduced motion: the finished first chapter, at once
        sWrites.forEach((x) => written(x, true));
        gsap.set(sentence, pinned);
        gsap.set(card, { opacity: 1 });
        show(1);
        done();
        return;
      }

      let seen = false;
      try {
        seen = !!sessionStorage.getItem(SEEN);
        sessionStorage.setItem(SEEN, "1");
      } catch {}

      const empty = things.filter((g) => has(g, 0));
      const first = things.filter((g) => has(g, 1) && !has(g, 0));
      gsap.set([...shellLn, ...lines(empty), ...lines(first)], {
        strokeDashoffset: 1,
      });
      gsap.set([...shellEx, ...extras(empty), ...extras(first), card], {
        opacity: 0,
      });
      setMood(0);
      gsap.set([beam, dust], { opacity: 0 });
      sWrites.forEach((x) => written(x, false));
      cWrites.flat().forEach((x) => written(x, false));
      el.dataset.phase = "opening";

      const t = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        onComplete: done,
      });
      tl = t;
      // 1. the empty room sketches itself
      t.to(shellLn, { strokeDashoffset: 0, duration: seen ? 0.8 : 1.4, stagger: 0.12 }, 0.1);
      t.to(lines(empty), { strokeDashoffset: 0, duration: seen ? 0.6 : 1.1, stagger: 0.14 }, seen ? 0.3 : 0.7);
      t.to([...shellEx, ...extras(empty)], { opacity: 1, duration: 0.6 }, seen ? 0.8 : 1.6);
      t.to(beam, { opacity: S.mood[0].beamO, duration: 1.6, ease: "sine.out" }, seen ? 0.4 : 1.0);
      t.to(dust, { opacity: 1, duration: 1.2 }, seen ? 0.8 : 2.0);
      // 2. the sentence is written on the blank wall (only on the first visit of a session)
      let at = 1.2;
      if (seen) {
        sWrites.forEach((x) => written(x, true));
        gsap.set(sentence, pinned);
        t.to(card, { opacity: 1, duration: 0.4 }, 0.6);
      } else {
        at = 2.1;
        sWrites.forEach((x, i) => {
          writeIn(t, x, at, 520);
          at += Math.max(0.8, x.w / 520) + (i === 0 ? 0.35 : 0.1);
        });
        // a pause, then it is pinned up as a small card and the room starts remembering
        at += 1.4;
        t.to(sentence, { ...pinned, duration: 1.1, ease: "power3.inOut" }, at);
        t.to(card, { opacity: 1, duration: 0.5 }, at + 0.6);
        at += 1.0;
      }
      // 3. chapter 01 draws itself in
      t.addLabel("ch1", at);
      tweenMood(t, 1, "ch1");
      t.to(lines(first), { strokeDashoffset: 0, duration: 1.2, stagger: 0.28 }, "ch1");
      t.to(extras(first), { opacity: 1, duration: 0.6, stagger: 0.1 }, "ch1+=0.8");
      t.call(() => onChapter(1), [], "ch1+=0.2");
      t.set(cGroups[0], { opacity: 1 }, "ch1+=0.85");
      cWrites[0].forEach((x, j) => writeIn(t, x, `ch1+=${0.9 + j * 0.8}`));
    }, el);

    api.current = {
      skip: () => tl?.progress(1),
      go: (n) => ctx.add(() => go(n)),
    };
    return () => {
      api.current = { skip: () => {}, go: () => {} };
      tl = null;
      ctx.revert();
    };
  }, [root, layout, onChapter, onDone]);

  const skip = useCallback(() => api.current.skip(), []);
  const go = useCallback((n: number) => api.current.go(n), []);
  return { skip, go };
}

/* ------------------------------------------------------------------ the chapter page */
/** A line in Arpit's own voice (drafts are marked in the data for him to edit). */
function Voice({ v, id, tag }: { v: { text: string; draft?: true }; id: string; tag?: string }) {
  return (
    <p className={styles.voice} data-voice={id} data-draft={v.draft || undefined}>
      {tag && <span className={styles.voiceTag}>{tag}</span>}
      {v.text}
    </p>
  );
}

const sigmoyd = journey.find((j) => j.id === "sigmoyd")!;

function PageBody({ n }: { n: number }) {
  switch (n) {
    case 1:
      return (
        <>
          <div className={styles.hello}>
            <PencilPortrait />
            <p className={styles.hi}>Hi, I&apos;m Arpit.</p>
          </div>
          <p>{chapters[0].page}</p>
          <Voice v={mine.origin} id="origin" tag="How it started" />
        </>
      );
    case 2:
      return (
        <>
          <dl className={styles.facts}>
            <div>
              <dt>Degree</dt>
              <dd>{education.degree}</dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>{education.school}</dd>
            </div>
            <div>
              <dt>Years</dt>
              <dd>{education.years}</dd>
            </div>
            <div>
              <dt>CGPA</dt>
              <dd>{education.cgpa}</dd>
            </div>
          </dl>
          <p className={styles.meta}>Fundamentals: {education.fundamentals.join(" · ")}.</p>
          <ul className={styles.items}>
            {beyond.slice(0, 2).map((b) => (
              <li key={b.title}>
                <strong>{b.title}.</strong> {b.body}
              </li>
            ))}
          </ul>
        </>
      );
    case 3:
      return (
        <>
          <ul className={styles.items}>
            {building.map((b) => (
              <li key={b.title}>
                <strong>{b.title}.</strong> {b.body}{" "}
                <Link href={b.href} className={styles.ev}>
                  {b.from} →
                </Link>
              </li>
            ))}
          </ul>
          <p className={styles.meta}>
            Everything I&apos;ve built is in the <Link href="/work">Work room</Link>; the tools are in the <Link href="/toolbox">Toolbox</Link>.
          </p>
        </>
      );
    case 4:
      return (
        <>
          <ul className={styles.items}>
            <li>
              <strong>SIGMOYD.</strong> {sigmoyd.role}, {sigmoyd.date}.
            </li>
            {achievements.map((a) => (
              <li key={a.id}>
                <strong>{a.event.split(" · ")[0]}.</strong> {a.title}, {a.date}.
              </li>
            ))}
          </ul>
          <Voice v={mine.lessons} id="lessons" tag="What it taught me" />
          <p className={styles.meta}>
            Certificates and the full story: <Link href="/achievements">Achievements</Link>.
          </p>
        </>
      );
    default:
      return (
        <>
          <Voice v={mine.next} id="next" tag="Next" />
          <p className={styles.closing}>This story is still being written.</p>
          <p className={styles.meta}>
            The door is open: <DoorLink>Contact</DoorLink>.
          </p>
        </>
      );
  }
}

function Page({ chapter, shown }: { chapter: number; shown: boolean }) {
  const c = chapters[chapter - 1];
  return (
    <section id="about-page" className={styles.page} role="tabpanel" aria-labelledby={`ab-tab-${chapter}`} aria-live="polite" data-shown={shown || undefined}>
      <SketchBorder seed={`about-${c.id}`} className={styles.border} />
      <div key={c.id} className={styles.turn}>
        <p className={styles.kicker}>
          Chapter {c.no} · {c.title}
        </p>
        <h2 className={styles.ph}>{c.line}</h2>
        <PageBody n={chapter} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ the chapter switch (becomes the paper roll's keyboard layer) */
/* ------------------------------------------------------------------ the way out: through the open door */
const Walk = createContext<() => void>(() => {});

/** A link to Contact that walks you through the room's open door first. */
function DoorLink({ children, className }: { children: React.ReactNode; className?: string }) {
  const walk = useContext(Walk);
  return (
    <Link
      href="/contact"
      className={className}
      data-door-link
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        walk();
      }}
    >
      {children}
    </Link>
  );
}

/* ------------------------------------------------------------------ looking closer at things */
const EXPLORED = "c2-about-explored";
const readExplored = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(EXPLORED) ?? "[]");
  } catch {
    return [];
  }
};
const TOTAL = THINGS.filter((t) => objectNotes[t.id]).length;

type Open = { id: string; left: number; top: number; below: boolean };

function NoteCard({ open, onClose }: { open: Open; onClose: (refocus: boolean) => void }) {
  const n = objectNotes[open.id];
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => close.current?.focus({ preventScroll: true }), [open.id]);
  return (
    <div
      className={styles.noteCard}
      data-below={open.below || undefined}
      style={{ left: open.left, top: open.top }}
      role="dialog"
      aria-labelledby="about-note-title"
      data-note={open.id}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose(true);
        }
      }}
    >
      <p id="about-note-title" className={styles.noteTitle}>
        {n.title}
      </p>
      <p className={styles.noteText}>{n.note}</p>
      {n.links && (
        <ul className={styles.noteLinks}>
          {n.links.map((l) => (
            <li key={l.to}>
              <Link href={l.to}>{l.label}</Link>
            </li>
          ))}
        </ul>
      )}
      {n.href &&
        (n.href.to === "/contact" ? (
          <DoorLink className={styles.noteLink}>Step through the door →</DoorLink>
        ) : (
          <Link href={n.href.to} className={styles.noteLink}>
            {n.href.label} →
          </Link>
        ))}
      <button ref={close} type="button" className={styles.noteClose} aria-label="Close the note" onClick={() => onClose(true)}>
        ×
      </button>
    </div>
  );
}

export function Remembers() {
  const layout = useLayout();
  const wrap = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [opening, setOpening] = useState(true);
  const finish = useCallback(() => setOpening(false), []);
  const { skip, go } = useRoomEngine(root, layout, setChapter, finish);
  const [open, setOpen] = useState<Open | null>(null);
  const router = useRouter();
  const walking = useRef(false);
  const walk = useCallback(() => {
    const st = root.current;
    const svg = st?.querySelector("svg");
    if (!st || !svg || walking.current) return;
    walking.current = true;
    setOpen(null);
    const leave = () => {
      cover();
      router.push("/contact");
    };
    if (calm()) return leave();
    // into the doorway: the room grows around you and the light from the door fills the page
    const door = svg.querySelector<SVGGraphicsElement>("[data-thing=door] path[pathLength]")!;
    const sb = svg.getBoundingClientRect();
    const db = door.getBoundingClientRect();
    const ox = db.left - sb.left + db.width / 2;
    const oy = db.top - sb.top + db.height * 0.55;
    st.style.setProperty("--ox", "50%");
    st.style.setProperty("--oy", "50%");
    st.dataset.walking = "";
    gsap
      .timeline({ onComplete: leave })
      // the doorway comes to the middle as you walk towards it, then fills the view
      .to(svg, { x: sb.width / 2 - ox, y: sb.height / 2 - oy, duration: 0.9, ease: "power2.inOut" }, 0)
      .to(svg, { scale: 7, transformOrigin: `${ox}px ${oy}px`, duration: 1.3, ease: "power3.in" }, 0.15)
      .to(st.querySelector("[data-doorlight]"), { opacity: 1, duration: 0.7, ease: "power1.in" }, 0.75);
  }, [router]);
  const [explored, setExplored] = useState(0);

  // the things already looked at keep their colour (this browser remembers them)
  useLayoutEffect(() => {
    const svg = root.current?.querySelector("svg");
    if (!svg || !layout) return;
    const seen = readExplored();
    const groups = Array.from(svg.querySelectorAll<SVGGElement>("[data-explore]"));
    // the drawing itself (pencil lines and the portrait), not the light or ghost lines around it
    const boxes = groups.map((g) => {
      const parts = Array.from(g.querySelectorAll<SVGGraphicsElement>("path[pathLength], image")).map((e) => e.getBBox());
      const x0 = Math.min(...parts.map((q) => q.x));
      const y0 = Math.min(...parts.map((q) => q.y));
      const k = parseFloat(g.getAttribute("transform")?.match(/scale\(([\d.]+)\)/)?.[1] ?? "1");
      return { x: x0, y: y0, w: Math.max(...parts.map((q) => q.x + q.width)) - x0, h: Math.max(...parts.map((q) => q.y + q.height)) - y0, k };
    });
    // hit areas: the drawing plus a margin, and never smaller than 32 px on screen, so small things are easy to tap
    const sizeHits = () => {
      const px = VIEW[layout].w / (svg.clientWidth || VIEW[layout].w); // svg units per screen pixel
      groups.forEach((g, i) => {
        const { x, y, w, h, k } = boxes[i];
        const m = Math.min(Math.max(4, 22 / k - Math.min(w, h) / 2), 14 / k);
        // shelf models sit too close to grow; the shelf's own note lists them all as links instead
        const min = /^proto|^medal$/.test(g.dataset.thing!) ? 0 : (32 * px) / k;
        const W = Math.max(w + m * 2, min);
        const H = Math.max(h + m * 2, min);
        const r = g.querySelector<SVGRectElement>("[data-hit]")!;
        r.setAttribute("x", String(x + w / 2 - W / 2));
        r.setAttribute("y", String(y + h / 2 - H / 2));
        r.setAttribute("width", String(W));
        r.setAttribute("height", String(H));
      });
    };
    sizeHits();
    groups.forEach((g) => g.toggleAttribute("data-explored", seen.includes(g.dataset.thing!)));
    setExplored(seen.filter((id) => objectNotes[id]).length);
    const ro = new ResizeObserver(sizeHits);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [layout]);

  const explore = useCallback((g: SVGGElement) => {
    const st = root.current!;
    const id = g.dataset.thing!;
    const sb = st.getBoundingClientRect();
    const hb = (g.querySelector("[data-hit]") ?? g).getBoundingClientRect();
    const cardW = Math.min(280, sb.width - 16);
    const left = Math.max(8, Math.min(sb.width - cardW - 8, hb.left - sb.left + hb.width / 2 - cardW / 2));
    const below = hb.top - sb.top < sb.height * 0.42;
    const top = below ? hb.bottom - sb.top + 8 : hb.top - sb.top - 8;
    setOpen({ id, left, top, below });
    g.setAttribute("data-explored", "");
    const seen = readExplored();
    if (!seen.includes(id)) {
      seen.push(id);
      try {
        localStorage.setItem(EXPLORED, JSON.stringify(seen));
      } catch {}
    }
    setExplored(seen.filter((x) => objectNotes[x]).length);
  }, []);

  const closeNote = useCallback((refocus: boolean) => {
    setOpen((o) => {
      if (o && refocus) root.current?.querySelector<SVGGElement>(`[data-thing="${o.id}"]`)?.focus({ preventScroll: true });
      return null;
    });
  }, []);

  // the dust only drifts while the room is on screen
  useEffect(() => {
    const st = root.current;
    if (!st) return;
    const io = new IntersectionObserver(([e]) => st.toggleAttribute("data-off", !e.isIntersecting));
    io.observe(st);
    return () => io.disconnect();
  }, []);

  // a new chapter puts the note away
  useEffect(() => setOpen(null), [chapter]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.("[data-note], [data-explore]")) setOpen(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  // the whole room fits in the first screen: its width follows the height left under the heading
  useLayoutEffect(() => {
    const w = wrap.current;
    const st = root.current;
    if (!w || !st || !layout) return;
    const size = () => {
      const top = st.getBoundingClientRect().top + window.scrollY;
      const below = (tabs.current?.offsetHeight ?? 56) + 24;
      const avail = window.innerHeight - top - below;
      const { w: vw, h: vh } = VIEW[layout];
      // a very short screen (a phone on its side) can't hold the whole room usefully: use the width and scroll instead
      if (avail < 300) w.style.removeProperty("--fit");
      else w.style.setProperty("--fit", `${Math.max(240, Math.floor((avail * vw) / vh))}px`);
    };
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, [layout]);

  useEffect(() => {
    if (!opening) return;
    const key = (e: globalThis.KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [opening, skip]);

  return (
    <Walk.Provider value={walk}>
      <div className={styles.remembers}>
        <div ref={wrap} className={styles.stageWrap}>
          <div
            ref={root}
            className={styles.stage}
            data-ready={layout ? "" : undefined}
            onClick={(e) => {
              if (opening) return skip();
              const g = (e.target as Element).closest<SVGGElement>("[data-explore]");
              if (g) explore(g);
            }}
            onKeyDown={(e) => {
              const g = (e.target as Element).closest<SVGGElement>("[data-explore]");
              if (!g || opening || (e.key !== "Enter" && e.key !== " ")) return;
              e.preventDefault();
              explore(g);
            }}
          >
            {layout && <Room layout={layout} />}
            <span className={styles.doorLight} data-doorlight aria-hidden="true" />
            {open && <NoteCard open={open} onClose={closeNote} />}
            {!opening && (
              <p className={styles.explored} aria-live="polite">
                {explored ? `${explored} of ${TOTAL} things remembered` : "look closer at anything in the room"}
              </p>
            )}
            {opening && (
              <button
                type="button"
                className={styles.skip}
                onClick={(e) => {
                  e.stopPropagation();
                  skip();
                }}
              >
                skip the drawing →
              </button>
            )}
          </div>
          <div ref={tabs} className={styles.controls}>
            <PaperRoll chapter={Math.max(chapter, 1)} go={go} active={!opening} />
          </div>
          <p className={styles.srOnly}>{OPENING.join(" ")}</p>
        </div>
        <Page chapter={Math.max(chapter, 1)} shown={chapter > 0} />
      </div>
    </Walk.Provider>
  );
}
