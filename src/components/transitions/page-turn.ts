import gsap from "gsap";

/**
 * Sketchbook page turns, on the same paper sheet (#door-veil) the door transition fills the screen with.
 * - turnAway(): entering a room, the sheet lifts from its right edge and turns over to the left,
 *   hinged at the spine, revealing the room underneath.
 * - turnOver(): leaving a room, a sheet turns back over onto it; the corridor then walks you out
 *   of the doorway (CorridorDoors).
 * CSS 3D transforms only, the sheet never takes the mouse, and both finish within about a second.
 */

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function sheet(): HTMLDivElement {
  let v = document.getElementById("door-veil") as HTMLDivElement | null;
  if (!v) {
    v = document.createElement("div");
    v.id = "door-veil";
    v.setAttribute("aria-hidden", "true");
    document.body.appendChild(v);
    v.style.cssText = "position:fixed;inset:0;background:var(--paper);opacity:0;pointer-events:none;z-index:35";
  }
  // the page's own shading: darker towards the lifting edge as it curls over
  let shade = v.querySelector<HTMLDivElement>("[data-page-shade]");
  if (!shade) {
    shade = document.createElement("div");
    shade.setAttribute("data-page-shade", "");
    v.appendChild(shade);
  }
  shade.style.cssText =
    "position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(to left, rgba(41,40,36,0.26), rgba(41,40,36,0.06) 38%, rgba(255,255,255,0.18) 70%, rgba(41,40,36,0.04))";
  return v;
}

let current: gsap.core.Timeline | null = null;

/** Entering a room: lift the sheet away. Falls back to a fade with reduced motion. */
export function turnAway() {
  const v = document.getElementById("door-veil") as HTMLDivElement | null;
  if (!v) return;
  current?.kill();
  if (reduced() || parseFloat(getComputedStyle(v).opacity) < 0.99) {
    v.style.transition = "opacity 0.45s ease";
    requestAnimationFrame(() => (v.style.opacity = "0"));
    return;
  }
  const s = sheet();
  const shade = s.querySelector("[data-page-shade]");
  s.style.transition = "none";
  s.style.clipPath = "none";
  s.style.backgroundColor = "var(--paper)";
  s.style.backfaceVisibility = "hidden";
  current = gsap
    .timeline({
      onComplete: () => {
        gsap.set(s, { opacity: 0, clearProps: "transform,boxShadow,transformOrigin" });
        current = null;
      },
    })
    .set(s, { transformOrigin: "0% 50%", transformPerspective: 1700, rotateY: 0, boxShadow: "0 0 0 rgba(41,40,36,0)" })
    .to(s, { rotateY: -96, duration: 1.05, ease: "power2.inOut" })
    .to(s, { boxShadow: "30px 0 60px rgba(41,40,36,0.28)", duration: 0.5, ease: "power1.out" }, 0)
    .to(shade, { opacity: 1, duration: 0.7, ease: "power1.in" }, 0.1)
    .to(s, { opacity: 0, duration: 0.25, ease: "power1.in" }, 0.85);
}

/** Leaving a room: a sheet turns back over onto it. Resolves when the room is covered. */
export function turnOver(): Promise<void> {
  return new Promise((done) => {
    current?.kill();
    const s = sheet();
    const shade = s.querySelector("[data-page-shade]");
    s.style.transition = "none";
    s.style.clipPath = "none";
    s.style.backgroundColor = "var(--paper)";
    s.style.backfaceVisibility = "hidden";
    if (reduced()) {
      gsap.set(s, { opacity: 1 });
      return done();
    }
    current = gsap
      .timeline({ onComplete: () => ((current = null), done()) })
      .set(s, { transformOrigin: "0% 50%", transformPerspective: 1700, rotateY: -96, opacity: 1, boxShadow: "30px 0 60px rgba(41,40,36,0.28)" })
      .set(shade, { opacity: 1 })
      .to(s, { rotateY: 0, duration: 0.8, ease: "power2.inOut" })
      .to(shade, { opacity: 0, duration: 0.6, ease: "power1.out" }, 0.2)
      .to(s, { boxShadow: "0 0 0 rgba(41,40,36,0)", duration: 0.4 }, 0.4);
  });
}

/** Lay the paper sheet over everything at once (the next page turns it away on arrival). */
export function cover() {
  current?.kill();
  const s = sheet();
  s.style.transition = "none";
  s.style.clipPath = "none";
  s.style.backgroundColor = "var(--paper)";
  gsap.set(s, { opacity: 1, clearProps: "transform,boxShadow" });
}
