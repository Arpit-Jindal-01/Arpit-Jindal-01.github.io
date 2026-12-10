"use client";

import gsap from "gsap";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { PIGMENT } from "@/components/corridor/colour";
import { clunk, tick, whir } from "@/components/sound/sound";
import { cover } from "@/components/transitions/page-turn";
import { getProject } from "@/data/projects";
import {
  BLUEPRINTS,
  GAUGE,
  GEARS,
  H,
  HOOK,
  LAMPS,
  LEVER,
  W,
  bays,
  bench,
  blueprints,
  engine,
  gantry,
  gears,
  hall,
  hook,
  lamps,
  lever,
  pipes,
  scraps,
  sunOnFloor,
  type Shade,
} from "./factory-art";
import { MACHINES, type Machine, type MachineId } from "./machines";
import { REGISTRY } from "./machines/registry";
import styles from "./factory.module.css";

/**
 * THE INVENTION FACTORY (the Work room): a hand-drawn workshop where every project is a
 * machine. The hall, the Project Engine and its ACTIVATE ALL lever; machines that are
 * built wake up when you walk up to them and open up when you inspect them. Machines not
 * built yet are marked out on the floor, and each one already leads to its case study.
 */

/** Machines that are drawn so far; any others are still marked out on the floor. */
const BUILT = new Set<MachineId>(Object.keys(REGISTRY) as MachineId[]);
/** Set when you inspect a machine, so coming back to the room brings you back to it. */
export const MACHINE_KEY = "c2-work-machine";

const place = (x: number, y: number, w: number, h: number) => ({ "--x": x, "--y": y, "--w": w, "--h": h }) as CSSProperties;
const n1 = (n: number) => Math.round(n * 10) / 10;
const pts = (p: [number, number][]) => p.map((q) => `${n1(q[0])},${n1(q[1])}`).join(" ");
const wait = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));
const ENGINE_PLATE_Y = 612 - 45;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Shades({ id, list }: { id: string; list: Shade[] }) {
  return (
    <>
      <defs>
        {list.map((s, i) => (
          <clipPath key={i} id={`${id}-${i}`}>
            <polygon points={pts(s.pts)} />
          </clipPath>
        ))}
      </defs>
      {list.map((s, i) => (
        <path key={i} d={s.d} clipPath={`url(#${id}-${i})`} className={styles.shade} />
      ))}
    </>
  );
}

/** A sheet of paper behind a solid object. */
function Paper({ list }: { list: [number, number][][] }) {
  return (
    <>
      {list.map((q, i) => (
        <polygon key={i} points={pts(q)} className={styles.paper} />
      ))}
    </>
  );
}

/** Idle and running speeds of the big gear, in degrees per second. */
const IDLE = 7;
const FAST = 150;

export function Factory() {
  const root = useRef<HTMLDivElement>(null);
  const gearEls = useRef<(SVGGElement | null)[]>([]);
  const needle = useRef<SVGGElement>(null);
  const handle = useRef<SVGGElement>(null);
  const pulseEls = useRef<(SVGPathElement | null)[]>([]);
  const speed = useRef({ v: IDLE });
  const busy = useRef(false);
  const [running, setRunning] = useState(false);
  const [near, setNear] = useState<MachineId | null>(null);
  const [say, setSay] = useState("");
  const [inspecting, setInspecting] = useState<MachineId | null>(null);
  const [opened, setOpened] = useState<MachineId | null>(null);
  const cam = useRef<HTMLDivElement>(null);
  const veil = useRef<SVGRectElement>(null);
  const router = useRouter();
  const back = useRef<MachineId | null>(null);
  const notebook = useRef<HTMLDivElement>(null);

  // coming back from a case study: return to the machine you inspected
  useEffect(() => {
    let id: string | null = null;
    try {
      id = sessionStorage.getItem(MACHINE_KEY);
      sessionStorage.removeItem(MACHINE_KEY);
    } catch {}
    const m = MACHINES.find((x) => x.id === id);
    if (!m) return;
    back.current = m.id;
    root.current?.setAttribute("data-back", "");
    const wide = window.innerWidth >= 900;
    const target = document.querySelector<HTMLElement>(wide ? `a[data-machine="${m.id}"]` : `[data-station="${m.id}"]`) ?? document.querySelector<HTMLElement>(`[data-index="${m.id}"]`);
    if (!target) return;
    target.scrollIntoView({ block: "center" });
    target.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    if (wide) target.focus({ preventScroll: true });
    setNear(m.id);
    const t = window.setTimeout(() => setNear((n) => (n === m.id ? null : n)), 2200);
    return () => clearTimeout(t);
  }, []);

  // arriving: after the page turns, the view settles on the workshop floor
  useEffect(() => {
    if (calm()) return;
    let moved = false;
    const stop = () => (moved = true);
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchstart", stop, { once: true, passive: true });
    window.addEventListener("keydown", stop, { once: true });
    const t = window.setTimeout(() => {
      const el = root.current;
      if (!el || moved || back.current || window.scrollY > 10 || window.innerWidth < 900) return;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: "smooth" });
    }, 1400);
    return () => {
      clearTimeout(t);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, []);

  // the gears: one clock drives all three; it only runs while the workshop is on screen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let angle = 0;
    let seen = false;
    let on = false;
    const turn = (_t: number, dt: number) => {
      angle = (angle + (speed.current.v * Math.min(dt, 64)) / 1000) % 360;
      GEARS.forEach((g, i) => {
        const a = i === 0 ? angle : (-angle * GEARS[0].r) / g.r;
        gearEls.current[i]?.setAttribute("transform", `rotate(${a.toFixed(2)} ${g.c[0]} ${g.c[1]})`);
      });
    };
    const sync = () => {
      const want = seen && !document.hidden && !reduce.matches;
      if (want === on) return;
      on = want;
      if (on) gsap.ticker.add(turn);
      else gsap.ticker.remove(turn);
      el.toggleAttribute("data-idle", !on);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
      gsap.ticker.remove(turn);
    };
  }, []);

  // the lever rests up; the gauge needle rests low
  useEffect(() => {
    gsap.set(handle.current, { rotation: -32, svgOrigin: `${LEVER.pivot[0]} ${LEVER.pivot[1]}` });
    gsap.set(needle.current, { rotation: -60, svgOrigin: `${GAUGE.c[0]} ${GAUGE.c[1]}` });
  }, []);

  /** ACTIVATE ALL: the lever goes down, the engine runs and sends power down every pipe. */
  const activate = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    const lev = { svgOrigin: `${LEVER.pivot[0]} ${LEVER.pivot[1]}` };
    const gauge = { svgOrigin: `${GAUGE.c[0]} ${GAUGE.c[1]}` };
    setRunning(true);
    setSay("The lever is down. The Project Engine is running and sending power to every machine.");
    if (calm()) {
      gsap.set(handle.current, { rotation: 62, ...lev });
      gsap.set(needle.current, { rotation: 50, ...gauge });
      clunk();
      await wait(2600);
      gsap.set(handle.current, { rotation: -32, ...lev });
      gsap.set(needle.current, { rotation: -60, ...gauge });
      setRunning(false);
      setSay("The engine has stopped.");
      busy.current = false;
      return;
    }
    // 1. the lever comes down
    await gsap.to(handle.current, { rotation: 62, duration: 0.32, ease: "power3.in", ...lev });
    clunk(1.2);
    gsap.to(handle.current, { rotation: 56, duration: 0.25, ease: "power1.out", yoyo: true, repeat: 1, ...lev });
    // 2. the engine spins up; pressure rises
    whir(3.6);
    gsap.to(speed.current, { v: FAST, duration: 1.1, ease: "power2.in" });
    gsap.to(needle.current, { rotation: 55, duration: 1.4, ease: "elastic.out(1, 0.4)", delay: 0.3, ...gauge });
    await wait(700);
    // 3. a pulse runs down each pipe in turn, A → E
    const tl = gsap.timeline();
    pulseEls.current.forEach((p, i) => {
      if (!p) return;
      tl.fromTo(p, { strokeDashoffset: 0.16, opacity: 1 }, { strokeDashoffset: -1, duration: 0.75, ease: "power1.in" }, i * 0.32);
      tl.set(p, { opacity: 0 }, i * 0.32 + 0.75);
      tl.call(() => tick(1 + i * 0.12), [], i * 0.32 + 0.7);
    });
    await tl;
    await wait(900);
    // 4. it winds down and the lever springs back up
    gsap.to(speed.current, { v: IDLE, duration: 1.6, ease: "power2.out" });
    gsap.to(needle.current, { rotation: -60, duration: 1.4, ease: "power2.inOut", ...gauge });
    await gsap.to(handle.current, { rotation: -32, duration: 0.7, ease: "back.out(2)", ...lev });
    setRunning(false);
    setSay("The engine has stopped.");
    busy.current = false;
  }, []);

  /**
   * Inspect a machine: the camera walks up to it, the rest of the workshop goes quiet,
   * the machine opens up, and its notebook (the case study) is laid over the room.
   */
  const inspect = useCallback(
    async (m: Machine, e: React.MouseEvent<HTMLAnchorElement>) => {
      try {
        sessionStorage.setItem(MACHINE_KEY, m.id);
      } catch {}
      const meta = BUILT.has(m.id) ? REGISTRY[m.id].meta : null;
      const f = meta?.focus;
      if (!f || !meta || busy.current || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm()) return;
      e.preventDefault();
      busy.current = true;
      const href = `/work/${m.slug}`;
      router.prefetch(href);
      const box = root.current!.getBoundingClientRect();
      // walk up until the machine fills most of the window (below the header)
      const top = 96;
      const view = Math.min(window.innerHeight, box.bottom) - top;
      const unit = box.width / W;
      const s = Math.min(m.kind === "bench" ? 3 : 2.2, (view * (m.kind === "bench" ? 0.5 : 0.86)) / (meta.size * unit));
      const mx = f[0] * unit;
      const my = f[1] * unit;
      setNear(m.id);
      setInspecting(m.id);
      tick(0.8);
      await gsap.to(cam.current, { x: window.innerWidth * 0.27 - box.left - s * mx, y: top + view * 0.5 - box.top - s * my, scale: s, transformOrigin: "0 0", duration: 0.95, ease: "power3.inOut" });
      // the machine opens up, and its notebook unfolds beside it
      setOpened(m.id);
      clunk(0.5);
      const nb = notebook.current!;
      nb.hidden = false;
      await gsap.fromTo(nb, { rotateY: -92, opacity: 1 }, { rotateY: 0, duration: 0.75, ease: "power2.out", transformPerspective: 1600, transformOrigin: "0% 50%" });
      await wait(350);
      cover();
      router.push(href);
    },
    [router],
  );

  return (
    <div ref={root} className={styles.factory} data-factory data-running={running || undefined} data-near={near ?? undefined} data-inspect={inspecting ?? undefined}>
      <div ref={cam} className={styles.cam}>
          {/* the message, on a strip of paper hung from the gantry */}
          <p className={`${styles.place} ${styles.banner}`} style={place(446, 124, 300, 76)} data-message>
            <span>Ideas are easy.</span> <span>Making them work is the interesting part.</span>
          </p>

        <div className={styles.stage}>
          <svg className={`${styles.place} ${styles.art}`} style={place(0, 0, W, H)} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
            <defs>
              <filter id="fx-wc" x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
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
              <linearGradient id="fx-sun" x1="1" x2="0" y1="0" y2="0.3">
                <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity="0.9" />
                <stop offset="100%" stopColor={PIGMENT.sun} stopOpacity="0" />
              </linearGradient>
              <radialGradient id="fx-glow">
                <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity="0.9" />
                <stop offset="100%" stopColor={PIGMENT.sun} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* colour sits under the graphite, washed in one region at a time; solid things get a
                sheet of paper behind them so the lines behind them do not show through */}
            <g className={styles.washes} filter="url(#fx-wc)">
              {sunOnFloor.map((q, i) => (
                <polygon key={i} points={pts(q)} fill={PIGMENT.sun} className={styles.sunWash} />
              ))}
              {MACHINES.map((m) => (
                <ellipse
                  key={m.id}
                  cx={m.bay.x + m.bay.w / 2}
                  cy={m.bay.y + m.bay.h - 10}
                  rx={m.bay.w * 0.46}
                  ry={m.kind === "bench" ? 14 : m.bay.w * 0.13}
                  fill={PIGMENT.terracotta}
                  fillOpacity={0.5}
                  className={styles.wash}
                  data-wash="bay"
                  data-for={m.id}
                />
              ))}
              {BLUEPRINTS.map((b, i) => (
                <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill={PIGMENT.sun} fillOpacity={0.5} className={styles.wash} data-wash="blueprint" />
              ))}
            </g>

            <g className={styles.part} style={{ "--i": 0 } as CSSProperties}>
              <Shades id="fx-hall" list={hall.shade} />
              <path d={hall.line} pathLength={1} className={styles.line} />
              <path d={hall.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
            </g>
            <g className={styles.part} style={{ "--i": 1 } as CSSProperties}>
              <path d={blueprints.line} pathLength={1} className={`${styles.line} ${styles.light}`} />
              <path d={scraps.line} pathLength={1} className={`${styles.line} ${styles.light}`} />
            </g>
            <g className={styles.part} style={{ "--i": 2 } as CSSProperties}>
              <Paper list={gantry.fill} />
              <Shades id="fx-gantry" list={gantry.shade} />
              <path d={gantry.line} pathLength={1} className={styles.line} />
              <g className={styles.hook} style={{ transformOrigin: `${HOOK[0]}px ${hook.top[1]}px` }}>
                <path d={hook.line} pathLength={1} className={`${styles.line} ${styles.light}`} />
              </g>
              <Paper list={lamps.fill} />
              <Shades id="fx-lamps" list={lamps.shade} />
              <path d={lamps.line} pathLength={1} className={styles.line} />
            </g>
            {LAMPS.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1] + 50} r="130" fill="url(#fx-glow)" className={styles.lamp} />
            ))}
            {/* the drive pipes, behind the engine */}
            <g className={styles.part} style={{ "--i": 3 } as CSSProperties}>
              {pipes.map((p) => (
                <polygon key={p.id} points={pts(p.outline)} className={styles.paper} />
              ))}
              <g className={styles.washes} filter="url(#fx-wc)">
                {pipes.map((p) => (
                  <polygon key={p.id} points={pts(p.outline)} fill={PIGMENT.wood} fillOpacity={0.6} className={styles.wash} data-wash="pipe" data-for={p.id} />
                ))}
              </g>
              {pipes.map((p) => (
                <path key={p.id} d={p.d} pathLength={1} className={styles.line} data-pipe={p.id} />
              ))}
              {pipes.map((p, i) => (
                <path
                  key={`pulse-${p.id}`}
                  ref={(el) => {
                    pulseEls.current[i] = el;
                  }}
                  d={p.centre}
                  pathLength={1}
                  className={styles.pulse}
                  data-pulse={p.id}
                />
              ))}
            </g>
            <g className={styles.part} style={{ "--i": 4 } as CSSProperties} data-engine>
              <Paper list={engine.fill} />
              <g className={styles.washes} filter="url(#fx-wc)">
                {engine.wash.map((q, i) => (
                  <polygon key={i} points={pts(q)} fill={i === 0 ? PIGMENT.terracotta : PIGMENT.wood} fillOpacity={i === 0 ? 0.5 : 0.6} className={styles.wash} data-wash="engine" />
                ))}
                {GEARS.map((g, i) => (
                  <circle key={i} cx={g.c[0]} cy={g.c[1]} r={g.r} fill={PIGMENT.sun} fillOpacity={0.85} className={styles.wash} data-wash="engine" />
                ))}
              </g>
              <Shades id="fx-engine" list={engine.shade} />
              <path d={engine.line} pathLength={1} className={styles.line} />
              <path d={engine.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
              {gears.map((g, i) => (
                <g
                  key={i}
                  ref={(el) => {
                    gearEls.current[i] = el;
                  }}
                  data-gear={i}
                >
                  <path d={g.d} pathLength={1} className={`${styles.line} ${i === 0 ? styles.heavy : ""}`} />
                </g>
              ))}
              <g ref={needle} data-needle>
                <path d={`M${GAUGE.c[0]} ${GAUGE.c[1]}L${GAUGE.c[0]} ${GAUGE.c[1] - GAUGE.r + 6}`} className={styles.needle} />
              </g>
              <text x={800} y={ENGINE_PLATE_Y} textAnchor="middle" className={styles.plate}>
                THE PROJECT ENGINE
              </text>
            </g>
            <g className={styles.part} style={{ "--i": 5 } as CSSProperties}>
              <Paper list={bench.fill} />
              <Shades id="fx-bench" list={bench.shade} />
              <path d={bench.line} pathLength={1} className={styles.line} />
              <path d={bench.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
            </g>
            <g className={styles.part} style={{ "--i": 6 } as CSSProperties}>
              {bays.filter((b) => !BUILT.has(b.id)).map((b) => (
                <path key={b.id} d={b.d} pathLength={1} className={`${styles.line} ${styles.chalk}`} data-bay={b.id} />
              ))}
            </g>
            <g className={styles.part} style={{ "--i": 6 } as CSSProperties} data-lever>
              <Paper list={[lever.fill.foot]} />
              <Shades id="fx-lever" list={lever.shade} />
              <path d={lever.base} pathLength={1} className={styles.line} />
              <g ref={handle} data-handle>
                <polygon points={pts(lever.fill.rod)} className={styles.paper} />
                <circle cx={lever.fill.knob[0]} cy={lever.fill.knob[1]} r={lever.fill.r} className={styles.paper} />
                <circle cx={lever.fill.knob[0]} cy={lever.fill.knob[1]} r={lever.fill.r} fill={PIGMENT.terracotta} filter="url(#fx-wc)" className={styles.knobWash} />
                <path d={lever.handle} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
              </g>
            </g>
            <rect ref={veil} x={-40} y={-40} width={W + 80} height={H + 80} className={styles.veil} />
            {/* the machines, in front of the veil; while one is inspected, the others fade back */}
            {MACHINES.filter((m) => BUILT.has(m.id)).map((m) => (
              <g key={m.id} className={styles.slot} data-focus={inspecting === m.id || undefined}>
                <MachineArt id={m.id} awake={running || near === m.id || inspecting === m.id} open={opened === m.id} />
              </g>
            ))}
          </svg>
          {MACHINES.filter((m) => BUILT.has(m.id)).flatMap((m) =>
            REGISTRY[m.id].meta.notes.map((n, i) => (
              <p
                key={`${m.id}${i}`}
                className={`${styles.place} ${styles.note}`}
                style={{ ...place(n.x, n.y, n.w, 60), transitionDelay: near === m.id ? `${i * 0.12}s` : "0s" }}
                data-note={m.id}
                data-show={near === m.id || undefined}
                aria-hidden="true"
              >
                <span>{n.text}</span>
              </p>
            )),
          )}

          {/* the installations: for now, their places on the floor, each leading to its case study */}
          <ul className={styles.bays} aria-label="Machines in the workshop">
            {MACHINES.map((m) => {
              const p = getProject(m.slug)!;
              return (
                <li key={m.id}>
                  <Link
                    href={`/work/${m.slug}`}
                    className={`${styles.place} ${styles.bay}`}
                    style={place(m.bay.x, m.bay.y, m.bay.w, m.bay.h)}
                    data-machine={m.id}
                    data-kind={m.kind}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setNear(m.id)}
                    onPointerLeave={(e) => e.pointerType === "mouse" && !busy.current && setNear(null)}
                    onFocus={() => setNear(m.id)}
                    onBlur={() => setNear((x) => (inspecting ? x : null))}
                    onClick={(e) => inspect(m, e)}
                  >
                    <span className="sr-only">
                      {m.letter} · {m.name}: {p.name}. {p.tagline}
                    </span>
                  </Link>
                  <span
                    className={`${styles.place} ${styles.tag}`}
                    style={m.kind === "bench" ? place(744, 846, 300, 40) : place(m.label[0], m.label[1], 230, 40)}
                    data-tag={m.id}
                    data-kind={m.kind}
                    aria-hidden="true"
                  >
                    <span className={styles.tagName}>
                      {m.letter} · {m.name}
                    </span>
                    <span className={styles.tagProject}>{p.name}</span>
                  </span>
                </li>
              );
            })}
          </ul>

          <span className={`${styles.place} ${styles.tag} ${styles.benchTag}`} style={place(744, 846, 300, 40)} aria-hidden="true">
            <span className={styles.tagName}>F · G · H — prototypes on the bench</span>
          </span>

          {/* the lever */}
          <button
            type="button"
            className={`${styles.place} ${styles.lever}`}
            style={place(LEVER.pivot[0] - 70, LEVER.pivot[1] - 172, 140, 210)}
            onClick={activate}
            aria-pressed={running}
            aria-describedby="fx-lever-desc"
            data-lever-button
          >
            <span className={styles.leverLabel}>
              <span className={styles.leverName}>Activate all</span>
              <span className={styles.leverHint}>{running ? "running…" : "pull the lever"}</span>
            </span>
          </button>
          <span id="fx-lever-desc" className="sr-only">
            Runs the Project Engine and sends power to every machine in the workshop.
          </span>
        </div>
      </div>
      {/* the notebook that unfolds beside an inspected machine, then becomes the case study */}
      <div ref={notebook} className={styles.notebook} hidden aria-hidden="true" data-notebook>
        {inspecting && (
          <>
            <p className={styles.nbKicker}>engineer&apos;s notebook</p>
            <p className={styles.nbTitle}>{getProject(MACHINES.find((x) => x.id === inspecting)!.slug)!.name}</p>
            <p className={styles.nbLine}>{getProject(MACHINES.find((x) => x.id === inspecting)!.slug)!.tagline}</p>
          </>
        )}
      </div>
      <Stations />
      <p className="sr-only" role="status" aria-live="polite">
        {say}
      </p>
    </div>
  );
}


/** The watercolour filter, for an SVG of its own. */
function Watercolour({ id }: { id: string }) {
  return (
    <filter id={id} x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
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
  );
}

/**
 * Phones: under the engine, every built machine has a station of its own, drawn at phone
 * size. A machine wakes when it reaches the middle of the screen, or when you tap it; the
 * button opens its notebook.
 */
function Stations() {
  const list = useRef<HTMLUListElement>(null);
  const [awake, setAwake] = useState<MachineId | null>(null);
  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(min-width: 900px)").matches) return;
    const io = new IntersectionObserver(
      (es) => {
        const hit = es.filter((x) => x.isIntersecting).pop();
        if (hit) setAwake((hit.target as HTMLElement).dataset.station as MachineId);
        else setAwake((a) => (es.some((x) => (x.target as HTMLElement).dataset.station === a && !x.isIntersecting) ? null : a));
      },
      { rootMargin: "-38% 0px -38% 0px" },
    );
    el.querySelectorAll("[data-station]").forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);
  const built = MACHINES.filter((m) => BUILT.has(m.id));
  return (
    <ul ref={list} className={styles.stations} aria-label="Machines">
      {built.map((m) => {
        const p = getProject(m.slug)!;
        const { Art, meta } = REGISTRY[m.id];
        const c = meta.crop;
        return (
          <li key={m.id} className={styles.station} data-station={m.id} data-awake={awake === m.id || undefined}>
            <button
              type="button"
              className={styles.stationArt}
              aria-pressed={awake === m.id}
              aria-label={`Wake ${m.name}`}
              onClick={() => (setAwake((a) => (a === m.id ? null : m.id)), tick(1.2))}
            >
              <svg viewBox={`${c.x} ${c.y} ${c.w} ${c.h}`} aria-hidden="true" focusable="false">
                <defs>
                  <Watercolour id={`st-wc-${m.id}`} />
                </defs>
                <path d={`M${c.x} ${meta.floor}L${c.x + c.w} ${meta.floor}`} className={styles.line} />
                <Art id={`st-${m.id}`} filter={`url(#st-wc-${m.id})`} awake={awake === m.id} />
              </svg>
            </button>
            <div className={styles.stationBody}>
              <p className={styles.stationMachine}>
                {m.letter} · {m.name}
              </p>
              <h2 className={styles.stationName}>{p.name}</h2>
              <p className={styles.stationTag}>{p.tagline}</p>
              <ul className={styles.stationNotes}>
                {meta.notes.map((n) => (
                  <li key={n.text}>{n.text}</li>
                ))}
              </ul>
              <Link href={`/work/${m.slug}`} className={styles.stationGo} onClick={() => sessionStorage.setItem(MACHINE_KEY, m.id)}>
                Inspect <span aria-hidden="true">→</span>
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** One machine in the hall. */
function MachineArt({ id, awake, open }: { id: MachineId; awake?: boolean; open?: boolean }) {
  const { Art } = REGISTRY[id];
  return <Art id={`fx-${id}`} filter="url(#fx-wc)" awake={awake} open={open} />;
}
