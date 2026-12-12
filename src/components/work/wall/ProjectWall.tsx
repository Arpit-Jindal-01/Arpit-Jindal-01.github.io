"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Pt } from "@/components/corridor/sketch";
import { CARD, H, NECK, NOTE, SCREEN, W, WALL_AREA, arm, cabinet, chair, cup, desk, glass, hands, head, monitor, notePin, panel, panelShadow, room, things, torso, type Part, type Shade } from "./desk-art";
import { ProjectSymbol } from "./Symbols";
import { PER_PAGE, previewSources, wallItems, type WallItem } from "./wall-data";
import s from "./wall.module.css";

/**
 * THE WORK ROOM: one illustrated developer's studio.
 *
 * On the back wall hangs the Project Wall, a framed panel of six pencil frames (three across,
 * two down) from data/projects.ts; more projects go to archive pages, never into smaller frames.
 * At the workstation, Arpit (a fictional drawing, seen from behind) codes at a large monitor.
 * Choosing a frame lights it, he turns to the screen and types, and the monitor loads that
 * project's real interface; a card on the desk gives its title, line, status and EXPLORE
 * PROJECT. A note pinned above the desk says what is cooking (nothing invented).
 */

const ITEMS = wallItems();
/** Shared with BackToWorkshop: coming back from a case study brings that project back on screen. */
const BACK_KEY = "c2-work-drawer";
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

/** The studio drawing. Only his head, his lean and his hands move (see ProjectWall). */
function Studio({ refs }: { refs: { lean: React.Ref<SVGGElement>; left: React.Ref<SVGGElement>; right: React.Ref<SVGGElement> } }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={s.art} aria-hidden="true" focusable="false">
      <Drawn id={`${id}r`} part={room} />
      <Shades id={`${id}w`} list={[panelShadow]} />
      <Drawn id={`${id}p`} part={panel} />
      <Drawn id={`${id}k`} part={cabinet} />
      <Drawn id={`${id}c`} part={cup} />
      <Drawn id={`${id}m`} part={monitor} />
      <g className={s.glass}>
        <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} className={s.glassFill} />
        <Shades id={`${id}g`} list={[glass.dark]} />
        <path d={glass.glint} className={s.glint} />
      </g>
      <Drawn id={`${id}d`} part={desk} />
      <Drawn id={`${id}t`} part={things} />
      <Drawn id={`${id}s`} part={chair.seat} />
      <g ref={refs.lean} className={s.lean}>
        <Drawn id={`${id}o`} part={torso} />
        <g className={s.head} style={{ transformOrigin: `${NECK[0]}px ${NECK[1]}px` }}>
          <Drawn id={`${id}h`} part={head} />
        </g>
        <Drawn id={`${id}a`} part={arm} />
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
      <path d={notePin} className={s.heavy} />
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

  /** His reaction: turn to the screen (CSS, via data-look), straighten and lean in, type a little, settle. */
  const react = useCallback((first: boolean) => {
    tl.current?.kill();
    const hs = [left.current, right.current];
    if (calm()) {
      gsap.set(hs, { y: 0 });
      return;
    }
    const typing = (on: boolean) => () => root.current?.toggleAttribute("data-typing", on);
    const t = gsap.timeline({ defaults: { ease: "sine.inOut" }, onInterrupt: typing(false) });
    t.set(hs, { y: 0 });
    t.to(lean.current, { rotate: first ? 1.2 : 0.5, svgOrigin: "672 500", duration: first ? 0.45 : 0.25 }, 0);
    t.call(typing(true), [], first ? 0.4 : 0.15);
    t.to(right.current, { y: -1.8, duration: 0.08, repeat: 11, yoyo: true }, first ? 0.4 : 0.15);
    t.to(left.current, { y: -1.5, duration: 0.1, repeat: 9, yoyo: true }, first ? 0.46 : 0.2);
    t.to(hs, { y: 0, duration: 0.12 });
    t.call(typing(false));
    // one small shift of posture later, then still
    t.to(lean.current, { rotate: 0.7, svgOrigin: "672 500", duration: 1.4 }, "+=3.5");
    tl.current = t;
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
      if (how === "restore") {
        gsap.set(lean.current, { rotate: 0.7, svgOrigin: "672 500" });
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
    [sel, react],
  );

  const off = useCallback(() => {
    tl.current?.kill();
    root.current?.removeAttribute("data-typing");
    setSel(null);
    setLayers([]);
    if (calm()) gsap.set(lean.current, { rotate: 0, svgOrigin: "672 500" });
    else gsap.to(lean.current, { rotate: 0, svgOrigin: "672 500", duration: 0.35, ease: "sine.inOut" });
  }, []);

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

  useEffect(
    () => () => {
      tl.current?.kill();
      window.clearTimeout(prune.current);
    },
    [],
  );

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

  const tabName = (k: number) => (k === 0 ? "Main wall" : pages > 2 ? `Archive ${k}` : "Archive");

  return (
    <div ref={root} className={s.wall} data-wall data-selected={sel ?? undefined} data-look={sel ? "screen" : "wall"}>
      <div ref={station} className={s.station} data-workstation>
        <div className={s.artBox}>
          <div className={s.full}>
            <Studio refs={{ lean, left, right }} />
            <div id="wall-screen" className={s.screen} style={pct(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h)} data-screen data-on={sel ? "" : undefined} role="region" aria-label={item ? `On the screen: ${item.name}` : "The screen is off"}>
              {!sel && (
                <p className={s.idle} data-idle>
                  pick a project on the wall
                </p>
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
            <button ref={cookBtn} type="button" className={s.cookTag} style={pct(NOTE.x, NOTE.y, NOTE.w, NOTE.h)} data-cooking-tag aria-expanded={cooking} aria-controls="wall-cooking" onClick={() => setCooking((c) => !c)}>
              <span>currently</span>{" "}
              <span>cooking…</span>
            </button>
          </div>
        </div>

        <section className={s.panel} style={at(WALL_AREA.x, WALL_AREA.y, WALL_AREA.w, WALL_AREA.h)} data-panel aria-labelledby="wall-title">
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
                    </span>
                    <span className={s.label}>
                      <span className={s.num}>{it.number}</span>
                      <span className={s.title}>{it.title}</span>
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

        <div className={s.card} style={at(CARD.x, CARD.y, CARD.w, CARD.h)} data-info aria-live="polite">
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
              <span aria-hidden="true">←</span> Choose a project on the wall, and it opens on the screen.
            </p>
          )}
        </div>

        {cooking && (
          <div ref={cookNote} id="wall-cooking" className={s.cookNote} style={at(NOTE.x, NOTE.y + NOTE.h + 8, 300, 0)} data-cooking role="group" aria-labelledby="wall-cooking-title">
            <p id="wall-cooking-title" className={s.cookKicker} tabIndex={-1} data-cook-title>
              Currently cooking
            </p>
            <p className={s.cookLine}>Something new is taking shape.</p>
            <p className={s.cookLine}>Maybe the next project could be yours.</p>
            <p className={s.cookCall}>LET&apos;S BUILD SOMETHING TOGETHER.</p>
            <Link href="/contact" className={s.cookGo} data-cook-contact>
              Start a conversation <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
