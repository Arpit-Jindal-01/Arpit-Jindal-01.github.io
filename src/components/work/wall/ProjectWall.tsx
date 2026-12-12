"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Pt } from "@/components/corridor/sketch";
import { DRAWER_LABEL, H, LAMP, NECK, NOTEBOOK, SCREEN, SEAT, SHEET, SIGN, W, WALL_AREA, board, chair, desk, fixings, glass, hands, head, lamp, lampLight, monitor, room, things, torso, type Part, type Shade } from "./desk-art";
import { Notebook, type NotebookHandle } from "./Notebook";
import { drawer as drawerSound, keys, lampSwitch, pencil } from "@/components/sound/sound";
import { ProjectSymbol } from "./Symbols";
import { PER_PAGE, previewSources, wallItems, type WallItem } from "./wall-data";
import s from "./wall.module.css";

/**
 * THE WORK ROOM: one illustrated developer's studio.
 *
 * One wall of one room. Left: the project board, six pencil frames (three across, two down)
 * from data/projects.ts on a board mounted above a ledge; more projects go to archive pages,
 * never into smaller frames. Centre: the workstation, where Arpit (a fictional drawing, seen
 * from behind) codes at the monitor. Right: the project sheet clipped to the wall, under a
 * small lit CURRENTLY RUNNING sign naming what is on the screen; the desk drawer labelled
 * UPCOMING PROJECTS opens the note about what is next. Choosing a frame lights it, he turns to the screen and
 * types, the monitor loads that project's real interface and the sheet fills in.
 */

const ITEMS = wallItems();
/** Shared with BackToWorkshop: coming back from a case study brings that project back on screen. */
const BACK_KEY = "c2-work-drawer";
/** He leans from the chair's seat. */
const ORIGIN = `${SEAT[0]} ${SEAT[1]}`;
const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const n1 = (n: number) => Math.round(n * 10) / 10;
const pts = (p: Pt[]) => p.map((q) => `${n1(q[0])},${n1(q[1])}`).join(" ");
/** Art coordinates → percentages of the full drawing (for HTML inside it). */
const pct = (x: number, y: number, w: number, h: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` }) as CSSProperties;
/** Art coordinates for HTML beside the drawing: wall.module.css maps them through the crop. */
const at = (x: number, y: number, w: number, h: number) => ({ "--ax": x, "--ay": y, "--aw": w, "--ah": h }) as CSSProperties;

function Shades({ id, list }: { id: string; list: Shade[] }) {
  return (
    <>
      <defs>
        {list.map((q, i) => (
          <clipPath key={i} id={`${id}-${i}`}>
            <polygon points={pts(q.pts)} />
          </clipPath>
        ))}
      </defs>
      {list.map((q, i) => (
        <path key={i} d={q.d} clipPath={`url(#${id}-${i})`} className={s.hatch} data-tone={q.tone} />
      ))}
    </>
  );
}
function Drawn({ id, part }: { id: string; part: Part }) {
  return (
    <g>
      {part.paper.map((q, i) => (
        <polygon key={i} points={pts(q)} className={s.paper} />
      ))}
      <Shades id={id} list={part.shade} />
      <path d={part.line} className={s.line} />
      <path d={part.heavy} className={s.heavy} />
    </g>
  );
}

type StudioRefs = { body: React.Ref<SVGGElement>; lean: React.Ref<SVGGElement>; look: React.Ref<SVGGElement>; left: React.Ref<SVGGElement>; right: React.Ref<SVGGElement> };
/** The studio drawing. What moves: him (body, lean, a glance, hands) and the lamp's arm and head (CSS). */
function Studio({ refs }: { refs: StudioRefs }) {
  const id = useId().replace(/:/g, "");
  const [ex, ey] = LAMP.elbow, [jx, jy] = LAMP.joint;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={s.art} aria-hidden="true" focusable="false">
      <Drawn id={`${id}r`} part={room} />
      <Drawn id={`${id}p`} part={board} />
      <Drawn id={`${id}f`} part={fixings} />
      <Drawn id={`${id}m`} part={monitor} />
      <g className={s.glass}>
        <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} className={s.glassFill} />
        <Shades id={`${id}g`} list={[glass.dark]} />
        <path d={glass.glint} className={s.glint} />
      </g>
      <Drawn id={`${id}d`} part={desk} />
      <Drawn id={`${id}t`} part={things} />
      <defs>
        <linearGradient id={`${id}lg`} gradientUnits="userSpaceOnUse" x1={jx} y1={jy + 38} x2={jx} y2={jy + 234}>
          <stop offset="0" stopColor="#f6c98a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f6c98a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g data-lamp-art>
        <Drawn id={`${id}l1`} part={lamp.base} />
        <g className={s.lampArm} style={{ transformOrigin: `${ex}px ${ey}px` }}>
          <Drawn id={`${id}l2`} part={lamp.arm} />
          <g className={s.lampHead} style={{ transformOrigin: `${jx}px ${jy}px` }}>
            <path d={lampLight.cone} fill={`url(#${id}lg)`} className={s.cone} />
            <Drawn id={`${id}l3`} part={lamp.head} />
            <ellipse {...lampLight.bulb} className={s.bulb} />
          </g>
        </g>
      </g>
      <g ref={refs.body}>
      <Drawn id={`${id}s`} part={chair.seat} />
      <g ref={refs.lean} className={s.lean}>
        <Drawn id={`${id}o`} part={torso} />
        <g className={s.head} style={{ transformOrigin: `${NECK[0]}px ${NECK[1]}px` }}>
          <g ref={refs.look}>
            <Drawn id={`${id}h`} part={head} />
          </g>
        </g>
        <g ref={refs.left}>
          <polygon points={pts(hands.leftShape)} className={s.paper} />
          <path d={hands.left} className={s.heavy} />
        </g>
        <g ref={refs.right}>
          <polygon points={pts(hands.rightShape)} className={s.paper} />
          <path d={hands.right} className={s.heavy} />
        </g>
      </g>
      <Drawn id={`${id}b`} part={chair.back} />
      </g>
    </svg>
  );
}

function Screen({ item }: { item: WallItem }) {
  const p = item.preview;
  if (p.kind === "browser" || p.kind === "window") {
    return (
      <div className={s.app} data-kind={p.kind}>
        <div className={s.appBar}>
          <span className={s.dots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className={s.appAddress}>{p.url ?? p.title}</span>
        </div>
        <div className={s.appShot}>
          <Image src={p.shot.src} alt={p.shot.alt} fill sizes="(max-width: 760px) 60vw, 420px" className={s.shotTop} />
        </div>
      </div>
    );
  }
  if (p.kind === "logo") {
    return (
      <div className={s.logoScreen} style={{ background: p.bg, "--zoom": p.zoom } as CSSProperties} data-kind="logo">
        <div className={s.logoBox} data-fill={p.fill ? "" : undefined}>
          <Image src={p.shot.src} alt={p.shot.alt} fill sizes="(max-width: 760px) 70vw, 460px" className={p.fill ? s.logoCover : s.logoFit} />
        </div>
      </div>
    );
  }
  if (p.kind === "phones") {
    return (
      <div className={s.phones}>
        {p.shots.map((q, i) => (
          <div key={q.src} className={s.phone} style={{ "--i": i } as CSSProperties}>
            <Image src={q.src} alt={q.alt} fill sizes="(max-width: 760px) 20vw, 120px" className={s.shotTop} />
          </div>
        ))}
      </div>
    );
  }
  if (p.kind === "terminal") {
    return (
      <div className={s.term}>
        <div className={s.termBar}>
          <span className={s.dots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>{p.title}</span>
        </div>
        <div className={s.termBody}>
          {p.shots.map((q) => (
            <div key={q.src} className={s.termShot} style={{ aspectRatio: `${q.w} / ${q.h}` }}>
              <Image src={q.src} alt={q.alt} fill sizes="(max-width: 760px) 60vw, 420px" className={s.shotContain} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  // no screens published: a clean card built only from the project's own data
  return (
    <div className={s.placeholder}>
      <ProjectSymbol kind={item.symbol} />
      <p className={s.phName}>{item.name}</p>
      <p className={s.phLine}>{item.tagline}</p>
      <p className={s.phNote}>No screens to show here yet.</p>
    </div>
  );
}

type Layer = { id: string; n: number };

export function ProjectWall({ items = ITEMS }: { items?: WallItem[] }) {
  const [sel, setSel] = useState<string | null>(null);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [cooking, setCooking] = useState(false);
  const [page, setPage] = useState(0);
  /** The screen's first light (only when it switches on from off). */
  const [flash, setFlash] = useState(0);
  /** The blueprint moment after a choice: a key to restart it, and the construction line to draw. */
  const [bp, setBp] = useState<null | { n: number; line: null | { w: number; h: number; x1: number; y1: number; x2: number; y2: number } }>(null);
  const body = useRef<SVGGElement>(null);
  const look = useRef<SVGGElement>(null);
  const idle = useRef<{ timer?: number; tw?: gsap.core.Timeline | null }>({});
  const bpTimer = useRef<number | undefined>(undefined);
  const lampWasOn = useRef(false);
  const notebook = useRef<NotebookHandle>(null);
  const lean = useRef<SVGGElement>(null);
  const left = useRef<SVGGElement>(null);
  const right = useRef<SVGGElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const station = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const prune = useRef<number | undefined>(undefined);
  const count = useRef(0);
  const cookBtn = useRef<HTMLButtonElement>(null);
  const cookNote = useRef<HTMLDivElement>(null);
  const item = items.find((i) => i.id === sel) ?? null;
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const onPage = items.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const pageOf = (id: string) => Math.floor(items.findIndex((i) => i.id === id) / PER_PAGE);

  /**
   * His working life between choices: now and then a burst of typing, a glance, a small shift in
   * the chair, a stretch. One small action at a time, at uneven intervals, never a loop you can
   * see repeating. A choice stops it (see react) and it picks up again afterwards.
   */
  const stopIdle = useCallback(() => {
    window.clearTimeout(idle.current.timer);
    idle.current.tw?.kill();
    idle.current.tw = null;
  }, []);
  const scheduleIdle = useCallback(
    (delay?: number, first = false) => {
      window.clearTimeout(idle.current.timer);
      if (calm()) return;
      idle.current.timer = window.setTimeout(() => {
        if (document.hidden) return scheduleIdle();
        const hs = [left.current, right.current];
        const t = gsap.timeline({ defaults: { ease: "sine.inOut" }, onComplete: () => scheduleIdle() });
        const roll = first ? 0 : Math.random();
        if (roll < 0.52) {
          // typing: two hands, slightly out of step
          const n = 6 + Math.round(Math.random() * 10);
          t.to(right.current, { y: -1.6, duration: 0.09, repeat: n, yoyo: true }, 0);
          t.to(left.current, { y: -1.3, duration: 0.11, repeat: n - 2, yoyo: true }, 0.05);
          t.to(hs, { y: 0, duration: 0.15 });
        } else if (roll < 0.68) {
          // a glance aside, and back
          const a = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 2);
          t.to(look.current, { rotate: a, svgOrigin: `${NECK[0]} ${NECK[1]}`, duration: 0.7 }).to(look.current, { rotate: 0, svgOrigin: `${NECK[0]} ${NECK[1]}`, duration: 0.8 }, "+=1.1");
        } else if (roll < 0.82) {
          // a small turn of the chair
          const a = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5);
          t.to(body.current, { rotate: a, svgOrigin: `${SEAT[0]} ${SEAT[1] + 30}`, duration: 1.1 }).to(body.current, { rotate: 0, svgOrigin: `${SEAT[0]} ${SEAT[1] + 30}`, duration: 1.3 }, "+=0.8");
        } else if (roll < 0.92) {
          // a stretch: sit back, head back, then forward again
          t.to(body.current, { y: -2.5, duration: 0.9, ease: "sine.out" }, 0)
            .to(look.current, { rotate: -3, svgOrigin: `${NECK[0]} ${NECK[1]}`, duration: 0.9 }, 0)
            .to(body.current, { y: 0, duration: 1.1 }, "+=0.9")
            .to(look.current, { rotate: 0, svgOrigin: `${NECK[0]} ${NECK[1]}`, duration: 1.1 }, "<");
        } else {
          // settle: lean in a touch
          t.to(lean.current, { rotate: "+=0.4", svgOrigin: ORIGIN, duration: 1 }).to(lean.current, { rotate: "-=0.4", svgOrigin: ORIGIN, duration: 1.2 }, "+=1.5");
        }
        idle.current.tw = t;
      }, delay ?? 2200 + Math.random() * 4200);
    },
    [],
  );

  /** His reaction: turn to the screen (CSS, via data-look), straighten and lean in, type a little, settle. */
  const react = useCallback((first: boolean) => {
    tl.current?.kill();
    stopIdle();
    const hs = [left.current, right.current];
    if (calm()) {
      gsap.set(hs, { y: 0 });
      gsap.set([look.current, body.current], { rotate: 0, y: 0 });
      return;
    }
    const typing = (on: boolean) => () => root.current?.toggleAttribute("data-typing", on);
    const t = gsap.timeline({ defaults: { ease: "sine.inOut" }, onInterrupt: typing(false), onComplete: () => scheduleIdle() });
    t.to([look.current, body.current], { rotate: 0, y: 0, svgOrigin: `${NECK[0]} ${NECK[1]}`, duration: 0.3 }, 0);
    t.call(() => keys(10, 0.95), [], first ? 0.4 : 0.15);
    t.set(hs, { y: 0 });
    t.to(lean.current, { rotate: first ? 1.2 : 0.5, svgOrigin: ORIGIN, duration: first ? 0.45 : 0.25 }, 0);
    t.call(typing(true), [], first ? 0.4 : 0.15);
    t.to(right.current, { y: -1.8, duration: 0.08, repeat: 11, yoyo: true }, first ? 0.4 : 0.15);
    t.to(left.current, { y: -1.5, duration: 0.1, repeat: 9, yoyo: true }, first ? 0.46 : 0.2);
    t.to(hs, { y: 0, duration: 0.12 });
    t.call(typing(false));
    // one small shift of posture later, then still
    t.to(lean.current, { rotate: 0.7, svgOrigin: ORIGIN, duration: 1.4 }, "+=3.5");
    tl.current = t;
  }, [stopIdle, scheduleIdle]);

  /** The blueprint moment: the room turns to a technical drawing for a breath, the chosen frame keeps its colour, a construction line runs from it to the screen. */
  const blueprint = useCallback((id: string, n: number) => {
    window.clearTimeout(bpTimer.current);
    let line = null;
    const st = station.current;
    const f = document.querySelector(`[data-frame="${id}"] [class*=canvas]`);
    const sc = document.querySelector("[data-screen]");
    if (st && f && sc && window.matchMedia("(min-width: 1024px)").matches) {
      const o = st.getBoundingClientRect(), a = f.getBoundingClientRect(), b = sc.getBoundingClientRect();
      line = { w: Math.round(o.width), h: Math.round(o.height), x1: Math.round(a.right - o.left), y1: Math.round(a.top + a.height / 2 - o.top), x2: Math.round(b.left - o.left), y2: Math.round(b.top + b.height / 2 - o.top) };
    }
    setBp({ n, line });
    pencil(0.6);
    bpTimer.current = window.setTimeout(() => setBp((x) => (x?.n === n ? null : x)), 1150);
  }, []);

  const choose = useCallback(
    (id: string, how: "click" | "restore" = "click") => {
      if (id === sel) return;
      const first = sel === null;
      setSel(id);
      setCooking(false);
      count.current += 1;
      const layer = { id, n: count.current };
      // the new screen fades in over the old one; the old is dropped once it is covered
      setLayers((l) => [...l.slice(-1), layer]);
      window.clearTimeout(prune.current);
      prune.current = window.setTimeout(() => setLayers((l) => l.filter((x) => x.n === layer.n)), 520);
      if (first && how === "click" && !calm()) setFlash((f) => f + 1);
      if (!lampWasOn.current) lampSwitch();
      lampWasOn.current = true;
      if (how === "click" && !calm()) blueprint(id, count.current);
      if (how === "restore") {
        gsap.set(lean.current, { rotate: 0.7, svgOrigin: ORIGIN });
        return;
      }
      react(first);
      // below the desktop layout the wall is under the desk: bring the screen into view, clear of the header
      const c = station.current;
      if (c && window.matchMedia("(max-width: 1023px)").matches) {
        const r = c.getBoundingClientRect();
        const top = (document.querySelector("header")?.getBoundingClientRect().bottom ?? 64) + 10;
        if (r.top < top - 4 || r.top > window.innerHeight * 0.35) window.scrollTo({ top: window.scrollY + r.top - top, behavior: calm() ? "auto" : "smooth" });
      }
    },
    [sel, react, blueprint],
  );

  const off = useCallback(() => {
    tl.current?.kill();
    root.current?.removeAttribute("data-typing");
    setSel(null);
    setLayers([]);
    setBp(null);
    if (lampWasOn.current) lampSwitch();
    lampWasOn.current = false;
    scheduleIdle();
    if (calm()) gsap.set(lean.current, { rotate: 0, svgOrigin: ORIGIN });
    else gsap.to(lean.current, { rotate: 0, svgOrigin: ORIGIN, duration: 0.35, ease: "sine.inOut" });
  }, [scheduleIdle]);

  // back from a case study: that project is on the screen again, its frame focused
  useLayoutEffect(() => {
    let back: string | null = null;
    try {
      back = sessionStorage.getItem(BACK_KEY);
      sessionStorage.removeItem(BACK_KEY);
    } catch {}
    if (back && items.some((i) => i.id === back)) {
      setPage(pageOf(back));
      choose(back, "restore");
      requestAnimationFrame(() => (document.querySelector(`[data-frame="${back}"]`) as HTMLElement | null)?.focus());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // he is already at work when you come in
  useEffect(() => {
    scheduleIdle(500, true);
    return () => {
      stopIdle();
      tl.current?.kill();
      window.clearTimeout(prune.current);
      window.clearTimeout(bpTimer.current);
    };
  }, [scheduleIdle, stopIdle]);

  // the frames' pencil lines can draw themselves (CSS): measure every line as length 1
  useEffect(() => {
    root.current?.querySelectorAll("[data-frames] svg[data-symbol] :is(path, line, polyline, polygon, circle, ellipse, rect)").forEach((e) => e.setAttribute("pathLength", "1"));
  }, [page]);

  // Escape: fold the cooking note, or switch the screen off
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (cooking) {
        setCooking(false);
        cookBtn.current?.focus();
      } else if (sel && (document.activeElement as HTMLElement | null)?.closest("[data-wall]")) off();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cooking, sel, off]);

  // the cooking note: focus moves into it; a click outside folds it
  useEffect(() => {
    if (!cooking) return;
    cookNote.current?.querySelector<HTMLElement>("[data-cook-title]")?.focus();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!cookNote.current?.contains(t) && !cookBtn.current?.contains(t)) setCooking(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [cooking]);

  const warm = (it: WallItem) => {
    for (const src of previewSources(it.preview)) {
      const im = new window.Image();
      im.src = src;
    }
  };

  // arrow keys move between the frames on this page
  const onFrameKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const k = e.key;
    const n = onPage.length;
    const list = e.currentTarget.closest("ol");
    const cols = list ? getComputedStyle(list).gridTemplateColumns.split(" ").length : 3;
    const to = k === "ArrowRight" ? i + 1 : k === "ArrowLeft" ? i - 1 : k === "ArrowDown" ? i + cols : k === "ArrowUp" ? i - cols : k === "Home" ? 0 : k === "End" ? n - 1 : null;
    if (to === null) return;
    e.preventDefault();
    const j = Math.max(0, Math.min(n - 1, to));
    (document.querySelector(`[data-frame="${onPage[j].id}"]`) as HTMLElement | null)?.focus();
  };

  // the lamp turns to the monitor when something is on it, a little differently for each frame's column
  const col = sel ? items.findIndex((i) => i.id === sel) % 3 : 1;
  const lampStyle = { "--arm": sel ? "-3deg" : "0deg", "--lamp": sel ? `${-66 + (col - 1) * 4}deg` : "0deg" } as CSSProperties;
  const openCooking = () => {
    if (!cooking) drawerSound(0.35);
    setCooking((c) => !c);
  };

  const tabName = (k: number) => (k === 0 ? "Main wall" : pages > 2 ? `Archive ${k}` : "Archive");

  return (
    <div ref={root} className={s.wall} style={lampStyle} data-wall data-selected={sel ?? undefined} data-look={sel ? "screen" : "wall"} data-lamp={sel ? "on" : "off"} data-blueprint={bp ? "" : undefined}>
      <div ref={station} className={s.station} data-workstation>
        <div className={s.artBox}>
          <div className={s.full}>
            <Studio refs={{ body, lean, look, left, right }} />
            <div className={s.dim} aria-hidden="true" />
            {bp && <div key={bp.n} className={s.bpArt} aria-hidden="true" />}
            <div id="wall-screen" className={s.screen} style={pct(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h)} data-screen data-on={sel ? "" : undefined} role="region" aria-label={item ? `On the screen: ${item.name}` : "The screen is off"}>
              {!sel && (
                <>
                  <div className={s.editor} aria-hidden="true" data-editor>
                    {[0.62, 0.4, 0.78, 0.3, 0.55, 0.7, 0.24].map((w, i) => (
                      <i key={i} style={{ "--w": w, "--x": i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2 } as CSSProperties} />
                    ))}
                    <b className={s.caret} />
                  </div>
                  <p className={s.idle} data-idle>
                    pick a project on the board
                  </p>
                </>
              )}
              {layers.map((l) => {
                const it = items.find((i) => i.id === l.id);
                return it ? (
                  <div key={l.n} className={s.layer} data-layer={l.id}>
                    <Screen item={it} />
                  </div>
                ) : null;
              })}
              {flash > 0 && <span key={flash} className={s.flash} aria-hidden="true" />}
            </div>
            <div className={s.sign} style={pct(SIGN.x, SIGN.y, SIGN.w, SIGN.h)} data-running={item?.id ?? ""} aria-hidden="true">
              <span className={s.signTop}>
                <span className={s.lamp} data-off={item ? undefined : ""} />
                currently running
              </span>
              <span className={s.signName}>{item ? item.title : "standby"}</span>
            </div>
            <div className={s.invention} style={pct(DRAWER_LABEL.x - 14, DRAWER_LABEL.y - 22, DRAWER_LABEL.w + 22, DRAWER_LABEL.h + 32)} aria-hidden="true" data-invention>
              <span className={s.peek} />
              <span className={s.steam}>
                <i />
                <i />
                <i />
              </span>
              <span className={s.pilot} />
              <span className={s.progress}>
                <i />
              </span>
            </div>
            <button ref={cookBtn} type="button" className={s.cookTag} style={pct(DRAWER_LABEL.x, DRAWER_LABEL.y, DRAWER_LABEL.w, DRAWER_LABEL.h)} data-cooking-tag aria-expanded={cooking} aria-controls="wall-cooking" onClick={openCooking}>
              upcoming projects
            </button>
            <button type="button" className={s.notebookBtn} style={pct(NOTEBOOK.x, NOTEBOOK.y, NOTEBOOK.w, NOTEBOOK.h)} data-notebook-open aria-haspopup="dialog" onClick={(e) => notebook.current?.open(e.currentTarget)}>
              <span className={s.srOnly}>Open the inventor&apos;s notebook</span>
            </button>
          </div>
        </div>

        {bp?.line && (
          <svg key={bp.n} className={s.bpLines} viewBox={`0 0 ${bp.line.w} ${bp.line.h}`} aria-hidden="true">
            <circle cx={bp.line.x1} cy={bp.line.y1} r="5" pathLength={1} />
            <path d={`M${bp.line.x1 + 6} ${bp.line.y1}C${bp.line.x1 + 80} ${bp.line.y1} ${bp.line.x2 - 90} ${bp.line.y2} ${bp.line.x2 - 4} ${bp.line.y2}`} pathLength={1} />
            <path d={`M${bp.line.x2 - 12} ${bp.line.y2 - 6}L${bp.line.x2 - 3} ${bp.line.y2}L${bp.line.x2 - 12} ${bp.line.y2 + 6}`} pathLength={1} />
          </svg>
        )}
        <section className={s.panel} style={at(WALL_AREA.x, WALL_AREA.y, WALL_AREA.w, WALL_AREA.h)} data-panel aria-labelledby="wall-title">
          {bp && <span key={bp.n} className={s.bpPanel} aria-hidden="true" />}
          <div className={s.panelHead}>
            <h2 id="wall-title" className={s.panelTitle}>
              Project wall
            </h2>
            {pages > 1 && (
              <div className={s.tabs} role="group" aria-label="Wall pages">
                {Array.from({ length: pages }, (_, k) => (
                  <button key={k} type="button" className={s.tab} data-page-tab={k} aria-pressed={page === k} onClick={() => setPage(k)}>
                    {tabName(k)}
                    {k > 0 && <span className={s.tabCount}> · {items.slice(k * PER_PAGE, k * PER_PAGE + PER_PAGE).length}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          <ol className={s.frames} aria-label={tabName(page)} data-frames data-page={page}>
            {Array.from({ length: PER_PAGE }, (_, k) => {
              const it = onPage[k];
              if (!it) return <li key={`empty-${k}`} className={s.empty} aria-hidden="true" />;
              return (
                <li key={it.id} className={s.slot}>
                  <button
                    type="button"
                    className={s.frame}
                    data-frame={it.id}
                    data-active={sel === it.id ? "" : undefined}
                    aria-pressed={sel === it.id}
                    aria-controls="wall-screen"
                    aria-describedby={`wall-d-${it.id}`}
                    onClick={() => (sel === it.id ? null : choose(it.id))}
                    onPointerEnter={() => warm(it)}
                    onFocus={() => warm(it)}
                    onKeyDown={(e) => onFrameKey(e, k)}
                  >
                    <span className={s.canvas}>
                      <ProjectSymbol kind={it.symbol} />
                      {it.stack.slice(0, 2).map((t, j) => (
                        <span key={t} className={s.anno} data-a={j} aria-hidden="true">
                          {j === 0 ? `${t} ↘` : `↖ ${t}`}
                        </span>
                      ))}
                      {/^client/i.test(it.kicker) && (
                        <span className={s.badge} data-client>
                          client project
                        </span>
                      )}
                    </span>
                    <span className={s.label}>
                      <span className={s.num}>{it.number}</span>
                      <span className={s.title}>{it.title}</span>
                    </span>
                    <span className={s.note} aria-hidden="true">
                      {it.kicker.split(" · ")[0]}
                    </span>
                    <span id={`wall-d-${it.id}`} className={s.srOnly}>
                      {it.tagline}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <div className={s.card} style={at(SHEET.x, SHEET.y, SHEET.w, SHEET.h)} data-info aria-live="polite">
          {item ? (
            <div key={item.id} className={s.cardIn}>
              <p className={s.cardKicker}>
                <span>{item.number}</span> {item.kicker}
              </p>
              <h2 className={s.cardName}>{item.name}</h2>
              <p className={s.cardLine}>{item.tagline}</p>
              <p className={s.cardMeta}>
                {item.status.includes(item.year) ? item.status : `${item.status} · ${item.year}`}
              </p>
              <Link href={`/work/${item.id}`} className={s.explore} data-explore>
                Explore project <span aria-hidden="true">→</span>
              </Link>
            </div>
          ) : (
            <p className={s.cardIdle}>
              Pick a project on the board, and it opens on the screen.<span aria-hidden="true"> ←</span>
            </p>
          )}
        </div>

        {cooking && (
          <div ref={cookNote} id="wall-cooking" className={s.cookNote} style={at(DRAWER_LABEL.x + DRAWER_LABEL.w - 300, DRAWER_LABEL.y - 10, 300, 0)} data-cooking role="group" aria-labelledby="wall-cooking-title">
            <p id="wall-cooking-title" className={s.cookKicker} tabIndex={-1} data-cook-title>
              Upcoming projects
            </p>
            <svg className={s.unfinished} viewBox="0 0 240 92" aria-hidden="true">
              <path className={s.bpGrid} d="M0 23h240M0 46h240M0 69h240M40 0v92M80 0v92M120 0v92M160 0v92M200 0v92" />
              <path className={s.bpInk} d="M54 70V34h86v36M54 34l18-16h86l-18 16M158 18v36l-18 16" pathLength={1} />
              <path className={s.bpDash} d="M72 52h40M72 60h26M178 30h34M178 30v40M174 70h40" />
              <circle className={s.bpDash} cx="196" cy="50" r="10" />
              <text x="190" y="54" className={s.bpQ}>
                ?
              </text>
              <text x="58" y="86" className={s.bpTag}>
                rev. 0 · not ready
              </text>
            </svg>
            <p className={s.cookCall}>THIS ONE ISN&apos;T READY YET.</p>
            <p className={s.cookLine}>But the next great idea might come from you.</p>
            <Link href="/contact" className={s.cookGo} data-cook-contact>
              Start a project with me <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>
      <button type="button" className={s.notebookMobile} data-notebook-open-m aria-haspopup="dialog" onClick={(e) => notebook.current?.open(e.currentTarget)}>
        Open the inventor&apos;s notebook <span aria-hidden="true">→</span>
      </button>
      <Notebook ref={notebook} order={items.map((i) => i.id)} />
    </div>
  );
}
