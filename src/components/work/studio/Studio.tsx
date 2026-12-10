"use client";

import gsap from "gsap";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { turnOver } from "@/components/transitions/page-turn";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { PIGMENT } from "@/components/corridor/colour";
import { PER_PAGE, cabinetLayout, workCatalog, type CatalogItem } from "./catalog";
import { BENCH, CAB, GAUGE, GEAR, H, LAMP, INDICATOR, PIPE, PLATE_Y, SHEET, W, bench, lightCone, cabinet, pipeArt, transferRoute, drawerArt, drawerBox, engine, gear, hall, lamp, pot, POT, TAG, sunOnFloor, symbolPath, type Shade } from "./studio-art";
import { MACHINES } from "../factory/machines";
import { REGISTRY } from "../factory/machines/registry";
import { UPCOMING, type Upcoming } from "./upcoming";
import styles from "./studio.module.css";

/**
 * THE INVENTOR'S STUDIO (the Work room). Three things only: the Project Engine in the
 * middle, the Blueprint Cabinet on the right (every project is a drawer, rendered from the
 * catalogue) and the Inspection Bench on the left. Phones get the engine in close-up and
 * the cabinet as a stack of drawers.
 */

/** Set when you open a project, so coming back to the room brings you back to its drawer. */
/** Built once, so effects that depend on the list do not re-run on every render. */
const CATALOG = workCatalog();

export const DRAWER_KEY = "c2-work-drawer";
/** Set once a project has been made this visit: later selections run at double speed. */
const MADE_KEY = "c2-work-made";

/** The room's interaction states. */
export type Phase = "idle" | "drawer-selected" | "machine-activating" | "project-transferring" | "drawer-receiving" | "project-presented" | "incubator-open";

const place = (x: number, y: number, w: number, h: number) => ({ "--x": x, "--y": y, "--w": w, "--h": h }) as CSSProperties;
const n1 = (n: number) => Math.round(n * 10) / 10;
const pts = (p: [number, number][]) => p.map((q) => `${n1(q[0])},${n1(q[1])}`).join(" ");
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
function Paper({ list }: { list: [number, number][][] }) {
  return (
    <>
      {list.map((q, i) => (
        <polygon key={i} points={pts(q)} className={styles.paper} />
      ))}
    </>
  );
}
export function Watercolour({ id }: { id: string }) {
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

/** Idle speed of the engine's gear, degrees per second. */
const IDLE = 6;

export function Studio({ items = CATALOG }: { items?: CatalogItem[] }) {
  const root = useRef<HTMLDivElement>(null);
  const gearEl = useRef<SVGGElement>(null);
  const back = useRef(false);
  const [near, setNear] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [narrow, setNarrow] = useState(false);
  /** The spotlight: on only while a project lies on the bench. */
  const [lit, setLit] = useState(false);
  const lampEl = useRef<SVGGElement>(null);
  const speed = useRef({ v: IDLE });
  const sheet = useRef<HTMLDivElement>(null);
  const from = useRef<DOMRect | null>(null);
  const [page, setPage] = useState(0);
  /** Where the room is in a selection: see the Phase type. */
  const [phase, setPhase] = useState<Phase>("idle");
  /** The project being made (from the moment its drawer is chosen until it is put back). */
  const [sel, setSel] = useState<string | null>(null);
  const seq = useRef<gsap.core.Timeline | null>(null);
  const tokenEl = useRef<SVGGElement>(null);
  const tokenInner = useRef<SVGGElement>(null);
  const routeEl = useRef<SVGPathElement>(null);
  const phoneList = useRef<HTMLDivElement>(null);
  const phoneTok = useRef<HTMLSpanElement>(null);
  /** The incubator's note is open. */
  const [cooking, setCooking] = useState(false);
  const lidEl = useRef<SVGGElement>(null);
  const router = useRouter();
  /** Skip the flight and the lamp swing when the bench is restored (coming back from a notebook). */
  const restoring = useRef(false);
  const lay = cabinetLayout(items.length);
  const onPage = items.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const slots = Array.from({ length: lay.cols * lay.rows }, (_, k) => ({ k, item: onPage[k], b: drawerBox(k, lay.cols, lay.rows) }));
  const pipeD = pipeArt(slots.filter((_, k) => k % lay.cols === 0).map(({ b }) => b.y + b.h / 2));
  const selItem = items.find((x) => x.id === sel) ?? null;
  const selSlot = slots.find((x) => x.item?.id === sel);

  // coming back from a project: return to its drawer
  useEffect(() => {
    let id: string | null = null;
    try {
      id = sessionStorage.getItem(DRAWER_KEY);
      sessionStorage.removeItem(DRAWER_KEY);
    } catch {}
    const i = items.findIndex((x) => x.id === id);
    if (i < 0) return;
    back.current = true;
    root.current?.setAttribute("data-back", "");
    setPage(Math.floor(i / PER_PAGE));
    // the project you were reading is back on the bench, under the light
    if (window.innerWidth >= 900) {
      restoring.current = true;
      setSel(id);
      setOpen(id);
      setPhase("project-presented");
    }
    requestAnimationFrame(() => {
      const wide = window.innerWidth >= 900;
      const el = document.querySelector<HTMLElement>(`${wide ? "[data-cabinet]" : "[data-phone-cabinet]"} [data-drawer="${id}"]`);
      if (!el) return;
      el.scrollIntoView({ block: "center" });
      el.focus({ preventScroll: true });
      setNear(id);
    });
  }, [items]);

  // arriving: after the page turns, the view settles on the studio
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

  // the engine's gear turns slowly, only while the studio is on screen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let angle = 0;
    let seen = false;
    let on = false;
    const turn = (_t: number, dt: number) => {
      angle = (angle + (speed.current.v * Math.min(dt, 64)) / 1000) % 360;
      gearEl.current?.setAttribute("transform", `rotate(${angle.toFixed(2)} ${GEAR.c[0]} ${GEAR.c[1]})`);
    };
    const sync = () => {
      const want = seen && !document.hidden && !reduce.matches;
      if (want === on) return;
      on = want;
      if (on) gsap.ticker.add(turn);
      else gsap.ticker.remove(turn);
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

  const remember = (id: string) => {
    try {
      sessionStorage.setItem(DRAWER_KEY, id);
    } catch {}
  };
  const hover = (id: string | null) => (e: React.PointerEvent) => e.pointerType === "mouse" && setNear(id);
  const openItem = items.find((x) => x.id === open) ?? null;
  /** A drawer stands fully open from the moment it receives its project until it is put back. */
  const isOpen = (id: string) => sel === id && (phase === "drawer-receiving" || phase === "project-presented");

  /** Reset the moving parts of a selection (token hidden, gear back to idle). */
  const settle = () => {
    seq.current?.kill();
    seq.current = null;
    if (tokenEl.current) gsap.set(tokenEl.current, { opacity: 0 });
    if (phoneTok.current) gsap.set(phoneTok.current, { opacity: 0 });
    gsap.killTweensOf(speed.current);
    gsap.to(speed.current, { v: IDLE, duration: 1, ease: "power2.out" });
  };
  /** The project arrives on the bench: the sheet rises out of its drawer (the lamp follows). */
  const present = (id: string) => {
    settle();
    const el = window.innerWidth >= 900 ? document.querySelector<HTMLElement>(`[data-cabinet] [data-drawer="${id}"]`) : null;
    from.current = el?.getBoundingClientRect() ?? null;
    setSel(id);
    setOpen(id);
    setPhase("project-presented");
    try {
      sessionStorage.setItem(MADE_KEY, "1");
    } catch {}
  };

  /**
   * Choose a drawer. The engine makes the project's token, sends it down the pipe into the
   * drawer, and the drawer hands the project to the bench. One selection runs at a time:
   * choosing another drawer cancels the one in flight; choosing the same one again skips to
   * the end; after the first one in a visit the sequence runs at double speed.
   */
  const choose = (id: string, el: HTMLElement) => {
    setCooking(false);
    if (phase === "project-presented" && open === id) return close();
    if (sel === id && phase !== "idle") return present(id);
    if (narrow && !calm()) return chooseOnPhone(id);
    if (narrow || calm()) {
      settle();
      from.current = el.getBoundingClientRect();
      setSel(id);
      setOpen(id);
      setPhase("project-presented");
      return;
    }
    settle();
    const slot = slots.find((x) => x.item?.id === id);
    const route = routeEl.current;
    const tok = tokenEl.current;
    const inner = tokenInner.current;
    if (!slot || !route || !tok || !inner) return present(id);
    // the project on the bench leaves first
    if (open && sheet.current) {
      gsap.to(sheet.current, { opacity: 0, x: -30, duration: 0.25, ease: "power1.in", onComplete: () => setOpen(null) });
    } else setOpen(null);
    setSel(id);
    setPhase("drawer-selected");
    route.setAttribute("d", transferRoute(slot.b));
    const len = route.getTotalLength();
    let fast = false;
    try {
      fast = sessionStorage.getItem(MADE_KEY) === "1";
    } catch {}
    const k = fast ? 0.5 : 1;
    const at = { t: 0 };
    const move = () => {
      const p = route.getPointAtLength(at.t * len);
      gsap.set(tok, { x: p.x, y: p.y });
    };
    move();
    seq.current = gsap
      .timeline({ onComplete: () => present(id) })
      // the engine wakes
      .call(() => setPhase("machine-activating"), [], 0.3 * k)
      .to(speed.current, { v: 95, duration: 0.5 * k, ease: "power2.in" }, 0.3 * k)
      // a token for this project pops out of the outlet and rides the pipe
      .call(() => setPhase("project-transferring"), [], 0.85 * k)
      .set(tok, { opacity: 1 }, 0.85 * k)
      .fromTo(inner, { scale: 0.2 }, { scale: 1, duration: 0.25 * k, ease: "back.out(2)", transformOrigin: "50% 50%" }, 0.85 * k)
      .to(at, { t: 1, duration: 1.5 * k, ease: "power1.inOut", onUpdate: move }, 0.95 * k)
      // the drawer takes it in, and opens
      .call(() => setPhase("drawer-receiving"), [], 2.45 * k)
      .to(inner, { scale: 0, duration: 0.3 * k, ease: "back.in(2)", transformOrigin: "50% 50%" }, 2.45 * k)
      .to(speed.current, { v: IDLE, duration: 0.8 * k }, 2.45 * k)
      .to({}, { duration: 0.35 * k });
  };
  /**
   * The incubator. Opening it stops a transfer in flight (a project already on the bench stays
   * there); the pot's lid jumps, steam puffs, and a note unfolds.
   */
  const openIncubator = () => {
    if (phase !== "idle" && phase !== "project-presented") close();
    setCooking(true);
    const lidG = lidEl.current;
    if (lidG && !calm()) {
      const o = `${POT.c} ${POT.lid}`;
      gsap.killTweensOf(lidG);
      gsap
        .timeline()
        .to(lidG, { y: -7, rotate: -5, svgOrigin: o, duration: 0.12, ease: "power2.out" })
        .to(lidG, { y: 0, rotate: 3, svgOrigin: o, duration: 0.12, ease: "power2.in" })
        .to(lidG, { y: -3, rotate: -2, svgOrigin: o, duration: 0.1 })
        .to(lidG, { y: 0, rotate: 0, svgOrigin: o, duration: 0.14, ease: "bounce.out" });
    }
  };
  const closeIncubator = useCallback(() => {
    setCooking(false);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(window.innerWidth < 900 ? "[data-phone-incubator] [data-incubator-tag]" : "[data-studio] > div [data-incubator-tag]")?.focus());
  }, []);
  /** "Start a conversation": the page turns over the workshop and opens the Contact room, on floor 04. */
  const toContact = () => {
    // the Contact room reads this and rides its elevator straight to floor 04, the conversation room
    try {
      sessionStorage.setItem("c2-contact-goto", "04");
    } catch {}
    router.prefetch("/contact");
    turnOver().then(() => router.push("/contact"));
  };
  // Esc folds the note away; focus goes to the note when it opens
  useEffect(() => {
    if (!cooking) return;
    const wide = window.innerWidth >= 900;
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`${wide ? "[data-note-desk]" : "[data-note-phone]"} [data-note-title]`)?.focus({ preventScroll: wide }));
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      closeIncubator();
    };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [cooking, closeIncubator]);

  /** Phones: a shorter run, down the pipe beside the drawer list, into the drawer you tapped. */
  const chooseOnPhone = (id: string) => {
    settle();
    const list = phoneList.current;
    const tok = phoneTok.current;
    const row = list?.querySelector<HTMLElement>(`[data-drawer="${id}"]`);
    if (!list || !tok || !row) return present(id);
    setOpen(null);
    setSel(id);
    setPhase("drawer-selected");
    // measured when each move starts, after any blueprint above has folded away
    const lr = () => list.getBoundingClientRect();
    const rowY = () => {
      const r = row.getBoundingClientRect();
      return r.top - lr().top + r.height / 2;
    };
    const symX = () => (row.querySelector("svg")?.getBoundingClientRect().left ?? row.getBoundingClientRect().left) - lr().left + 18;
    const pipeX = () => lr().width - 9;
    seq.current = gsap
      .timeline({ onComplete: () => present(id) })
      .call(() => setPhase("machine-activating"), [], 0.05)
      .to(speed.current, { v: 95, duration: 0.3, ease: "power2.in" }, 0.05)
      .call(() => setPhase("project-transferring"), [], 0.3)
      .set(tok, { x: pipeX, y: 0, scale: 1, opacity: 1 }, 0.3)
      .to(tok, { y: rowY, duration: 0.7, ease: "power1.inOut" }, 0.32)
      .call(() => setPhase("drawer-receiving"))
      .to(tok, { x: symX, duration: 0.3, ease: "power1.in" })
      .to(tok, { scale: 0, opacity: 0, duration: 0.2, ease: "back.in(2)" });
  };
  const close = useCallback(() => {
    const id = open ?? sel;
    seq.current?.kill();
    seq.current = null;
    if (tokenEl.current) gsap.set(tokenEl.current, { opacity: 0 });
    gsap.to(speed.current, { v: IDLE, duration: 0.6 });
    setOpen(null);
    setSel(null);
    setPhase("idle");
    from.current = null;
    const where = window.innerWidth < 900 ? "[data-phone-cabinet]" : "[data-cabinet]";
    if (id) requestAnimationFrame(() => document.querySelector<HTMLElement>(`${where} [data-drawer="${id}"]`)?.focus());
  }, [open, sel]);

  // leaving the room mid-sequence: stop it
  useEffect(
    () => () => {
      seq.current?.kill();
    },
    [],
  );

  // the sheet flies from the drawer to the bench (or simply appears, with reduced motion)
  useLayoutEffect(() => {
    const el = sheet.current;
    const a = from.current;
    if (!el || !open || el.hidden || narrow) return;
    gsap.set(el, { clearProps: "opacity,x" });
    if (restoring.current) return;
    el.querySelector<HTMLElement>("[data-sheet-title]")?.focus({ preventScroll: true });
    if (!a || calm()) return;
    const b = el.getBoundingClientRect();
    gsap.fromTo(
      el,
      { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: Math.max(0.12, a.width / b.width), rotate: 4, opacity: 0.4 },
      { x: 0, y: 0, scale: 1, rotate: -0.6, opacity: 1, duration: 0.75, ease: "power3.inOut", clearProps: "x,y,scale,opacity" },
    );
    from.current = null;
  }, [open]);

  // the lamp: off at rest; a selection swings it gently, then it switches on over the sheet.
  // Switching projects dims it first, so the light never jumps between sheets.
  useEffect(() => {
    const g = lampEl.current;
    if (!open) {
      setLit(false);
      return;
    }
    if (calm() || !g || restoring.current) {
      restoring.current = false;
      setLit(true);
      return;
    }
    setLit(false);
    const origin = `${LAMP.anchor[0]} ${LAMP.anchor[1]}`;
    const tl = gsap
      .timeline({ onComplete: () => setLit(true) })
      .to(g, { rotate: -2.4, svgOrigin: origin, duration: 0.3, ease: "sine.out" })
      .to(g, { rotate: 1.4, svgOrigin: origin, duration: 0.36, ease: "sine.inOut" })
      .to(g, { rotate: 0, svgOrigin: origin, duration: 0.3, ease: "sine.inOut" });
    return () => {
      tl.kill();
    };
  }, [open]);

  // phones show an opened blueprint in the list; wider screens on the bench (only one is ever drawn)
  useEffect(() => {
    const q = window.matchMedia("(max-width: 899px)");
    const set = () => setNarrow(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

  // Esc puts the blueprint back
  useEffect(() => {
    if (!open && !sel) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, sel, close]);

  /** ↑ ↓ Home End move between drawers. */
  const arrows = (e: React.KeyboardEvent) => {
    const list = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>("[data-drawer]")];
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const j = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : null;
    if (j === null) return;
    e.preventDefault();
    list[(j + list.length) % list.length].focus();
  };

  return (
    <div ref={root} className={styles.studio} data-studio data-near={near ?? undefined} data-lit={(lit && !narrow) || undefined} data-phase={phase} data-busy={(phase !== "idle" && phase !== "project-presented") || undefined} data-cooking={cooking || undefined}>
      <div className={styles.cam}>
        <p className={`${styles.place} ${styles.banner}`} style={place(500, 72, 600, 64)} data-message>
          <span>Ideas are easy.</span> <span>Making them work is the interesting part.</span>
        </p>

        <div className={styles.stage}>
          <svg className={`${styles.place} ${styles.art}`} style={place(0, 0, W, H)} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
            <defs>
              <Watercolour id="st-wc" />
              <linearGradient id="st-beam" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity="0.85" />
                <stop offset="100%" stopColor={PIGMENT.sun} stopOpacity="0.25" />
              </linearGradient>
              <radialGradient id="st-pool">
                <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity="0.75" />
                <stop offset="70%" stopColor={PIGMENT.sun} stopOpacity="0.3" />
                <stop offset="100%" stopColor={PIGMENT.sun} stopOpacity="0" />
              </radialGradient>
              <radialGradient id="st-glow">
                <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity="0.9" />
                <stop offset="100%" stopColor={PIGMENT.sun} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* light: the window on the floor, a warm glow behind the engine, the lamp over the bench */}
            <g className={styles.washes} filter="url(#st-wc)">
              {sunOnFloor.map((q, i) => (
                <polygon key={i} points={pts(q)} fill={PIGMENT.sun} className={styles.sunWash} />
              ))}
            </g>
            <circle cx={800} cy={410} r={330} fill="url(#st-glow)" className={styles.glow} />

            <g className={`${styles.part} ${styles.soft}`} style={{ "--i": 0 } as CSSProperties} data-hall>
              <Shades id="st-hall" list={hall.shade} />
              <path d={hall.line} pathLength={1} className={`${styles.line} ${styles.light}`} />
              <path d={hall.heavy} pathLength={1} className={styles.line} />
            </g>

            {/* the transfer pipe: engine → riser → a stub into every drawer row */}
            <g className={styles.part} style={{ "--i": 1 } as CSSProperties} data-pipe>
              <Paper list={pipeD.fill} />
              <path d={pipeD.line} pathLength={1} className={styles.line} />
            </g>

            {/* ① the engine */}
            <g className={`${styles.part} ${styles.soft}`} style={{ "--i": 1 } as CSSProperties} data-engine>
              <Paper list={engine.fill} />
              <g className={styles.washes} filter="url(#st-wc)">
                <polygon points={pts(engine.wash[0])} fill={PIGMENT.terracotta} fillOpacity={0.28} className={styles.engineWash} />
                <circle cx={GEAR.c[0]} cy={GEAR.c[1]} r={GEAR.r} fill={PIGMENT.sun} fillOpacity={0.7} className={styles.engineWash} />
              </g>
              <Shades id="st-engine" list={engine.shade} />
              <path d={engine.line} pathLength={1} className={styles.line} />
              <path d={engine.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
              <g ref={gearEl} data-gear>
                <path d={gear.d} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
              </g>
              <path d={`M${GAUGE.c[0]} ${GAUGE.c[1]}L${GAUGE.c[0] - 9} ${GAUGE.c[1] - 12}`} className={styles.needle} />
              <circle cx={INDICATOR[0]} cy={INDICATOR[1]} r={7} className={styles.indicatorGlow} />
              <circle cx={INDICATOR[0]} cy={INDICATOR[1]} r={4.5} className={styles.indicator} />
              <text x={800} y={PLATE_Y} textAnchor="middle" className={styles.plate}>
                THE PROJECT ENGINE
              </text>
            </g>

            {/* the incubator: a lidded pot on the engine, steam, and a pipe to its tag */}
            <g className={styles.part} style={{ "--i": 1 } as CSSProperties} data-pot>
              <Paper list={pot.fill} />
              <path d={pot.line} pathLength={1} className={styles.line} />
              <circle cx={POT.c} cy={200} r={4} className={styles.potLight} />
              <g ref={lidEl} data-lid>
                <g className={styles.lid}>
                  <path d={pot.lid} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
                </g>
              </g>
              <g className={styles.steam} aria-hidden="true">
                {pot.steam.map((d, k) => (
                  <path key={k} d={d} className={styles.wisp} style={{ "--k": k } as CSSProperties} />
                ))}
              </g>
            </g>

            {/* ③ the inspection bench */}
            <g className={styles.part} style={{ "--i": 2 } as CSSProperties} data-bench>
              <Paper list={bench.fill} />
              <Shades id="st-bench" list={bench.shade} />
              <path d={bench.line} pathLength={1} className={styles.line} />
              <path d={bench.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
            </g>

            {/* the spotlight: off until a project is on the bench */}
            <polygon points={pts(lightCone())} fill="url(#st-beam)" className={styles.cone} data-cone />
            <ellipse cx={SHEET.x + SHEET.w / 2} cy={BENCH.back + 18} rx={SHEET.w / 2 + 70} ry={44} fill="url(#st-pool)" className={styles.pool} />
            <g className={styles.part} style={{ "--i": 2 } as CSSProperties}>
              <g ref={lampEl} className={styles.lamp} data-lamp>
                <circle cx={lamp.bulb[0]} cy={lamp.bulb[1]} r={30} fill="url(#st-glow)" className={styles.bulbGlow} />
                <Paper list={lamp.fill} />
                <Shades id="st-lamp" list={lamp.shade} />
                <path d={lamp.line} pathLength={1} className={styles.line} />
                <ellipse cx={lamp.bulb[0]} cy={lamp.bulb[1]} rx={9} ry={4} className={styles.bulb} />
              </g>
            </g>
            {/* ② the cabinet, one drawer per project */}
            <g className={styles.part} style={{ "--i": 3 } as CSSProperties} data-cabinet-art>
              <Paper list={cabinet.fill} />
              <g className={styles.washes} filter="url(#st-wc)">
                <polygon points={pts(cabinet.wash[0])} fill={PIGMENT.wood} fillOpacity={0.4} className={styles.cabWash} />
                <polygon points={pts(cabinet.wash[1])} fill={PIGMENT.wood} fillOpacity={0.6} className={styles.cabWash} />
                {slots.map(({ k, item, b }) =>
                  item ? <rect key={k} x={b.x} y={b.y} width={b.w} height={b.h} fill={PIGMENT.sun} fillOpacity={0.9} className={styles.drawerWash} data-for={item.id} data-on={near === item.id || sel === item.id || undefined} /> : null,
                )}
              </g>
              <Shades id="st-cab" list={cabinet.shade} />
              <path d={cabinet.line} pathLength={1} className={styles.line} />
              <path d={cabinet.heavy} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
              {slots.map(({ k, item, b }) => (
                <g key={k} className={styles.drawerArt} data-for={item?.id} data-empty={!item || undefined} data-on={(item && (near === item.id || sel === item.id)) || undefined} data-open={(item && isOpen(item.id)) || undefined}>
                  <path d={drawerArt(k, b)} pathLength={1} className={styles.line} />
                  {item && (
                    <path
                      d={symbolPath(item.illustration, 300 + k)}
                      transform={`translate(${n1(b.x + 14)} ${n1(b.y + (b.h - 32 * Math.min(1, (b.h - 10) / 32)) / 2)}) scale(${n1(Math.min(1, (b.h - 10) / 32) * 100) / 100})`}
                      className={`${styles.line} ${styles.symbol}`}
                      pathLength={1}
                    />
                  )}
                </g>
              ))}
            </g>
            {/* the project's token, riding the pipe (its route is set per selection) */}
            <path ref={routeEl} d="M0 0" fill="none" stroke="none" />
            <g ref={tokenEl} className={styles.token} style={{ opacity: 0 }} data-token={sel ?? undefined}>
              <g ref={tokenInner}>
                <circle r={17} className={styles.tokenBody} />
                <circle r={13} className={styles.tokenRim} />
                {selItem && <path d={symbolPath(selItem.illustration, 300 + (selSlot?.k ?? 0))} transform="translate(-10 -10) scale(0.62)" className={styles.tokenSym} />}
              </g>
            </g>
          </svg>

          {/* the cabinet's name plate, and its page tabs once the collection outgrows one page */}
          <div className={`${styles.place} ${styles.rail}`} style={place(CAB.x + 20, CAB.rail[0], CAB.w - 40, CAB.rail[1] - CAB.rail[0])}>
            <span className={styles.railName}>Blueprint archive</span>
            {lay.pages > 1 && (
              <span className={styles.tabs} role="group" aria-label="Cabinet pages">
                {Array.from({ length: lay.pages }, (_, i) => (
                  <button key={i} type="button" className={styles.tab} aria-pressed={page === i} onClick={() => setPage(i)} data-page-tab={i}>
                    {["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][i] ?? i + 1}
                  </button>
                ))}
              </span>
            )}
          </div>

          {/* the drawers (desktop): buttons; ↑ ↓ move between them, Enter or click opens one */}
          <ul className={styles.drawers} aria-label="Blueprint archive: projects" data-cabinet onKeyDown={arrows}>
            {slots.map(({ k, item, b }) =>
              item ? (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`${styles.place} ${styles.drawer}`}
                    style={place(b.x, b.y, b.w, b.h)}
                    data-drawer={item.id}
                    data-on={near === item.id || sel === item.id || undefined}
                    data-sel={sel === item.id || undefined}
                    data-open={isOpen(item.id) || undefined}
                    aria-expanded={open === item.id}
                    aria-controls="st-sheet"
                    onPointerEnter={hover(item.id)}
                    onPointerLeave={hover(null)}
                    onFocus={() => setNear(item.id)}
                    onBlur={() => setNear(null)}
                    onClick={(e) => choose(item.id, e.currentTarget)}
                  >
                    <span className={styles.card}>
                      <span className={styles.num}>{item.number}</span>
                      <span className={styles.title}>{item.title}</span>
                    </span>
                    <span className="sr-only">: {item.shortDescription}</span>
                  </button>
                </li>
              ) : null,
            )}
          </ul>

          {/* a label slip under the chest: what the drawer you are at holds */}
          {(() => {
            const it = items.find((x) => x.id === near) ?? null;
            return (
              <p className={`${styles.place} ${styles.slip}`} style={place(CAB.x, CAB.base + 8, CAB.w, 62)} data-slip data-show={(it && it.id !== open) || undefined} aria-hidden="true">
                {it && (
                  <>
                    <span className={styles.slipCat}>{it.category}</span> {it.shortDescription}
                  </>
                )}
              </p>
            );
          })()}

          {/* the incubator's tag, and the pot itself, open its note */}
          <button
            type="button"
            className={`${styles.place} ${styles.potHit}`}
            style={place(POT.c - 36, POT.top - 34, 72, 96)}
            tabIndex={-1}
            aria-hidden="true"
            onClick={openIncubator}
            data-pot-hit
          />
          <button
            type="button"
            className={`${styles.place} ${styles.tag}`}
            style={place(TAG.x, TAG.y, TAG.w, TAG.h)}
            aria-expanded={cooking}
            aria-controls="st-note"
            onClick={() => (cooking ? closeIncubator() : openIncubator())}
            data-incubator-tag
          >
            <TagText />
          </button>
          {cooking && (
            <div id="st-note" className={`${styles.place} ${styles.note}`} style={place(632, 150, 380, 290)} role="dialog" aria-labelledby="st-note-title" data-note-desk>
              <Note idPrefix="st-note" onClose={closeIncubator} onGo={toContact} />
            </div>
          )}

          {/* while a project is being made: a way past the animation */}
          {phase !== "idle" && phase !== "project-presented" && sel && (
            <button type="button" className={`${styles.place} ${styles.skip}`} style={place(CAB.x + CAB.w - 150, CAB.y - 70, 150, 40)} onClick={() => present(sel)} data-skip>
              Skip <span aria-hidden="true">»</span>
            </button>
          )}
          <p className="sr-only" aria-live="polite" data-status>
            {phase === "project-presented" && openItem ? `${openItem.name} is on the bench.` : phase !== "idle" && selItem ? `Fetching ${selItem.name} from the archive…` : ""}
          </p>

          {/* outside the spotlight the room sinks back a little (one masked layer, no full-screen blur) */}
          <div className={`${styles.place} ${styles.dim}`} style={place(0, 0, W, H)} aria-hidden="true" data-dim />

          {/* ③ the bench: the open drawer's blueprint, laid out to inspect */}
          <div
            ref={sheet}
            id="st-sheet"
            className={`${styles.place} ${styles.sheet}`}
            style={place(SHEET.x, SHEET.y, SHEET.w, SHEET.h)}
            role="region"
            aria-label={openItem ? `Blueprint: ${openItem.title}` : "Inspection bench"}
            data-sheet
            hidden={!openItem}
          >
            {openItem && !narrow && <Blueprint item={openItem} onClose={close} onGo={() => remember(openItem.id)} />}
          </div>
        </div>
      </div>

      {/* phones: the incubator's tag under the engine; its note opens in place */}
      <section className={styles.phoneIncubator} aria-label="In the making" data-phone-incubator>
        <button type="button" className={styles.phoneTag} aria-expanded={cooking} aria-controls="st-note-ph" onClick={() => (cooking ? closeIncubator() : openIncubator())} data-incubator-tag>
          <TagText />
        </button>
        {cooking && narrow && (
          <div id="st-note-ph" className={styles.phoneNote} data-note-phone>
            <Note idPrefix="st-note-ph" onClose={closeIncubator} onGo={toContact} />
          </div>
        )}
      </section>

      {/* phones: the cabinet as a stack of drawers; a tapped drawer opens in place */}
      <section className={styles.phoneCabinet} aria-labelledby="st-phone-cab" data-phone-cabinet>
        <h2 id="st-phone-cab" className={styles.phoneTitle}>
          Blueprint archive
        </h2>
        <div className={styles.phoneRack} ref={phoneList}>
          {/* phones: the token drops down the archive's pipe to the drawer you tapped */}
          <span ref={phoneTok} className={styles.phoneTok} aria-hidden="true">
            {selItem && (
              <svg viewBox="-17 -17 34 34" focusable="false">
                <circle r={16} className={styles.tokenBody} />
                <circle r={12} className={styles.tokenRim} />
                <path d={symbolPath(selItem.illustration, 300)} transform="translate(-9.5 -9.5) scale(0.6)" className={styles.tokenSym} />
              </svg>
            )}
          </span>
          <ol className={styles.phoneList}>
          {items.map((item, i) => (
            <li key={item.id} data-open={open === item.id || undefined} data-sel={sel === item.id || undefined}>
              <button
                type="button"
                className={styles.phoneDrawer}
                data-drawer={item.id}
                aria-expanded={open === item.id}
                aria-controls={`st-ph-${item.id}`}
                onClick={(e) => choose(item.id, e.currentTarget)}
              >
                <svg viewBox="0 0 32 32" className={styles.phoneSymbol} aria-hidden="true" focusable="false">
                  <path d={symbolPath(item.illustration, 300 + i)} className={styles.symbolLine} />
                </svg>
                <span className={styles.num}>{item.number}</span>
                <span className={styles.phoneText}>
                  <span className={styles.title}>{item.title}</span>
                  <span className={styles.phoneDesc}>{item.shortDescription}</span>
                </span>
                <span aria-hidden="true" className={styles.chev}>
                  ›
                </span>
              </button>
              <div id={`st-ph-${item.id}`} className={styles.phoneOpen} hidden={open !== item.id}>
                {open === item.id && narrow && <Blueprint item={item} onGo={() => remember(item.id)} compact />}
              </div>
            </li>
          ))}
          </ol>
        </div>
      </section>
      <p className={styles.also}>
        Also on the desk: <strong>eSim Tool Manager</strong>, an automated installer and updater for eSim&apos;s tools (a FOSSEE screening task, private repository).
      </p>
    </div>
  );
}

/** The machine drawing a project's blueprint shows, when it has one; otherwise its symbol, large. */
function Miniature({ item, id }: { item: CatalogItem; id: string }) {
  const m = MACHINES.find((x) => x.slug === item.id);
  if (!m) {
    return (
      <svg viewBox="-4 -4 40 40" className={styles.mini} aria-hidden="true" focusable="false">
        <path d={symbolPath(item.illustration, 77)} className={styles.symbolLine} />
      </svg>
    );
  }
  const { Art, meta } = REGISTRY[m.id];
  const c = meta.crop;
  return (
    <svg viewBox={`${c.x} ${c.y} ${c.w} ${c.h}`} className={styles.mini} aria-hidden="true" focusable="false">
      <defs>
        <Watercolour id={`${id}-wc`} />
      </defs>
      <path d={`M${c.x} ${meta.floor}L${c.x + c.w} ${meta.floor}`} className={styles.symbolLine} />
      <Art id={id} filter={`url(#${id}-wc)`} awake />
    </svg>
  );
}

/** A project's blueprint: what it is, at a glance, and the way into its notebook. */
function Blueprint({ item, onClose, onGo, compact }: { item: CatalogItem; onClose?: () => void; onGo: () => void; compact?: boolean }) {
  return (
    <div className={styles.bp} data-compact={compact || undefined}>
      <Miniature item={item} id={`${compact ? "ph" : "bs"}-${item.id}`} />
      <div className={styles.bpText}>
        <p className={styles.bpKicker}>
          Drawer {item.number}
          <span className={styles.bpCat}> · {item.category}</span>
        </p>
        <h2 className={styles.bpTitle} tabIndex={-1} data-sheet-title>
          {item.name}
        </h2>
        <p className={styles.bpDesc}>{item.shortDescription}</p>
        <ul className={styles.bpTech} aria-label="Built with">
          {item.technologies.slice(0, 4).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className={styles.bpStatus}>{item.status}</p>
        <div className={styles.bpActions}>
          <Link href={`/work/${item.id}`} className={styles.bpGo} onClick={onGo} data-open-notebook>
            Open the notebook <span aria-hidden="true">→</span>
          </Link>
          {onClose && (
            <button type="button" className={styles.bpBack} onClick={onClose} data-put-back>
              Put it back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** The incubator's tag: the next project when there is one to name, otherwise a hint. */
function TagText() {
  const next: Upcoming | undefined = UPCOMING[0];
  return (
    <>
      <span className={styles.tagKicker}>{next ? "Next project" : "In the making"}</span>
      <span className={styles.tagLine}>{next?.title ?? "Something interesting is brewing."}</span>
      <span className={styles.tagCue}>
        Look inside <span aria-hidden="true">→</span>
      </span>
    </>
  );
}

/** The note that unfolds from the pot: what is cooking, and an invitation. */
function Note({ idPrefix, onClose, onGo }: { idPrefix: string; onClose: () => void; onGo: () => void }) {
  return (
    <div className={styles.noteBody}>
      <p className={styles.noteKicker}>In the making</p>
      <h2 id={`${idPrefix}-title`} className={styles.noteLine} style={{ "--n": 0 } as CSSProperties} tabIndex={-1} data-note-title>
        Something new is taking shape.
      </h2>
      {UPCOMING.length > 0 && (
        <ul className={styles.noteList} style={{ "--n": 0.5 } as CSSProperties}>
          {UPCOMING.map((u, i) => (
            <li key={i}>
              {u.title && <strong>{u.title}</strong>}
              {u.teaser && <span> {u.teaser}</span>}
              {u.status && <em> ({u.status})</em>}
            </li>
          ))}
        </ul>
      )}
      <p className={styles.noteLine} style={{ "--n": 1 } as CSSProperties}>
        Maybe the next project could be yours.
      </p>
      <p className={`${styles.noteLine} ${styles.noteCall}`} style={{ "--n": 2 } as CSSProperties}>
        Let&apos;s build something together.
      </p>
      <div className={styles.noteActions} style={{ "--n": 3 } as CSSProperties}>
        <button type="button" className={styles.bpGo} onClick={onGo} data-start-conversation>
          Start a conversation <span aria-hidden="true">→</span>
        </button>
        <button type="button" className={styles.bpBack} onClick={onClose} data-note-close>
          Close
        </button>
      </div>
    </div>
  );
}
