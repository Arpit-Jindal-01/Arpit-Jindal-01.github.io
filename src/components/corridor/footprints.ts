import gsap from "gsap";
import { step } from "@/components/sound/sound";

/**
 * Pencil footprints walking from where you stand (the bottom of the screen) to the
 * chosen door, one print per step, each with a footstep when sound is on. Drawn on
 * the corridor stage, so they ride the camera into the doorway. Returns how long the
 * walk takes, in seconds.
 */
const SOLE =
  "M0 -23C6 -23 9 -16 8.5 -8C8 -1 6 3 5.5 7L-5.5 7C-6 3 -8 -1 -8.5 -8C-9 -16 -6 -23 0 -23Z" + "M-5 11C-5 10 5 10 5 11L5.5 19C5.5 23 -5.5 23 -5.5 19Z";
const NS = "http://www.w3.org/2000/svg";

export function walkTo(stage: HTMLElement, doorway: [number, number][]): number {
  if (doorway.length < 2) return 0;
  const box = stage.getBoundingClientRect();
  // the doorway's threshold: the middle of its two lowest corners, a little in front of the door
  const low = [...doorway].sort((a, b) => b[1] - a[1]).slice(0, 2);
  const end: [number, number] = [(low[0][0] + low[1][0]) / 2 - box.left, (low[0][1] + low[1][1]) / 2 - box.top + 6];
  const start: [number, number] = [box.width / 2, box.height + 30];
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const nx = -dy / len;
  const ny = dx / len;
  const n = Math.max(4, Math.min(5, Math.round(len / 120)));

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("data-footprints", "");
  svg.setAttribute("width", String(box.width));
  svg.setAttribute("height", String(box.height));
  svg.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;overflow:visible;z-index:3";
  stage.appendChild(svg);

  // a real walking pace, close to the recording's own (about 0.56 s a step), a little brisker
  const GAP = 0.46;
  for (let i = 0; i < n; i++) {
    const t = 0.1 + (0.9 * i) / (n - 1);
    // further along is further away: smaller prints, closer together sideways
    const s = 1.6 - 1.1 * t;
    const side = i % 2 ? 1 : -1;
    const x = start[0] + dx * t + nx * side * 11 * s;
    const y = start[1] + dy * t + ny * side * 11 * s;
    const g = document.createElementNS(NS, "g");
    g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang + side * 4).toFixed(1)}) scale(${(s * (side < 0 ? -1 : 1)).toFixed(3)} ${s.toFixed(3)})`);
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", SOLE);
    p.setAttribute("fill", "rgba(41,40,36,0.16)");
    p.setAttribute("stroke", "#292824");
    p.setAttribute("stroke-width", String(1.3 / s));
    p.setAttribute("stroke-linejoin", "round");
    p.style.opacity = "0";
    g.appendChild(p);
    svg.appendChild(g);
    // the sound is played by the print's own tween, so the two can never drift apart
    gsap.fromTo(
      p,
      { opacity: 0, scale: 1.18, transformOrigin: "50% 50%" },
      { opacity: 0.85, scale: 1, duration: 0.14, delay: i * GAP, ease: "power2.out", onStart: () => step((i % 2) as 0 | 1, t) },
    );
  }
  // the prints go with the corridor; if the page stays (a cancelled navigation), they fade
  gsap.to(svg, { opacity: 0, duration: 0.6, delay: 4, onComplete: () => svg.remove() });
  return (n - 1) * GAP + 0.14;
}
