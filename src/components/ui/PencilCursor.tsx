"use client";

import { useEffect, useRef } from "react";
import styles from "./pencil-cursor.module.css";

/**
 * A small graphite pencil in place of the mouse pointer, with a faint pencil trail, shown only
 * over the corridor's doodle board (its drawing sheet). Everywhere else the normal pointer stays.
 *
 * - Mouse only: it switches on at the first real mouse move, and only then hides the system
 *   cursor (html[data-pencil]). A touch or pen contact switches it off again until the mouse
 *   moves, so touch screens and hybrids keep their own pointer.
 * - Never in the way: both layers are pointer-events: none, so hit testing, the corridor's
 *   region colouring and the doors see the page exactly as before.
 * - One rAF loop that stops by itself once the pencil has caught up and the trail has faded,
 *   and stops when the tab is hidden. The trail is a fixed pool of points drawn on one canvas.
 * - Reduced motion: the pencil still points where the mouse is, but snaps there, does not lean,
 *   and leaves no trail.
 *
 * States (data-state on the pencil): "door" over a corridor door, "frame" over a picture
 * frame on the corridor walls or a project card, "link" over anything else clickable,
 * "text" over a text field (the pencil steps aside for the text cursor). data-pressed while
 * the button is down; a release leaves a small tick on the paper.
 */

const TRAIL_LIFE = 650; // ms a trail point stays visible
const MARK_LIFE = 700; // ms the click tick stays visible
const POOL = 48; // most trail points alive at once
const STEP = 3; // px the mouse must move before another point is laid down
const LEAN: Record<string, number> = { idle: 30, link: 24, frame: 20, door: 16, text: 30 };

type Pt = { x: number; y: number; t: number; w: number; jx: number; jy: number; gap: boolean };

export function PencilCursor() {
  const pencil = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const el = pencil.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const root = document.documentElement;

    // trail pool: a ring buffer, nothing allocated while moving
    const pts: Pt[] = Array.from({ length: POOL }, () => ({ x: 0, y: 0, t: -1e9, w: 1, jx: 0, jy: 0, gap: true }));
    let head = 0;
    const marks: { x: number; y: number; t: number }[] = [];

    let on = false;
    let shown = false;
    let tx = 0, ty = 0; // where the mouse is
    let x = 0, y = 0; // where the pencil tip is drawn
    let lean = LEAN.idle, vx = 0;
    let state = "idle";
    let last = 0, lastPt: { x: number; y: number } | null = null;
    let raf = 0;
    let dpr = 1;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(innerWidth * dpr);
      cv.height = Math.round(innerHeight * dpr);
    };

    const place = () => {
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${lean.toFixed(1)}deg)`;
    };

    const enable = () => {
      if (on) return;
      on = true;
      size();
      root.setAttribute("data-pencil", "");
    };
    const disable = () => {
      if (!on) return;
      on = false;
      shown = false;
      root.removeAttribute("data-pencil");
      el.removeAttribute("data-shown");
      for (const p of pts) p.t = -1e9;
      marks.length = 0;
      ctx.clearRect(0, 0, cv.width, cv.height);
      stop();
    };

    const kick = () => {
      if (!raf && document.visibilityState === "visible") {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(now - last, 64);
      last = now;
      const still = calm.matches;

      // follow: a very short ease (about a frame) so it feels attached, not dragged
      const a = still ? 1 : 1 - Math.exp(-dt / 14);
      x += (tx - x) * a;
      y += (ty - y) * a;
      // lean into the direction of travel, a few degrees at most
      vx *= Math.exp(-dt / 90);
      const want = (root.dataset.tool === "eraser" ? 12 : LEAN[state]) + (still ? 0 : Math.max(-9, Math.min(9, vx * 0.35)));
      lean += (want - lean) * (still ? 1 : 1 - Math.exp(-dt / 80));
      place();

      // the trail
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      let alive = false;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#292824";
      for (let i = 1; i < POOL; i++) {
        const p = pts[(head + i) % POOL];
        const q = pts[(head + i - 1) % POOL];
        const age = now - p.t;
        if (age >= TRAIL_LIFE || p.gap || now - q.t >= TRAIL_LIFE) continue;
        alive = true;
        const k = 1 - age / TRAIL_LIFE;
        ctx.globalAlpha = 0.2 * k * k;
        ctx.lineWidth = p.w * (0.6 + 0.4 * k);
        ctx.beginPath();
        ctx.moveTo(q.x + q.jx, q.y + q.jy);
        ctx.quadraticCurveTo(q.x + (p.x - q.x) * 0.5 + p.jy, q.y + (p.y - q.y) * 0.5 - p.jx, p.x + p.jx, p.y + p.jy);
        ctx.stroke();
      }
      // click ticks: three short strokes, like a pencil tapped on paper
      for (let i = marks.length - 1; i >= 0; i--) {
        const m = marks[i];
        const age = now - m.t;
        if (age >= MARK_LIFE) {
          marks.splice(i, 1);
          continue;
        }
        alive = true;
        ctx.globalAlpha = 0.45 * (1 - age / MARK_LIFE);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(m.x - 5, m.y + 3);
        ctx.lineTo(m.x - 1, m.y - 4);
        ctx.moveTo(m.x + 1, m.y + 4);
        ctx.lineTo(m.x + 4, m.y - 2);
        ctx.moveTo(m.x - 6, m.y + 7);
        ctx.quadraticCurveTo(m.x, m.y + 9, m.x + 6, m.y + 6);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      const settled = Math.abs(tx - x) < 0.2 && Math.abs(ty - y) < 0.2 && Math.abs(want - lean) < 0.2 && Math.abs(vx) < 0.3;
      if (!settled || alive) raf = requestAnimationFrame(frame);
    };

    const classify = (t: EventTarget | null) => {
      const e = t as Element | null;
      if (!e?.closest) return "idle";
      if (e.closest("[data-doodle-canvas]")) return "idle";
      if (e.closest("input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]), textarea, [contenteditable=true]")) return "text";
      if (e.closest("a[data-door]")) return "door";
      if (e.closest('[data-region^="frame-"], main a[href^="/work/"], [data-easel]')) return "frame";
      if (e.closest("a[href], button, [role=button], [role=tab], [role=radio], label, select, summary")) return "link";
      return "idle";
    };
    const setState = (s: string) => {
      if (s === state) return;
      state = s;
      el.dataset.state = s;
      kick();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        disable();
        return;
      }
      if (!fine.matches) return;
      // the normal pointer everywhere, except on the doodle board's drawing sheet
      if (!(e.target as Element | null)?.closest?.("[data-doodle-canvas]")) {
        disable();
        return;
      }
      tx = e.clientX;
      ty = e.clientY;
      if (!on) {
        enable();
        x = tx;
        y = ty;
      }
      if (!shown) {
        shown = true;
        x = tx;
        y = ty;
        el.setAttribute("data-shown", "");
      }
      vx += e.movementX || 0;
      setState(classify(e.target));
      if (!calm.matches && state !== "text" && !root.dataset.tool) {
        if (!lastPt || Math.hypot(tx - lastPt.x, ty - lastPt.y) >= STEP) {
          head = (head + 1) % POOL;
          const p = pts[head];
          const now = performance.now();
          // a gap where the mouse jumped, or where the pencil skips over the paper's tooth
          p.gap = !lastPt || Math.hypot(tx - lastPt.x, ty - lastPt.y) > 80 || Math.random() < 0.12;
          p.x = tx;
          p.y = ty;
          p.t = now;
          p.w = 0.7 + Math.random() * 0.6;
          p.jx = (Math.random() - 0.5) * 0.9;
          p.jy = (Math.random() - 0.5) * 0.9;
          lastPt = { x: tx, y: ty };
        }
      }
      kick();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return disable();
      if (!on) return;
      el.setAttribute("data-pressed", "");
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !on) return;
      el.removeAttribute("data-pressed");
      if (!calm.matches && state !== "text" && !root.dataset.tool) {
        marks.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (marks.length > 6) marks.shift();
        kick();
      }
    };
    // leaving the window (relatedTarget null) hides the pencil until the mouse comes back
    const onOut = (e: MouseEvent) => {
      if (e.relatedTarget || !on) return;
      shown = false;
      lastPt = null;
      el.removeAttribute("data-shown");
      el.removeAttribute("data-pressed");
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        stop();
        for (const p of pts) p.t = -1e9;
        marks.length = 0;
        ctx.clearRect(0, 0, cv.width, cv.height);
      }
    };
    const onFine = () => !fine.matches && disable();
    const onResize = () => on && size();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseout", onOut);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", onResize);
    fine.addEventListener("change", onFine);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
      fine.removeEventListener("change", onFine);
      disable();
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} className={styles.trail} aria-hidden="true" data-pencil-trail />
      <div ref={pencil} className={styles.pencil} aria-hidden="true" data-pencil-cursor data-state="idle">
        {/* the tip sits at this element's origin; the drawing points straight down from it before rotation */}
        <svg className={styles.ring} viewBox="-16 -16 32 32" width="32" height="32">
          <path d="M9.5 -8.2C5 -12.6 -6 -12.4 -10.6 -4.6C-14 1.6 -9.6 10.4 -1.4 11.2C6.8 12 12.6 5.4 11.4 -1.6C10.8 -4.8 8.4 -7.8 5.6 -9.4" pathLength={1} />
        </svg>
        {/* the eraser, when it is picked up: its rubbing edge is the hotspot */}
        <svg className={styles.eraser} viewBox="-8 -24 16 25" width="16" height="25">
          <path className={styles.shadow} d="M-4.4 1.6L-4.4 -19Q-4.4 -21.4 -2 -21.4L6.4 -21.4Q8.6 -21.4 8.6 -19L8.6 1.6Z" />
          <path className={styles.rubber} d="M-6 -7.5L6 -7.5L6 -1.2Q6 0 4.8 0L-4.8 0Q-6 0 -6 -1.2Z" />
          <path className={styles.sleeve} d="M-6 -7.5L6 -7.5L6 -21.2Q6 -22.6 4.6 -22.6L-4.6 -22.6Q-6 -22.6 -6 -21.2Z" />
          <path className={styles.line} d="M-6 -7.5L6 -7.5M-3.5 -15.5L3.5 -15.5" />
          <path className={styles.outline} d="M-4.8 0Q-6 0 -6 -1.2L-6 -21.2Q-6 -22.6 -4.6 -22.6L4.6 -22.6Q6 -22.6 6 -21.2L6 -1.2Q6 0 4.8 0Z" />
        </svg>
        <svg className={styles.body} viewBox="-6 -38 13 39" width="13" height="39">
          {/* soft shadow, offset away from the light */}
          <path className={styles.shadow} d="M1.6 1.6L-0.2 -3.2L-2.6 -9.4L-2.6 -32.2Q-2.6 -34.8 0.6 -34.8L3.4 -34.8Q6.6 -34.8 6.6 -32.2L6.6 -9.4L4.2 -3.2Z" />
          {/* eraser and ferrule */}
          <path className={styles.eraser} d="M-3.6 -31.6L-3.6 -34.2Q-3.6 -36.6 -0.6 -36.6L0.6 -36.6Q3.6 -36.6 3.6 -34.2L3.6 -31.6Z" />
          <path className={styles.ferrule} d="M-3.6 -27.4L3.6 -27.4L3.6 -31.6L-3.6 -31.6Z" />
          <path className={styles.line} d="M-3.6 -29.5L3.6 -29.5" />
          {/* the painted body: three facets, the far one shaded */}
          <path className={styles.wood} d="M-3.6 -10.4L3.6 -10.4L3.6 -27.4L-3.6 -27.4Z" />
          <path className={styles.shade} d="M1.2 -10.4L3.6 -10.4L3.6 -27.4L1.2 -27.4Z" />
          <path className={styles.line} d="M-1.2 -10.6L-1.2 -27.2M1.2 -10.6L1.2 -27.2" />
          {/* sharpened cone, scalloped where the paint was cut */}
          <path className={styles.cone} d="M-3.6 -10.4Q-2.4 -9.2 -1.2 -10.4Q0 -9.2 1.2 -10.4Q2.4 -9.2 3.6 -10.4L1.3 -3.4L-1.3 -3.4Z" />
          {/* the graphite point */}
          <path className={styles.lead} d="M-1.3 -3.4L1.3 -3.4L0 0Z" />
          <path className={styles.outline} d="M0 0L-3.6 -10.4L-3.6 -34.2Q-3.6 -36.6 -0.6 -36.6L0.6 -36.6Q3.6 -36.6 3.6 -34.2L3.6 -10.4Z" />
        </svg>
      </div>
    </>
  );
}
