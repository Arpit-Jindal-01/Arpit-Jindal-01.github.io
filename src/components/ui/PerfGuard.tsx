"use client";

import { useEffect } from "react";
import { setLite } from "./perf-guard";

/**
 * Watches frame times while the visitor is moving the mouse, scrolling or touching the page, and
 * switches the site to lite drawing (see perf-guard.ts) if most frames are slow. Idle time is not
 * counted, and nothing runs once lite is on or after the first few minutes.
 */
export function PerfGuard() {
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.lite) return;
    let active = 0; // time of the last input
    let last = 0;
    let raf = 0;
    const window_: number[] = [];
    const started = performance.now();
    const poke = () => {
      active = performance.now();
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const frame = (t: number) => {
      raf = 0;
      if (html.dataset.lite) return;
      if (last) {
        window_.push(t - last);
        if (window_.length > 40) window_.shift();
        // 40 frames of input, and three in four of them slower than 50 ms (under 20 fps)
        if (window_.length === 40 && window_.filter((x) => x > 50).length >= 30) {
          setLite();
          stop();
          return;
        }
      }
      last = t;
      if (t - active < 400) raf = requestAnimationFrame(frame);
    };
    const events = ["pointermove", "wheel", "scroll", "touchmove"] as const;
    const stop = () => {
      cancelAnimationFrame(raf);
      for (const e of events) window.removeEventListener(e, poke);
      clearTimeout(give);
    };
    for (const e of events) window.addEventListener(e, poke, { passive: true });
    // a machine that has kept up for three minutes is fine
    const give = window.setTimeout(stop, 180000 - (performance.now() - started));
    return stop;
  }, []);
  return null;
}
