"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { walkTo } from "./footprints";
import { clunk, creak, latch, step, stopSteps } from "@/components/sound/sound";
import { leafShape, matrix, pts, type Cam, type DoorGeom } from "./geometry";
import { COLOUR_DOORS } from "./colour";
import { COLOUR_EVENT } from "./CorridorRegions";

export const RETURN_KEY = "c2-return";

const AJAR = 0.24; // radians: a peek on hover
const OPEN = 1.35; // radians: wide open (~77°)

type Ref = {
  svg: SVGSVGElement;
  art: SVGGElement;
  sign: SVGGElement | null;
  cam: Cam;
  geom: DoorGeom;
  centre: [number, number];
  span: number; // opening width in viewBox units
  state: { a: number };
};

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Screen position (px, relative to the stage) of a point in an SVG's viewBox. */
function toStage(svg: SVGSVGElement, stage: HTMLElement, p: [number, number]) {
  const [w, h] = (svg.dataset.size ?? "1,1").split(",").map(Number);
  const box = svg.getBoundingClientRect();
  const sbox = stage.getBoundingClientRect();
  const s = Math.min(box.width / w, box.height / h);
  return {
    x: box.left - sbox.left + (box.width - w * s) / 2 + p[0] * s,
    y: box.top - sbox.top + (box.height - h * s) / 2 + p[1] * s,
  };
}

/** Camera move toward a doorway. Kept small (the portal does the rest) so the browser can scale a cached bitmap instead of re-drawing filtered SVG at 10×. */
const MAX_ZOOM = 2.4;
function dolly(r: Ref, stage: HTMLElement) {
  const c = toStage(r.svg, stage, r.centre);
  const sb = stage.getBoundingClientRect();
  const [w, h] = (r.svg.dataset.size ?? "1,1").split(",").map(Number);
  const box = r.svg.getBoundingClientRect();
  const px = r.span * Math.min(box.width / w, box.height / h);
  const scale = Math.min(MAX_ZOOM, Math.max(1.6, (sb.width / Math.max(px, 1)) * 0.5));
  // move only part of the way to centre so the door never slides off-screen
  return { origin: `${c.x}px ${c.y}px`, scale, x: (sb.width / 2 - c.x) * 0.6, y: (sb.height / 2 - c.y) * 0.6 };
}

/** "color(srgb r g b)" (what color-mix() computes to) as rgb(), which GSAP can tween. */
function rgb(c: string) {
  const m = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
  return m ? `rgb(${m.slice(1, 4).map((v) => Math.round(Number(v) * 255)).join(",")})` : c;
}

/** Tell the colour regions the corridor has settled: they wait for the pointer to really move again. */
export const SETTLED_EVENT = "c2-settled";

/** Full-screen sheet used for the hand-off between corridor and room. */
function veil(): HTMLDivElement {
  let v = document.getElementById("door-veil") as HTMLDivElement | null;
  if (!v) {
    v = document.createElement("div");
    v.id = "door-veil";
    v.setAttribute("aria-hidden", "true");
    document.body.appendChild(v);
  }
  // reset whatever the last transition (or RoomShell) left behind
  v.style.cssText =
    "position:fixed;inset:0;background:var(--paper);opacity:0;pointer-events:none;z-index:35;transition:none;clip-path:none;will-change:clip-path,opacity";
  // warm light pouring out of the room as the doorway fills the screen
  let glow = v.firstElementChild as HTMLDivElement | null;
  if (!glow) {
    glow = document.createElement("div");
    v.appendChild(glow);
  }
  glow.style.cssText =
    "position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse 60% 70% at 50% 55%,#E8C99B 0%,rgba(232,201,155,.55) 45%,rgba(232,201,155,0) 75%)";
  return v;
}

/** Screen corners of the doorway's interior polygon (follows the live camera transform). */
function quad(r: Ref): [number, number][] {
  const poly = r.art.querySelector<SVGPolygonElement>("[data-interior]");
  const m = poly?.getScreenCTM();
  if (!poly || !m) return [];
  return Array.from(poly.points).map((p) => [p.x * m.a + p.y * m.c + m.e, p.x * m.b + p.y * m.d + m.f]);
}

/** clip-path polygon that mixes the doorway shape (k=0) into the whole screen (k=1). */
function portal(q: [number, number][], k: number) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  // pair each doorway corner with the nearest screen corner
  const cx = q.reduce((s, p) => s + p[0], 0) / q.length;
  const cy = q.reduce((s, p) => s + p[1], 0) / q.length;
  return (
    "polygon(" +
    q
      .map(([x, y]) => {
        const tx = x < cx ? -2 : W + 2;
        const ty = y < cy ? -2 : H + 2;
        return `${(x + (tx - x) * k).toFixed(1)}px ${(y + (ty - y) * k).toFixed(1)}px`;
      })
      .join(",") +
    ")"
  );
}

/**
 * Brings the six doors to life: hover/focus lights a door (darker lines,
 * an arrow on the floor, a small lift and a peek inside); a click swings the
 * door open and moves the camera through it before the room loads. Coming
 * back from a room plays the same move in reverse.
 */
export function CorridorDoors() {
  const router = useRouter();

  useEffect(() => {
    const stage = document.getElementById("corridor-stage");
    if (!stage) return;
    const all: Ref[] = [];
    for (const svg of stage.querySelectorAll<SVGSVGElement>("svg[data-cam]")) {
      const cam = JSON.parse(svg.dataset.cam!) as Cam;
      for (const art of svg.querySelectorAll<SVGGElement>("[data-door-art]")) {
        all.push({
          svg,
          art,
          sign: svg.querySelector<SVGGElement>(`[data-note-for="${art.dataset.doorArt}"]`),
          cam,
          geom: JSON.parse(art.dataset.geom!) as DoorGeom,
          centre: art.dataset.centre!.split(",").map(Number) as [number, number],
          span: Number(art.dataset.span) || 100,
          state: { a: 0 },
        });
      }
    }
    const refs = (slug: string) => all.filter((r) => r.art.dataset.doorArt === slug);
    const visible = (slug: string) => refs(slug).find((r) => r.svg.getBoundingClientRect().width > 0);

    const draw = (r: Ref) => {
      const s = leafShape(r.cam, r.geom, r.state.a);
      r.art.querySelector("[data-leaf-body]")?.setAttribute("points", pts(s.leaf));
      r.art.querySelectorAll("[data-leaf-panel]").forEach((p, i) => p.setAttribute("points", pts(s.panels[i])));
      const k = r.art.querySelector("[data-leaf-knob]");
      if (k) {
        k.setAttribute("cx", s.knob[0].toFixed(1));
        k.setAttribute("cy", s.knob[1].toFixed(1));
        k.setAttribute("rx", s.knobR[0].toFixed(2));
        k.setAttribute("ry", s.knobR[1].toFixed(2));
      }
      r.art.querySelector("[data-leaf-plaque]")?.setAttribute("transform", matrix(s.plaque));
      // the watercolour follows the leaf as it swings
      r.art.querySelectorAll("[data-wash-leaf],[data-wash-glaze]").forEach((p) => p.setAttribute("points", pts(s.leaf)));
      r.art.querySelectorAll("[data-wash-panel]").forEach((p, i) => p.setAttribute("points", pts(s.panels[i])));
      const wk = r.art.querySelector("[data-wash-knob]");
      if (wk) {
        wk.setAttribute("cx", s.knob[0].toFixed(1));
        wk.setAttribute("cy", s.knob[1].toFixed(1));
        wk.setAttribute("rx", (s.knobR[0] * 1.15).toFixed(2));
        wk.setAttribute("ry", (s.knobR[1] * 1.15).toFixed(2));
      }
      const spill = r.art.querySelector<SVGElement>("[data-spill]");
      if (spill) {
        const o = 0.6 * Math.min(1, Math.sin(r.state.a) / Math.sin(OPEN));
        spill.style.opacity = String(o);
        spill.toggleAttribute("data-lit", o > 0.001); // multiply only while lit (see .regionWash)
      }
    };

    let busy = false;
    const setActive = (slug: string, on: boolean) => {
      if (busy) return;
      if (on) document.dispatchEvent(new CustomEvent(COLOUR_EVENT, { detail: `door:${slug}` }));
      for (const r of refs(slug)) {
        r.art.toggleAttribute("data-active", on);
        r.sign?.toggleAttribute("data-active", on);
        if (reduced()) continue;
        gsap.to([r.art, r.sign].filter(Boolean), { y: on ? -5 : 0, duration: 0.35, ease: "power2.out", overwrite: "auto" });
        gsap.to(r.state, { a: on ? AJAR : 0, duration: on ? 0.55 : 0.4, ease: "power2.out", overwrite: true, onUpdate: () => draw(r) });
      }
    };

    const settle = () => gsap.set(stage, { clearProps: "transform,transformOrigin,willChange,opacity" });

    const open = (slug: string) => {
      if (busy) return;
      busy = true;
      const href = `/${slug}`;
      router.prefetch(href);
      const v = veil();
      const r = visible(slug);
      if (!r || reduced()) {
        gsap.to(v, { opacity: 1, duration: 0.25, onComplete: () => router.push(href) });
        return;
      }
      // stop the hover peek and lift so nothing fights the opening swing
      for (const x of refs(slug)) gsap.killTweensOf([x.state, x.art, x.sign].filter(Boolean));
      r.art.toggleAttribute("data-active", true);
      // each door's own send-off (Journey's timeline, Toolbox's tools gathering, Contact's envelope…)
      r.art.toggleAttribute("data-go", true);
      (document.activeElement as HTMLElement | null)?.blur?.(); // no focus ring blown up by the zoom
      const room = rgb(getComputedStyle(r.art.querySelector("[data-interior]")!).fill);
      // 1–3. Walk up to the door: footprints and footsteps from where you stand to its threshold,
      // while the camera drifts towards it, gathering pace and slowing to a stop at the door.
      const walk = walkTo(stage, quad(r));
      const m = dolly(r, stage);
      const k = { t: 0 };
      const NEAR = 0.16; // how far the walk takes the camera, of the whole move into the room
      stage.style.willChange = "transform";
      gsap.set(stage, { transformOrigin: m.origin });
      gsap.to(stage, { scale: 1 + (m.scale - 1) * NEAR, x: m.x * NEAR, y: m.y * NEAR, duration: walk + 0.15, ease: "sine.inOut" });
      const a0 = r.state.a;
      gsap
        .timeline({ onComplete: () => router.push(href), delay: walk + 0.1 })
        // 4. the handle: a click, and the door gives a little against the latch before it frees
        .call(latch)
        .to(r.state, { a: a0 + 0.06, duration: 0.1, ease: "power2.out", onUpdate: () => draw(r) })
        .to(r.state, { a: a0 + 0.03, duration: 0.12, ease: "power1.inOut", onUpdate: () => draw(r) })
        // 5. it swings open on old hinges
        .call(() => creak(0.85))
        .to(r.state, { a: OPEN, duration: 0.78, ease: "power2.inOut", onUpdate: () => draw(r) })
        // 6. through the doorway: two more steps, fading as you go in
        .addLabel("enter", "-=0.38")
        .call(() => step(0, 0.55), [], "enter")
        .call(() => step(1, 0.8), [], "enter+=0.46")
        .to(stage, { scale: m.scale, x: m.x, y: m.y, duration: 0.9, ease: "power2.in" }, "enter")
        // 8. the room's colour grows out of the doorway and fills the screen
        .set(v, { backgroundColor: room, opacity: 1 }, "enter+=0.15")
        .to(
          k,
          {
            t: 1,
            duration: 0.75,
            ease: "power2.in",
            onStart: () => (v.style.clipPath = portal(quad(r), 0)),
            onUpdate: () => (v.style.clipPath = portal(quad(r), k.t)),
          },
          "enter+=0.15",
        )
        .to(v.firstElementChild, { opacity: 1, duration: 0.55, ease: "power1.out" }, "enter+=0.3")
        .set(v, { clipPath: "none" })
        .to(v, { backgroundColor: "rgb(244,240,230)", duration: 0.35, ease: "power1.out" })
        .to(v.firstElementChild, { opacity: 0, duration: 0.35, ease: "power1.out" }, "<");
    };

    // Coming back from a room: start a little way into that doorway and step back out.
    let returning: string | null = null;
    try {
      returning = sessionStorage.getItem(RETURN_KEY);
      sessionStorage.removeItem(RETURN_KEY);
    } catch {}
    const v0 = document.getElementById("door-veil");
    let back: gsap.core.Timeline | null = null;
    let hold = 0;
    if (returning && document.documentElement.dataset.intro === "seen") {
      const r = visible(returning);
      const v = veil();
      gsap.set(v, { opacity: 1 });
      if (r && !reduced()) {
        busy = true;
        r.state.a = OPEN;
        draw(r);
        const m = dolly(r, stage);
        // Promote the drawing to its own layer at its normal size first and zoom it a frame later,
        // under the veil: promoted while zoomed in, the browser rasterised it at ~6× (a 9000 px
        // texture) and kept re-rasterising it as the camera pulled back, dropping frames.
        stage.style.willChange = "transform";
        // (kept all but invisible until then, so the unzoomed corridor never flashes up for a frame)
        gsap.set(stage, { transformOrigin: m.origin, opacity: 0.01 });
        requestAnimationFrame(() => requestAnimationFrame(() => gsap.set(stage, { scale: m.scale, x: m.x, y: m.y, opacity: 1 })));
        back = gsap
          .timeline({
            paused: true,
            onComplete: () => {
              busy = false;
              settle();
              document.dispatchEvent(new Event(SETTLED_EVENT));
            },
          })
          .to(v, { opacity: 0, duration: 0.45, ease: "power1.out" })
          .to(stage, { scale: 1, x: 0, y: 0, duration: 1.0, ease: "power3.out" }, 0.05)
          .call(() => step(1, 0.7), [], 0.08)
          .call(() => step(0, 0.45), [], 0.55)
          .call(() => creak(0.55, 0.45), [], 0.6)
          .to(r.state, { a: 0, duration: 0.6, ease: "power2.inOut", onUpdate: () => draw(r) }, 0.6)
          .call(() => clunk(0.35), [], 1.18);
        // The page is still mounting (other effects, fonts, the second drawing): starting the pull-back
        // now made its first few frames stutter. Hold the veil until two frames in a row are smooth.
        const tl = back;
        let last = performance.now();
        let good = 0;
        const t0 = last;
        const wait = (t: number) => {
          good = t - last < 22 ? good + 1 : 0;
          last = t;
          if (good >= 2 || t - t0 > 450) tl.play();
          else hold = requestAnimationFrame(wait);
        };
        hold = requestAnimationFrame(wait);
      } else {
        gsap.to(v, { opacity: 0, duration: 0.25 });
      }
    } else if (v0) {
      v0.style.opacity = "0";
    }

    const links = Array.from(stage.querySelectorAll<SVGAElement>("a[data-door]"));
    const off: (() => void)[] = [];
    // Touch has no hover: the first tap on a colourable door colours it in, the second opens it.
    let pointer = "mouse";
    let tapped: string | null = null;
    const untap = () => {
      if (tapped) setActive(tapped, false);
      tapped = null;
    };
    const stageDown = (e: PointerEvent) => {
      pointer = e.pointerType;
      if (tapped && !(e.target as Element).closest?.(`a[data-door="${tapped}"]`)) untap();
    };
    document.addEventListener("pointerdown", stageDown);
    off.push(() => document.removeEventListener("pointerdown", stageDown));
    // a region took the colour (keyboard pill or tap): let go of a tapped door
    const regionTook = (e: Event) => {
      if ((e as CustomEvent<string>).detail.startsWith("region:")) untap();
    };
    document.addEventListener(COLOUR_EVENT, regionTook);
    off.push(() => document.removeEventListener(COLOUR_EVENT, regionTook));
    for (const a of links) {
      const slug = a.dataset.door!;
      const on = (e?: Event) => {
        if (e instanceof PointerEvent && e.pointerType === "touch") return;
        setActive(slug, true);
        router.prefetch(`/${slug}`);
      };
      const out = (e?: Event) => {
        if (e instanceof PointerEvent && e.pointerType === "touch") return;
        if (tapped === slug) return;
        setActive(slug, false);
      };
      const click = (e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let new-tab clicks through
        e.preventDefault();
        // e.detail is 0 for Enter on a focused door, so the keyboard always opens
        if (e.detail > 0 && pointer === "touch" && COLOUR_DOORS.has(slug) && tapped !== slug) {
          untap();
          tapped = slug;
          setActive(slug, true);
          router.prefetch(`/${slug}`);
          return;
        }
        tapped = null;
        open(slug);
      };
      a.addEventListener("pointerenter", on);
      a.addEventListener("pointerleave", out);
      a.addEventListener("focus", on);
      a.addEventListener("blur", out);
      a.addEventListener("click", click);
      off.push(() => {
        a.removeEventListener("pointerenter", on);
        a.removeEventListener("pointerleave", out);
        a.removeEventListener("focus", on);
        a.removeEventListener("blur", out);
        a.removeEventListener("click", click);
      });
    }
    return () => {
      off.forEach((f) => f());
      // unmounted mid-walk-back (React runs effects twice in development): hand the walk back to the next mount
      cancelAnimationFrame(hold);
      stopSteps();
      if (back && back.progress() < 1 && returning) {
        back.kill();
        try {
          sessionStorage.setItem(RETURN_KEY, returning);
        } catch {}
      }
      gsap.killTweensOf(stage);
      settle();
    };
  }, [router]);

  return null;
}
