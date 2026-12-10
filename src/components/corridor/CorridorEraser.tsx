"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./corridor.module.css";

/**
 * The eraser: pick it up and rub at the corridor's shading.
 *
 * - Only the shading and cross-hatching layer ([data-layer=hatch]) is masked; outlines, doors,
 *   signs, labels and the colour washes are outside the mask and cannot be touched.
 * - Each pass lifts some graphite (strokes stack at 60% each), so rubbing twice takes off more,
 *   like a real eraser. Nothing is ever deleted: the strokes live in an SVG mask.
 * - A pause of a couple of seconds, putting the eraser down, or "restore drawing" pencils the
 *   shading back in: the same hatch paths, drawn again with stroke-dashoffset, then the mask is
 *   cleared, so the drawing is exactly the original.
 * - A rub that starts on a door does not open it; a plain click still does.
 * - Mouse, touch and pen. Escape puts the eraser down. Reduced motion restores without drawing.
 */

const WIDTH = 26; // eraser width in screen px
const PASS = 0.6; // graphite lifted by one pass
const CHUNK = 16; // points per stroke piece, so going back over a patch lifts more
const MAX_PIECES = 180;
const REST = 2600; // ms of no rubbing before the shading is pencilled back in
const NS = "http://www.w3.org/2000/svg";

type Sheet = { svg: SVGSVGElement; strokes: SVGGElement; redrawStrokes: SVGGElement; redraw: SVGGElement; box: DOMRect | null };

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const visibleSvg = () =>
  [...document.querySelectorAll<SVGSVGElement>("#corridor-stage svg[data-cam]")].find((s) => s.getBoundingClientRect().width > 0) ?? null;
const sheet = (svg: SVGSVGElement): Sheet => ({
  svg,
  strokes: svg.querySelector("[data-erase-strokes]")!,
  redrawStrokes: svg.querySelector("[data-redraw-strokes]")!,
  redraw: svg.querySelector("[data-layer=redraw]")!,
  box: null,
});

export function CorridorEraser() {
  const [on, setOn] = useState(false);
  const [dirty, setDirty] = useState(false);
  const restoreRef = useRef<() => void>(() => {});
  const button = useRef<HTMLButtonElement>(null);

  // the pencils-back-in machinery lives outside React state: one per page visit
  useEffect(() => {
    const sheets = new Map<SVGSVGElement, Sheet>();
    let tween: gsap.core.Tween | null = null;

    const clear = () => {
      for (const s of sheets.values()) {
        s.strokes.replaceChildren();
        s.redrawStrokes.replaceChildren();
        s.redraw.replaceChildren();
        s.box = null;
      }
      tween = null;
      setDirty(false);
    };

    const restore = () => {
      if (tween) return;
      const marked = [...sheets.values()].filter((s) => s.strokes.childElementCount);
      if (!marked.length) return clear();
      if (reduced()) return clear();
      const clones: SVGPathElement[] = [];
      for (const s of marked) {
        // the redraw shows exactly where (and how much) was rubbed out
        for (const p of s.strokes.children) {
          const c = p.cloneNode() as SVGPathElement;
          c.setAttribute("stroke", "#fff");
          s.redrawStrokes.appendChild(c);
        }
        const b = s.box!;
        for (const h of s.svg.querySelectorAll<SVGPathElement>("[data-layer=hatch] > path")) {
          const r = h.getBBox();
          if (r.x > b.x + b.width || r.x + r.width < b.x || r.y > b.y + b.height || r.y + r.height < b.y) continue;
          const c = h.cloneNode() as SVGPathElement;
          c.setAttribute("pathLength", "1");
          c.style.strokeDasharray = "1 2";
          c.style.strokeDashoffset = "1";
          s.redraw.appendChild(c);
          clones.push(c);
        }
      }
      tween = gsap.to(clones, {
        strokeDashoffset: 0,
        duration: 1.1,
        ease: "power1.inOut",
        stagger: { amount: 0.5, from: "random" },
        onComplete: clear,
      });
    };
    restoreRef.current = restore;

    const finish = () => tween?.progress(1);
    const api = { sheets, finish };
    (window as unknown as { __c2Eraser?: typeof api }).__c2Eraser = api;
    return () => {
      tween?.kill();
      clear();
      delete (window as unknown as { __c2Eraser?: typeof api }).__c2Eraser;
    };
  }, []);

  // rubbing, while the eraser is in hand
  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    const stage = document.getElementById("corridor-stage")!;
    const api = (window as unknown as { __c2Eraser: { sheets: Map<SVGSVGElement, Sheet>; finish: () => void } }).__c2Eraser;
    root.dataset.tool = "eraser";
    let rest = 0;
    let rubbing: { s: Sheet; path: SVGPathElement; d: string; n: number; w: number; last: DOMPoint; moved: number } | null = null;
    let scrubbed = false;

    const local = (svg: SVGSVGElement, x: number, y: number) => new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()!.inverse());
    const grow = (s: Sheet, p: DOMPoint, w: number) => {
      const r = w / 2;
      if (!s.box) s.box = new DOMRect(p.x - r, p.y - r, 2 * r, 2 * r);
      else {
        const x0 = Math.min(s.box.x, p.x - r), y0 = Math.min(s.box.y, p.y - r);
        const x1 = Math.max(s.box.right, p.x + r), y1 = Math.max(s.box.bottom, p.y + r);
        s.box = new DOMRect(x0, y0, x1 - x0, y1 - y0);
      }
    };
    const piece = (s: Sheet, from: DOMPoint, w: number) => {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "#000");
      path.setAttribute("stroke-opacity", String(PASS));
      path.setAttribute("stroke-width", w.toFixed(1));
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      const d = `M${from.x.toFixed(1)} ${from.y.toFixed(1)}l0.01 0`;
      path.setAttribute("d", d);
      s.strokes.appendChild(path);
      return { path, d };
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0 || !stage.contains(e.target as Node)) return;
      const svg = visibleSvg();
      if (!svg) return;
      api.finish(); // a redraw in progress completes at once
      clearTimeout(rest);
      e.preventDefault(); // no text selection, no dragging the door links
      let s = api.sheets.get(svg);
      if (!s) api.sheets.set(svg, (s = sheet(svg)));
      if (s.strokes.childElementCount >= MAX_PIECES) return;
      const p = local(svg, e.clientX, e.clientY);
      const w = WIDTH / svg.getScreenCTM()!.a;
      const { path, d } = piece(s, p, w);
      grow(s, p, w);
      rubbing = { s, path, d, n: 1, w, last: p, moved: 0 };
      scrubbed = false;
      setDirty(true);
    };
    const move = (e: PointerEvent) => {
      if (!rubbing) return;
      const r = rubbing;
      const p = local(r.s.svg, e.clientX, e.clientY);
      const step = Math.hypot(p.x - r.last.x, p.y - r.last.y) * r.s.svg.getScreenCTM()!.a;
      if (step < 2) return;
      r.moved += step;
      if (r.moved > 6) scrubbed = true;
      if (r.n >= CHUNK && r.s.strokes.childElementCount < MAX_PIECES) {
        const next = piece(r.s, r.last, r.w);
        r.path = next.path;
        r.d = next.d;
        r.n = 1;
      }
      r.d += `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      r.path.setAttribute("d", r.d);
      r.n++;
      r.last = p;
      grow(r.s, p, r.w);
    };
    const up = () => {
      if (!rubbing) return;
      rubbing = null;
      clearTimeout(rest);
      rest = window.setTimeout(() => restoreRef.current(), (window as unknown as { __c2EraserRest?: number }).__c2EraserRest ?? REST);
    };
    // a rub that ends on a door or a surface must not open or colour it
    const click = (e: MouseEvent) => {
      if (!scrubbed) return;
      scrubbed = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOn(false);
        button.current?.focus();
      }
    };

    stage.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    stage.addEventListener("click", click, true);
    window.addEventListener("keydown", key);
    return () => {
      stage.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      stage.removeEventListener("click", click, true);
      window.removeEventListener("keydown", key);
      clearTimeout(rest);
      delete root.dataset.tool;
      // putting the eraser down pencils everything back in
      restoreRef.current();
    };
  }, [on]);

  return (
    <div className={styles.eraserTools} data-chrome>
      {dirty && (
        <button type="button" className={styles.eraserButton} onClick={() => restoreRef.current()} data-eraser-restore>
          restore drawing ↺
        </button>
      )}
      <button ref={button} type="button" className={styles.eraserButton} aria-pressed={on} onClick={() => setOn((v) => !v)} data-eraser-toggle>
        <svg viewBox="0 0 26 16" width="26" height="16" aria-hidden="true" className={styles.eraserIcon}>
          <path d="M3.5 10.2L12.6 2.4Q13.8 1.4 15 2.4L22.6 8.6Q23.7 9.6 22.6 10.6L18.4 14.2L8.6 14.2Z" className={styles.eraserSleeve} />
          <path d="M3.5 10.2L8.6 14.2L12.3 11L7.2 7Z" className={styles.eraserRubber} />
          <path d="M3.5 10.2L12.6 2.4Q13.8 1.4 15 2.4L22.6 8.6Q23.7 9.6 22.6 10.6L18.4 14.2L8.6 14.2ZM7.2 7L12.3 11M2 15.2L24 15.2" className={styles.eraserLine} />
        </svg>
        {on ? "put the eraser down" : "eraser"}
      </button>
    </div>
  );
}
