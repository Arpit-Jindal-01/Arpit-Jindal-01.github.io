"use client";

import { useEffect } from "react";

/**
 * A hidden detail on the doodle board: hover the easel (or focus it with the keyboard) and Arpit's
 * pencil portrait (public/about/portrait-sketch.jpg, drawn from his own photo) is hatched onto the
 * board, stroke by stroke. Leave, and it is rubbed out again and the board is as it was.
 * Mouse and keyboard only: on a touch screen a tap opens the board, as before.
 */
export function EaselPortrait() {
  useEffect(() => {
    const show = (on: boolean) => document.querySelectorAll("[data-portrait]").forEach((g) => g.toggleAttribute("data-on", on));
    const enter = (e: Event) => {
      if (e instanceof PointerEvent && e.pointerType !== "mouse") return;
      show(true);
    };
    const leave = (e: Event) => {
      if (e instanceof PointerEvent && e.pointerType !== "mouse") return;
      show(false);
    };
    const hits = Array.from(document.querySelectorAll<SVGGElement>("[data-easel]"));
    for (const h of hits) {
      h.addEventListener("pointerenter", enter);
      h.addEventListener("pointerleave", leave);
      h.addEventListener("focus", enter);
      h.addEventListener("blur", leave);
      h.addEventListener("click", () => show(false));
    }
    return () => {
      for (const h of hits) {
        h.removeEventListener("pointerenter", enter);
        h.removeEventListener("pointerleave", leave);
        h.removeEventListener("focus", enter);
        h.removeEventListener("blur", leave);
      }
    };
  }, []);
  return null;
}
