"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./doodle.module.css";

/**
 * The doodle board on the easel at the end of the corridor: a sheet to draw on with a pencil
 * and rub out with an eraser, just for fun.
 *
 * - Opens from the easel (click, tap, Enter or Space). Esc, "done" or a click outside closes it
 *   and focus returns to the easel. The rest of the page is inert while it is open.
 * - Mouse, pen and finger. Pencil strokes are a little grainy; the eraser rubs out what is drawn.
 *   Undo (up to 20 steps) and "clear sheet".
 * - The drawing stays in this browser (localStorage) and shows on the easel's board.
 *   Nothing is sent anywhere.
 */

const KEY = "c2-doodle";
const W = 1000;
const H = 760;
const OPEN_EVENT = "c2-doodle-open";

type Tool = "pencil" | "eraser";

function thumbs(url: string | null) {
  document.querySelectorAll<SVGImageElement>("[data-doodle-thumb]").forEach((im) => {
    if (url) im.setAttribute("href", url);
    else im.removeAttribute("href");
  });
}

export function DoodleBoard() {
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState<Tool>("pencil");
  const [canUndo, setCanUndo] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const history = useRef<ImageData[]>([]);
  const opener = useRef<Element | null>(null);

  // show a saved doodle on the easel, and open the board from it
  useEffect(() => {
    try {
      thumbs(localStorage.getItem(KEY));
    } catch {}
    const go = (e: Event) => {
      const t = (e.target as Element | null)?.closest?.("[data-easel]");
      if (!t) return;
      if (e instanceof KeyboardEvent && e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      opener.current = t;
      setOpen(true);
    };
    const ext = () => setOpen(true);
    document.addEventListener("click", go);
    document.addEventListener("keydown", go);
    document.addEventListener(OPEN_EVENT, ext);
    return () => {
      document.removeEventListener("click", go);
      document.removeEventListener("keydown", go);
      document.removeEventListener(OPEN_EVENT, ext);
    };
  }, []);

  const save = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let blank = true;
    for (let i = 3; i < d.length; i += 64) if (d[i]) { blank = false; break; }
    try {
      if (blank) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, c.toDataURL("image/png"));
    } catch {}
    thumbs(blank ? null : c.toDataURL("image/png"));
  }, []);

  const close = useCallback(() => {
    save();
    setOpen(false);
  }, [save]);

  // opening: load the saved doodle, make the page behind inert, trap Esc
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    c.width = W;
    c.height = H;
    ctx.clearRect(0, 0, W, H);
    history.current = [];
    setCanUndo(false);
    try {
      const url = localStorage.getItem(KEY);
      if (url) {
        const im = new Image();
        im.onload = () => ctx.drawImage(im, 0, 0, W, H);
        im.src = url;
      }
    } catch {}
    const behind = [...document.querySelectorAll<HTMLElement>("body > header, main, body > nav")];
    behind.forEach((e) => (e.inert = true));
    root.dataset.tool = "draw";
    requestAnimationFrame(() => first.current?.focus());
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      behind.forEach((e) => (e.inert = false));
      delete root.dataset.tool;
      (opener.current as HTMLElement | null)?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open) document.documentElement.dataset.tool = tool === "eraser" ? "eraser" : "draw";
  }, [tool, open]);

  const undo = () => {
    const c = canvas.current;
    const last = history.current.pop();
    if (c && last) c.getContext("2d")!.putImageData(last, 0, 0);
    setCanUndo(history.current.length > 0);
  };
  const clear = () => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    history.current.push(ctx.getImageData(0, 0, W, H));
    if (history.current.length > 20) history.current.shift();
    ctx.clearRect(0, 0, W, H);
    setCanUndo(true);
  };

  // drawing
  useEffect(() => {
    if (!open) return;
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    let last: { x: number; y: number } | null = null;
    let id = -1;
    const pt = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    const line = (a: { x: number; y: number }, b: { x: number; y: number }, pressure: number) => {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (c.dataset.tool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.lineWidth = 26;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
        return;
      }
      // graphite: a firm line and a faint, slightly offset second pass for the paper's grain
      const w = 2 + pressure * 1.6;
      ctx.strokeStyle = "#292824";
      ctx.globalAlpha = 0.82;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = w * 0.6;
      const j = () => (Math.random() - 0.5) * 1.6;
      ctx.beginPath();
      ctx.moveTo(a.x + j(), a.y + j());
      ctx.lineTo(b.x + j(), b.y + j());
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      c.setPointerCapture(e.pointerId);
      id = e.pointerId;
      history.current.push(ctx.getImageData(0, 0, W, H));
      if (history.current.length > 20) history.current.shift();
      setCanUndo(true);
      last = pt(e);
      line(last, { x: last.x + 0.01, y: last.y }, e.pressure || 0.5);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id || !last) return;
      const events = e.getCoalescedEvents?.() ?? [e];
      for (const ev of events) {
        const p = pt(ev);
        line(last, p, ev.pressure || 0.5);
        last = p;
      }
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      last = null;
      id = -1;
    };
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    return () => {
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
    };
  }, [open]);

  return (
    <div className={styles.backdrop} hidden={!open} onPointerDown={(e) => e.target === e.currentTarget && close()} data-doodle>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="doodle-title">
        <div className={styles.bar}>
          <h2 id="doodle-title" className={styles.title}>
            doodle board
          </h2>
          <div className={styles.tools} role="radiogroup" aria-label="Tool">
            {(["pencil", "eraser"] as const).map((t, i) => (
              <button
                key={t}
                ref={i === 0 ? first : undefined}
                type="button"
                role="radio"
                aria-checked={tool === t}
                className={styles.tool}
                onClick={() => setTool(t)}
                data-doodle-tool={t}
              >
                {t}
              </button>
            ))}
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.action} onClick={undo} disabled={!canUndo} data-doodle-undo>
              undo
            </button>
            <button type="button" className={styles.action} onClick={clear} data-doodle-clear>
              clear sheet
            </button>
            <button type="button" className={`${styles.action} ${styles.done}`} onClick={close} data-doodle-done>
              done
            </button>
          </div>
        </div>
        <canvas
          ref={canvas}
          className={styles.canvas}
          width={W}
          height={H}
          data-tool={tool}
          role="img"
          aria-label="Your doodle. Draw with the pencil, rub out with the eraser."
          data-doodle-canvas
        />
        <p className={styles.small}>Just for fun. It stays in this browser and shows on the easel in the corridor.</p>
      </div>
    </div>
  );
}
