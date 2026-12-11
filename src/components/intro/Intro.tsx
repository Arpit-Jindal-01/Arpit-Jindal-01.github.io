"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { SketchBorder } from "@/components/work/Sketch";
import { seeded, stroke } from "@/components/corridor/sketch";
import { INTRO_KEY, setIntroState } from "./intro-state";
import styles from "./intro.module.css";

// Pencil marks for the intro sheet. Seeded, so server and client agree.
const r = seeded(91);
const RULE = stroke(r, [4, 10], [636, 6], { wobble: 2.4, overshoot: 0 });
const UNDERLINE = stroke(r, [4, 9], [316, 5], { wobble: 3, overshoot: 0 });
const BUTTON = (() => {
  // One continuous outline (a single subpath) so it can be "drawn" with a dash.
  const j = () => (r() - 0.5) * 2.4;
  const p = [
    [6 + j(), 6 + j()],
    [262 + j(), 5 + j()],
    [264 + j(), 58 + j()],
    [5 + j(), 59 + j()],
    [7 + j(), 3 + j()],
  ];
  return "M" + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L");
})();

// The swash under the signature, in the signature's own coordinates.
const FLOURISH = "M44 204 C200 186 420 182 560 168 C612 162 652 150 676 128";

/** Proof on the first screen: each badge opens its trophy in the Achievements room. */
const PROOF = [
  { href: "/achievements#jigyasa", text: "Top 8 of 500+ teams, Iris'26 IIM Indore" },
  { href: "/achievements#foodcosta", text: "First client, in daily use since 13 Nov 2026" },
  { href: "/achievements#hackbios", text: "4th place, hackathon, Oct 2026" },
];
// The positioning line (POSITIONING in personal.ts), split across the headline and the line under it.
const HEADLINE = ["Full-stack", "developer", "who", "ships", "real", "products:"];
/** Seconds the CSS opening takes before the tagline starts writing (matches intro.module.css). */
const CSS_OPENING = 1.5;

function easeOfMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Where the corridor's vanishing point sits on screen, as a CSS transform-origin. */
function vanishingOrigin(stage: HTMLElement): string {
  const svg = Array.from(stage.querySelectorAll<SVGSVGElement>("svg")).find((s) => s.getBoundingClientRect().width > 0);
  if (!svg) return "50% 50%";
  const [vx, vy] = (svg.dataset.vp ?? "0,0").split(",").map(Number);
  const [w, h] = (svg.dataset.size ?? "1,1").split(",").map(Number);
  const box = svg.getBoundingClientRect();
  const s = Math.min(box.width / w, box.height / h);
  const x = (box.width - w * s) / 2 + vx * s;
  const y = (box.height - h * s) / 2 + vy * s;
  return `${x}px ${y}px`;
}

/** Graphite dust drifting once through the sunbeam, then settling out of sight. Nothing repeats. */
function dust(stage: HTMLElement) {
  const svg = Array.from(stage.querySelectorAll<SVGSVGElement>("svg[data-cam]")).find((s) => s.getBoundingClientRect().width > 0);
  const layer = svg?.querySelector<SVGGElement>("[data-layer=dust]");
  const beam = svg?.querySelector<SVGPolygonElement>("[data-layer=sun] polygon");
  if (!svg || !layer || !beam) return;
  const p = Array.from(beam.points).map((q) => [q.x, q.y]);
  const [top, bottom] = [p[0][1], p[2][1]];
  const NS = "http://www.w3.org/2000/svg";
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dots: SVGCircleElement[] = [];
  for (let i = 0; i < 26; i++) {
    const t = rnd(); // 0 at the window, 1 at the floor
    const y = top + (bottom - top) * t * 0.85;
    const l = p[0][0] + (p[3][0] - p[0][0]) * t;
    const r = p[1][0] + (p[2][0] - p[1][0]) * t;
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", (l + (r - l) * rnd()).toFixed(1));
    c.setAttribute("cy", y.toFixed(1));
    c.setAttribute("r", (0.8 + rnd() * 1.5).toFixed(2));
    c.setAttribute("fill", "#292824");
    c.style.opacity = "0";
    layer.appendChild(c);
    dots.push(c);
  }
  const tl = gsap.timeline({ onComplete: () => dots.forEach((d) => d.remove()) });
  dots.forEach((d, i) => {
    const life = 3.6 + rnd() * 2.6;
    const at = rnd() * 1.6;
    tl.to(d, { opacity: 0.25 + rnd() * 0.35, duration: life * 0.3, ease: "sine.out" }, at)
      .to(d, { y: 24 + rnd() * 50, x: (rnd() - 0.5) * 30, duration: life, ease: "sine.inOut" }, at)
      .to(d, { opacity: 0, duration: life * 0.4, ease: "sine.in" }, at + life * 0.6);
    void i;
  });
}

/** The corridor's pencil lines, by drawing order (0: outlines, 1: detail, 2: door detail). */
function lines(stage: HTMLElement) {
  return Array.from(stage.querySelectorAll<SVGPathElement>("path[data-draw]"));
}

export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const leaving = useRef(false);

  // Opening: the sheet draws itself.
  useEffect(() => {
    if (document.documentElement.dataset.intro === "seen") {
      setGone(true);
      return;
    }
    const el = root.current;
    if (!el) return;
    // While the sheet is up, the corridor behind it can't be reached by keyboard or screen reader.
    for (const el of document.querySelectorAll<HTMLElement>("main, body > header")) el.inert = true;
    if (easeOfMotion()) return; // everything is already visible (see CSS)

    let ctx: gsap.Context | undefined;
    let cancelled = false;
    // The handwriting is masked real type: wait for the fonts so the ink is right.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx = gsap.context(() => {
      // The mark, rule, headline, underline and role are drawn by CSS from the first paint
      // (see intro.module.css), so the headline never waits for JavaScript. The rest follows on.
      const painted = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: Math.max(0, CSS_OPENING - (performance.now() - painted) / 1000) });
      tl.fromTo(
          "[data-a=tagline]",
          { clipPath: "inset(-20% 100% -20% 0)" },
          { clipPath: "inset(-20% 0% -20% 0)", duration: 1.5, ease: "none" },
        )
        .fromTo("[data-a=button-line]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, "-=0.6")
        .fromTo("[data-a=button-label]", { opacity: 0 }, { opacity: 1, duration: 0.5 }, "-=0.3");
      // ...and the page is signed.
      // ...and the page is signed: the name is written left to right, then the swash underneath.
      tl.set("[data-a=signature]", { opacity: 1 }, "-=0.1")
        .fromTo(
          "[data-a=signature-ink]",
          { clipPath: "inset(-40% 100% -40% -4%)" },
          { clipPath: "inset(-40% -4% -40% -4%)", duration: 1.5, ease: "power1.inOut" },
          "<",
        )
        .fromTo("[data-a=flourish]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, "-=0.25");
      }, el);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  function finish() {
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}
    setIntroState("seen");
    for (const el of document.querySelectorAll<HTMLElement>("main, body > header")) el.inert = false;
    setGone(true);
    // Hand focus to the corridor so keyboard users land in the right place.
    document.getElementById("corridor-title")?.focus({ preventScroll: true });
  }

  function enter(skip: boolean) {
    if (leaving.current) return;
    leaving.current = true;
    const el = root.current;
    const stage = document.getElementById("corridor-stage");
    if (!el || !stage) return finish();
    setIntroState("entering");

    const chrome = document.querySelectorAll("[data-chrome]");
    if (skip || easeOfMotion()) {
      gsap.to(el, { opacity: 0, duration: 0.35, ease: "power1.out", onComplete: finish });
      gsap.fromTo(chrome, { opacity: 0 }, { opacity: 1, duration: 0.35 });
      return;
    }

    const q = (sel: string) => stage.querySelectorAll(sel);
    const origin = vanishingOrigin(stage);
    const tl = gsap.timeline();
    // 1. The words lift off the page.
    tl.to(el.querySelectorAll("[data-a=content] > *"), { opacity: 0, y: -24, duration: 0.45, stagger: 0.04, ease: "power2.in" })
      // 2. We start "inside" the far window, then the camera pulls back down the corridor.
      .set(stage, { transformOrigin: origin, scale: 3.2 })
      .set(q("[data-layer=hatch], [data-layer=light], [data-layer=accent]"), { opacity: 0 })
      .set(q("[data-layer=string]"), { opacity: 0 })
      // Phase B: every pencil line starts undrawn (a dash as long as the line, pushed off its end)
      .call(() => {
        for (const p of lines(stage)) {
          p.setAttribute("pathLength", "1");
          p.style.strokeDasharray = "1 2";
          p.style.strokeDashoffset = "1";
        }
      })
      .set(q("[data-draw-fill], [data-draw-hatch]"), { opacity: 0 })
      // regions wait for the corridor to settle, so a resting mouse doesn't colour one in mid-intro
      .set(q("[data-layer=region-hit]"), { pointerEvents: "none" })
      .set(q("[data-layer=sun]"), { opacity: 0, scaleY: 0.15 })
      .set(q("[data-layer=sign]"), { opacity: 0, y: -50, rotation: (i: number) => (i % 2 ? 5 : -5), transformOrigin: "50% 0%" })
      .to(el, { opacity: 0, duration: 0.8, ease: "power1.inOut" })
      .to(stage, { scale: 1, duration: 1.7, ease: "power3.inOut" }, "<")
      .addLabel("pulled", ">")
      // ...drawing the corridor as it goes: outlines, then detail, then the doors
      .to(q("path[data-draw='0']"), { strokeDashoffset: 0, duration: 1.3, ease: "power1.inOut" }, "<0.05")
      .to(q("path[data-draw='1']"), { strokeDashoffset: 0, duration: 1.2, ease: "power1.inOut" }, "<0.3")
      .to(q("path[data-draw='2']"), { strokeDashoffset: 0, duration: 1.0, ease: "power1.inOut" }, "<0.25")
      .to(q("[data-draw-fill]"), { opacity: 1, duration: 0.6, ease: "power1.out" }, "<0.45")
      // The corridor is usable as soon as the camera settles; the signs keep swinging.
      .call(finish, undefined, ">-0.15")
      // the camera has landed: hand the stage back untransformed (sharp lines, normal hit-testing)
      .call(() => gsap.set(stage, { clearProps: "transform,transformOrigin" }), undefined, "pulled")
      // 3. Shading and detail are pencilled in as we settle.
      .to(q("[data-layer=light]"), { opacity: 1, duration: 0.7 }, "-=0.9")
      .to(q("[data-layer=hatch], [data-draw-hatch]"), { opacity: 1, duration: 0.9 }, "-=0.6")
      // Phase C: sunlight comes down from the window and settles on the floor, dust drifts once through it
      .to(q("[data-layer=sun]"), { opacity: 1, duration: 1.2, ease: "power1.out" }, "<")
      .to(q("[data-layer=sun]"), { scaleY: 1, duration: 2.4, ease: "power2.out" }, "<")
      .call(() => dust(stage), undefined, "<0.3")
      .to(q("[data-layer=accent]"), { opacity: 1, duration: 0.6 }, "-=0.5")
      // 4. The signs drop in and swing to rest.
      .to(q("[data-layer=string]"), { opacity: 1, duration: 0.4 }, "-=0.5")
      .to(q("[data-layer=sign]"), { opacity: 1, y: 0, duration: 0.35, stagger: 0.07, ease: "power2.out" }, "<")
      .to(q("[data-layer=sign]"), { rotation: 0, duration: 1.1, stagger: 0.07, ease: "elastic.out(1, 0.45)" }, "<0.15")
      .fromTo(chrome, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.08 }, "-=1")
      .set(q("[data-layer=region-hit]"), { clearProps: "pointerEvents" })
      .call(() => document.dispatchEvent(new Event("c2-settled")))
      .add(() => {
        gsap.set(q("[data-layer=sun], [data-draw-fill], [data-draw-hatch]"), { clearProps: "opacity,transform" });
        for (const p of lines(stage)) {
          p.removeAttribute("pathLength");
          p.style.strokeDasharray = "";
          p.style.strokeDashoffset = "";
        }
      });
  }

  // Escape skips, like the button.
  useEffect(() => {
    if (gone) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") enter(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (gone) return null;

  return (
    <div ref={root} className={styles.sheet} data-intro-sheet role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className={styles.skips}>
        <Link href="/quick" className={styles.skip}>
          Skip to quick view
        </Link>
        <button type="button" className={styles.skip} onClick={() => enter(true)}>
          Skip intro
        </button>
      </div>

      {/* Phase A: a pencil border draws itself round the sheet */}
      <svg className={styles.border} aria-hidden="true">
        <rect x="14" y="14" style={{ width: "calc(100% - 28px)", height: "calc(100% - 28px)" }} pathLength={1} data-a="border" data-css />
        <rect x="19" y="17" style={{ width: "calc(100% - 36px)", height: "calc(100% - 33px)" }} pathLength={1} data-a="border2" data-css />
      </svg>

      <div className={styles.content} data-a="content">
        <p className={styles.mark} data-a="mark" data-css>
          <span aria-hidden="true">APJ</span>
          <span className="sr-only">APJ, Arpit Jindal</span>
        </p>
        <svg className={styles.rule} viewBox="0 0 640 16" aria-hidden="true">
          <path d={RULE} pathLength={1} data-a="rule" data-anim-line data-css />
        </svg>
        <h2 id="intro-title" className={styles.headline}>
          {HEADLINE.slice(0, 4).map((w, i) => (
            <span key={i} className={styles.word}>
              <span data-a="word" data-css style={{ "--i": i } as React.CSSProperties}>
                {w}
              </span>{" "}
            </span>
          ))}
          <span className={styles.accentGroup}>
            {HEADLINE.slice(4).map((w, i) => (
              <span key={i} className={styles.word}>
                <span data-a="word" data-css className={styles.accentWord} style={{ "--i": i + 4 } as React.CSSProperties}>
                  {w}
                </span>
                {i === 0 ? " " : ""}
              </span>
            ))}
            <svg className={styles.underline} viewBox="0 0 320 14" preserveAspectRatio="none" aria-hidden="true">
              <path d={UNDERLINE} pathLength={1} data-a="underline" data-anim-line data-css />
            </svg>
          </span>
        </h2>
        <p className={styles.role} data-a="role" data-css>
          SaaS, offline desktop systems and on-chain apps.
        </p>
        <p className={styles.tagline} data-a="tagline" data-anim-clip>
          Curiosity starts with an idea. Engineering brings it to life.
        </p>
        <p className={styles.proof} data-a="proof">
          Shipped a restaurant management system to a real client in 13 days.
        </p>
        <ul className={styles.badges} data-a="badges" aria-label="Proof">
          {PROOF.map((b, i) => (
            <li key={b.href}>
              <Link href={b.href} className={styles.badge}>
                <SketchBorder seed={`proof-${i}`} className={styles.badgeBorder} double={false} />
                <span className={styles.badgeStar} aria-hidden="true">
                  ✦
                </span>
                {b.text}
              </Link>
            </li>
          ))}
        </ul>
        <div className={styles.actions}>
          <button type="button" className={styles.enter} onClick={() => enter(false)}>
            <svg className={styles.enterLine} viewBox="0 0 270 64" aria-hidden="true">
              <path d={BUTTON} pathLength={1} data-a="button-line" data-anim-line />
            </svg>
            <span data-a="button-label" data-anim>
              ENTER MY WORLD <span aria-hidden="true">→</span>
            </span>
          </button>
          <svg className={styles.signature} viewBox="14 10 690 230" role="img" aria-label="Signed, Arpit Jindal" data-a="signature" data-anim>
            <g transform="rotate(-5 350 115)">
              <text x="30" y="140" fontSize="120" className={styles.signatureInk} data-a="signature-ink">
                Arpit Jindal
              </text>
              <path d={FLOURISH} pathLength={1} className={styles.flourish} data-a="flourish" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
