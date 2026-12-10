"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ellipse, hatch, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { hash, SketchBorder } from "@/components/work/Sketch";
import { drawers, type Tool } from "@/data/personal";
import { bench, type Bench, type Logo } from "@/data/workbench";
import { curve, rect, wave } from "../draw";
import styles from "./workshop.module.css";

/* ------------------------------------------------------------------ logos */

function PencilIcon({ kind }: { kind: string }) {
  const r = seeded(hash("icon-" + kind));
  const o = { wobble: 0.5, overshoot: 1 };
  let d = "";
  switch (kind) {
    case "sql": // a database cylinder
      d = ellipse(r, [16, 7], 11, 4) + stroke(r, [5, 7], [5, 25], o) + stroke(r, [27, 7], [27, 25], o) + curve([5, 25], [16, 31], [27, 25]) + curve([5, 16], [16, 22], [27, 16]);
      break;
    case "mail":
      d = rect(r, 3, 8, 26, 17, o) + stroke(r, [3, 8], [16, 18], o) + stroke(r, [29, 8], [16, 18], o);
      break;
    case "rest":
      d = stroke(r, [4, 11], [26, 11], o) + stroke(r, [21, 6], [27, 11], o) + stroke(r, [21, 16], [27, 11], o) + stroke(r, [28, 21], [6, 21], o) + stroke(r, [11, 16], [5, 21], o) + stroke(r, [11, 26], [5, 21], o);
      break;
    case "wallet":
      d = rect(r, 3, 9, 26, 18, o) + curve([3, 9], [14, 2], [24, 9]) + rect(r, 19, 15, 10, 6, o);
      break;
    case "moon":
      d = curve([20, 4], [2, 8], [8, 24]) + curve([8, 24], [18, 32], [28, 22]) + curve([28, 22], [14, 22], [20, 4]);
      break;
    case "tree":
      d = ellipse(r, [16, 6], 4, 4) + ellipse(r, [8, 18], 4, 4) + ellipse(r, [24, 18], 4, 4) + ellipse(r, [4, 28], 3, 3) + ellipse(r, [12, 28], 3, 3) + stroke(r, [14, 9], [10, 15], o) + stroke(r, [18, 9], [22, 15], o) + stroke(r, [7, 21], [5, 25], o) + stroke(r, [9, 21], [11, 25], o);
      break;
    case "classes":
      d = rect(r, 9, 3, 14, 9, o) + rect(r, 2, 21, 12, 9, o) + rect(r, 18, 21, 12, 9, o) + stroke(r, [8, 21], [14, 12], o) + stroke(r, [24, 21], [18, 12], o);
      break;
    case "table":
      d = rect(r, 3, 5, 26, 22, o) + stroke(r, [3, 12], [29, 12], o) + stroke(r, [3, 19], [29, 19], o) + stroke(r, [13, 5], [13, 27], o);
      break;
    case "brush":
      d = poly(r, [[22, 3], [28, 9], [12, 25], [6, 19]], o) + stroke(r, [6, 19], [3, 29], o) + stroke(r, [3, 29], [12, 25], o) + stroke(r, [18, 7], [24, 13], o);
      break;
    case "megaphone":
      d = poly(r, [[5, 12], [12, 12], [26, 4], [26, 28], [12, 20], [5, 20]], o) + stroke(r, [9, 20], [12, 28], o);
      break;
    case "pen":
      d = rect(r, 6, 3, 18, 24, o) + stroke(r, [10, 10], [20, 10], o) + stroke(r, [10, 15], [20, 15], o) + stroke(r, [10, 20], [16, 20], o) + stroke(r, [26, 14], [21, 30], o);
      break;
  }
  return (
    <svg viewBox="0 0 32 32" className={styles.pencilIcon} aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

function LogoMark({ id, size }: { id: Logo; size: number }) {
  if (id.startsWith("pencil:")) {
    return (
      <span className={styles.logo} style={{ width: size, height: size }}>
        <PencilIcon kind={id.slice(7)} />
      </span>
    );
  }
  return (
    <span className={styles.logo} style={{ width: size, height: size }}>
      <Image src={`/logos/${id}.svg`} alt="" width={size} height={size} unoptimized />
    </span>
  );
}

/* ------------------------------------------------------------------ the desk scene (640 × 400) */

const SCREEN = { x: 342, y: 52, w: 246, h: 148 };
const pc = (n: number, of: number) => `${Math.round((n / of) * 10000) / 100}%`;

function Limb({ d, w, className }: { d: string; w: number; className?: string }) {
  return (
    <g className={className}>
      <path d={d} className={styles.limbOut} style={{ strokeWidth: w + 4 }} />
      <path d={d} className={styles.limbIn} style={{ strokeWidth: w }} />
    </g>
  );
}

function Scene() {
  const r = seeded(hash("workshop-desk"));
  const o = { wobble: 0.7, overshoot: 3 };
  // desk, monitor, chair
  const deskTop: Pt[] = [[200, 270], [632, 270], [632, 282], [200, 282]];
  let furniture = poly(r, deskTop, o) + stroke(r, [216, 282], [216, 392], o) + stroke(r, [616, 282], [616, 392], o);
  furniture += rect(r, 330, 40, 270, 180, o) + stroke(r, [455, 220], [455, 256], o) + stroke(r, [475, 220], [475, 256], o) + ellipse(r, [465, 263], 46, 6);
  furniture += stroke(r, [60, 128], [54, 300], { wobble: 1, overshoot: 2 }) + stroke(r, [68, 130], [62, 300], { wobble: 1, overshoot: 2 });
  furniture += poly(r, [[50, 298], [176, 298], [176, 308], [50, 308]], o) + stroke(r, [112, 308], [112, 374], o) + stroke(r, [72, 380], [152, 380], o);
  furniture += ellipse(r, [74, 386], 5, 5) + ellipse(r, [150, 386], 5, 5);
  furniture += stroke(r, [0, 394], [640, 394], { wobble: 1.4, overshoot: 0 });
  // mug and steam
  const mug = rect(r, 604, 242, 22, 27, { wobble: 0.5, overshoot: 1 }) + curve([626, 248], [636, 256], [626, 263]);
  const steam = wave(r, [612, 236], [608, 206], 3) + wave(r, [620, 236], [624, 210], 3);
  const keyboard = poly(r, [[232, 262], [322, 262], [328, 269], [226, 269]], { wobble: 0.4, overshoot: 1 }) + stroke(r, [240, 265], [314, 265], { wobble: 0.6, overshoot: 0 });
  const tablet = poly(r, [[228, 262], [320, 262], [324, 269], [224, 269]], { wobble: 0.4, overshoot: 1 }) + rect(r, 238, 263, 72, 3, { wobble: 0.2, overshoot: 0 });

  // the man at the desk: Arpit, in pencil
  const head = ellipse(r, [124, 116], 29, 31);
  const hair = curve([96, 112], [96, 80], [128, 82]) + curve([128, 82], [154, 84], [154, 104]) + curve([100, 98], [112, 86], [126, 88]) + curve([104, 108], [118, 92], [140, 92]);
  const face = ellipse(r, [146, 116], 8, 7) + stroke(r, [138, 114], [108, 112], { wobble: 0.3, overshoot: 0 }) + stroke(r, [153, 120], [159, 129], { wobble: 0.3, overshoot: 0 }) + stroke(r, [159, 129], [152, 131], { wobble: 0.3, overshoot: 0 }) + curve([143, 139], [148, 142], [152, 138]) + curve([110, 114], [104, 122], [112, 128]);
  const neck = stroke(r, [118, 146], [118, 166], o) + stroke(r, [133, 146], [133, 164], o);
  const torso: Pt[] = [[84, 168], [142, 164], [160, 228], [152, 296], [80, 298], [76, 230]];
  const collar = curve([112, 168], [124, 186], [138, 166]);
  const bubble = ellipse(r, [172, 84], 4, 4) + ellipse(r, [186, 66], 6, 6) + ellipse(r, [226, 38], 36, 22);

  return (
    <svg className={styles.sceneSvg} viewBox="0 0 640 400" aria-hidden="true" focusable="false">
      <clipPath id="ws-desk">
        <polygon points={deskTop.map((p) => p.join(",")).join(" ")} />
      </clipPath>
      <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} className={styles.screenBg} />
      <path d={hatch(r, deskTop, 60, 5)} clipPath="url(#ws-desk)" className={styles.shade} />
      <path d={furniture} className={styles.ink} />
      <path d={mug} className={styles.ink} />
      <path d={steam} className={`${styles.ink} ${styles.steam}`} />
      <path d={keyboard} className={`${styles.ink} ${styles.keyboard}`} />
      <path d={tablet} className={`${styles.ink} ${styles.tablet}`} />

      {/* far arm, behind the body */}
      <g className={styles.farArm}>
        <Limb d="M112 184 L138 244" w={13} />
        <g className={styles.farFore}>
          <Limb d="M138 244 L246 262" w={11} />
          <circle cx="248" cy="262" r="6" className={styles.hand} />
        </g>
      </g>
      {/* legs */}
      <Limb d="M100 290 L210 294 L214 378" w={22} />
      <path d={stroke(r, [206, 386], [242, 388], o)} className={styles.ink} />

      <g className={styles.body}>
        <path d={`M${torso.map((p) => p.join(" ")).join("L")}Z`} className={styles.torso} />
        <path d={poly(r, torso, { wobble: 0.6, overshoot: 2 }) + collar} className={styles.ink} />
        <path d={neck} className={styles.ink} />
        <g className={styles.head}>
          <ellipse cx="124" cy="116" rx="29" ry="31" className={styles.skin} />
          <path d={head + face} className={styles.ink} />
          <path d={hair} className={styles.hair} />
          <circle cx="147" cy="116" r="1.8" className={styles.eye} />
        </g>
      </g>

      {/* near arm: typing, drawing or thinking */}
      <g className={styles.nearArm}>
        <Limb d="M128 184 L152 246" w={14} />
        <g className={styles.fore}>
          <Limb d="M152 246 L236 262" w={12} />
          <circle cx="238" cy="262" r="6.5" className={styles.hand} />
          <path d={stroke(r, [234, 266], [250, 248], { wobble: 0.2, overshoot: 0 })} className={`${styles.ink} ${styles.stylus}`} />
        </g>
        <g className={styles.thinkFore}>
          <Limb d="M152 246 L150 150" w={12} />
          <circle cx="150" cy="146" r="6.5" className={styles.hand} />
        </g>
      </g>

      <g className={styles.bubble}>
        <path d={bubble} className={styles.ink} />
        <text x="226" y="48" textAnchor="middle" className={styles.bubbleText}>
          ?
        </text>
      </g>
      <g className={styles.check}>
        <circle cx="186" cy="70" r="15" className={styles.checkDot} />
        <path d="M178 70 L184 77 L195 62" className={styles.checkMark} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ the editor */

const KW = /^(const|let|var|function|return|import|from|export|type|async|await|for|of|if|else|while|def|print|class|abstract|extends|constructor|private|public|new|fn|main|impl|pub|int|SELECT|FROM|GROUP|BY|ORDER|DESC|CREATE|TABLE|POLICY|ON|USING|ALTER|ENABLE|ROW|LEVEL|SECURITY|PRIMARY|KEY|REFERENCES|NOT|NULL|INSERT|INTO|VALUES|AS|COUNT|witness|circuit|assert|super|true|false|test|expect|include|std)$/;

function highlight(src: string, mode: Bench["mode"]): ReactNode[] {
  if (mode === "doc") return [src];
  const out: ReactNode[] = [];
  const re = /(\/\/[^\n]*|#(?!include)[^\n]*|--[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`[^`]*`?)|(\b\d[\d_.]*\b)|(\b[A-Za-z_]+\b)|(^\$|\n\$)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index));
    const [t, com, str, num, word, prompt] = m;
    if (com && mode !== "shell") out.push(<span key={k++} className={styles.tCom}>{t}</span>);
    else if (com) out.push(t);
    else if (str) out.push(<span key={k++} className={styles.tStr}>{t}</span>);
    else if (num) out.push(<span key={k++} className={styles.tNum}>{t}</span>);
    else if (word && KW.test(word)) out.push(<span key={k++} className={styles.tKw}>{t}</span>);
    else if (prompt) out.push(<span key={k++} className={styles.tPrompt}>{t}</span>);
    else out.push(t);
    last = m.index + t.length;
  }
  if (last < src.length) out.push(src.slice(last));
  return out;
}

function Counter() {
  const [n, setN] = useState(0);
  return (
    <button type="button" className={styles.liveCounter} onClick={() => setN(n + 1)}>
      clicked {n} times
    </button>
  );
}

function Live({ kind }: { kind: NonNullable<Bench["live"]> }) {
  const r = seeded(hash("live-" + kind));
  const o = { wobble: 0.8, overshoot: 2 };
  switch (kind) {
    case "counter":
      return <Counter />;
    case "pill":
      return (
        <button type="button" className={styles.livePill}>
          Let&apos;s talk
        </button>
      );
    case "card":
      return (
        <article className={styles.liveCard}>
          <h3>Hello</h3>
          <p>Plain HTML, plain CSS.</p>
        </article>
      );
    case "milo": {
      // a quick fox sketch is drawn first, then the finished character from Wordoo appears
      const fox = poly(r, [[40, 40], [58, 8], [70, 34]], o, false) + poly(r, [[110, 34], [122, 8], [140, 40]], o, false) + curve([40, 40], [36, 80], [90, 112]) + curve([140, 40], [144, 80], [90, 112]) + curve([70, 34], [90, 26], [110, 34]) + ellipse(r, [70, 62], 4, 5) + ellipse(r, [110, 62], 4, 5) + ellipse(r, [90, 92], 6, 4) + curve([60, 84], [76, 104], [90, 96]) + curve([120, 84], [104, 104], [90, 96]);
      return (
        <div className={styles.liveDraw} data-kind="milo">
          <svg viewBox="0 0 180 120" className={styles.drawSvg} aria-hidden="true">
            <path d={fox} pathLength={1} />
          </svg>
          <Image src="/projects/wordoo/char.milo.cheer.webp" alt="Milo the fox, Wordoo's guide character, drawn by Arpit." width={281} height={385} className={styles.milo} />
        </div>
      );
    }
    case "poster": {
      const d = rect(r, 30, 6, 120, 156, o) + rect(r, 44, 70, 92, 50, o) + stroke(r, [56, 70], [124, 120], o) + stroke(r, [124, 70], [56, 120], o) + rect(r, 62, 136, 56, 14, o);
      return (
        <div className={styles.liveDraw}>
          <svg viewBox="0 0 180 168" className={styles.drawSvg} aria-hidden="true">
            <path d={d} pathLength={1} />
            <text x="90" y="34" textAnchor="middle" className={styles.posterHead}>
              LAUNCH
            </text>
            <text x="90" y="56" textAnchor="middle" className={styles.posterSub}>
              DAY
            </text>
          </svg>
        </div>
      );
    }
  }
}

/* ------------------------------------------------------------------ the room */

type Phase = "idle" | "think" | "work" | "done";

const ALL = drawers.flatMap((d) => d.tools.map((t) => ({ ...t, drawer: d.label })));

export function Workshop() {
  const [sel, setSel] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [typed, setTyped] = useState(0);
  const [run, setRun] = useState(0);
  const benchRef = useRef<HTMLElement>(null);
  const tool = sel ? ALL.find((t) => t.name === sel)! : null;
  const b = sel ? bench[sel] : null;

  useEffect(() => {
    if (!b) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const len = b.code.length;
    if (reduce) {
      setTyped(len);
      setPhase("done");
      return;
    }
    setTyped(0);
    let raf = 0;
    let t1 = 0;
    let t2 = 0;
    const work = () => {
      setPhase("work");
      if (b.act === "draw" || len === 0) {
        t2 = window.setTimeout(() => setPhase("done"), 2400);
        return;
      }
      const dur = Math.max(900, Math.min(2600, len * 18));
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        setTyped(Math.round(len * k));
        if (k < 1) raf = requestAnimationFrame(tick);
        else t2 = window.setTimeout(() => setPhase("done"), 300);
      };
      raf = requestAnimationFrame(tick);
    };
    if (b.act === "think") {
      setPhase("think");
      t1 = window.setTimeout(work, 1200);
    } else work();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [b, run]);

  const pick = (name: string) => {
    if (name === sel) setRun((n) => n + 1);
    setSel(name);
    if (window.matchMedia("(max-width: 1000px)").matches) {
      requestAnimationFrame(() => benchRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
    }
  };

  const shown = b ? b.code.slice(0, typed) : "";

  return (
    <div className={styles.workshop}>
      <section ref={benchRef} className={styles.bench} aria-labelledby="bench-title" data-act={b?.act ?? "type"} data-phase={phase}>
        <div className={styles.scene}>
          <Scene />
          <div className={styles.monitor} style={{ left: pc(SCREEN.x, 640), top: pc(SCREEN.y, 400), width: pc(SCREEN.w, 640), height: pc(SCREEN.h, 400) }}>
            {b && tool ? (
              <div key={sel! + run} className={styles.splash}>
                <span className={styles.splashLogos}>
                  {b.logos.map((l) => (
                    <LogoMark key={l} id={l} size={40} />
                  ))}
                </span>
                <span className={styles.splashName}>{tool.name}</span>
                <span className={styles.bar}>
                  <span />
                </span>
              </div>
            ) : (
              <p className={styles.idle}>
                pick a tool<span className={styles.caret}>_</span>
              </p>
            )}
          </div>
        </div>

        <p className={styles.doing} aria-live="polite">
          {b && tool ? (
            <>
              Arpit is {b.doing} <span className={styles.with}>with {tool.name}</span>
            </>
          ) : (
            <>Take a tool off the pegboard and Arpit will put it to work.</>
          )}
        </p>

        {b && tool ? (
          <div className={styles.panel}>
            <div className={styles.editor} data-mode={b.mode}>
              <div className={styles.titlebar}>
                <span className={styles.dots} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className={styles.file}>{b.file}</span>
              </div>
              {b.code && (
                <>
                  <pre className={styles.code} aria-hidden="true">
                    {highlight(shown, b.mode)}
                    {phase !== "done" && <span className={styles.caret}>▍</span>}
                  </pre>
                  <pre className="sr-only">{b.code}</pre>
                </>
              )}
              {(b.live || b.out) && (
                <div className={styles.out} data-show={phase === "done" || b.act === "draw" ? "" : undefined}>
                  {b.out && b.out.map((l, i) => <div key={i}>{l}</div>)}
                  {b.live && (phase === "done" || b.act === "draw") && <Live key={sel! + run} kind={b.live} />}
                </div>
              )}
            </div>
            <div className={styles.info}>
              <h2 id="bench-title" className={styles.toolName}>
                <span className={styles.infoLogos}>
                  {b.logos.map((l) => (
                    <LogoMark key={l} id={l} size={30} />
                  ))}
                </span>
                {tool.name}
              </h2>
              <p className={styles.where}>
                <span>Where I&apos;ve used it:</span> {tool.where}
              </p>
              <div className={styles.infoActions}>
                {b.href && (
                  <Link href={b.href.to} className={styles.link}>
                    {b.href.label} <span aria-hidden="true">→</span>
                  </Link>
                )}
                <button type="button" className={styles.again} onClick={() => setRun((n) => n + 1)}>
                  Run it again <span aria-hidden="true">↻</span>
                </button>
              </div>
              <p className={styles.fine}>{b.fine ?? "The example on screen was written for this page; the project link shows the real work."}</p>
            </div>
          </div>
        ) : (
          <h2 id="bench-title" className="sr-only">
            The workbench
          </h2>
        )}
      </section>

      <div className={styles.pegboard}>
        <SketchBorder seed="pegboard" className={styles.boardEdge} />
        {drawers.map((d, gi) => (
          <div key={d.id} className={styles.group}>
            <h3 className={styles.groupTitle}>
              {d.label} <span>· {d.note}</span>
            </h3>
            <ul className={styles.tags} aria-label={d.label}>
              {d.tools.map((t: Tool, ti) => {
                const on = t.name === sel;
                const logos = bench[t.name]?.logos ?? [];
                return (
                  <li key={t.name} style={{ "--tilt": `${((gi * 7 + ti * 5) % 7) - 3}deg` } as React.CSSProperties}>
                    <button type="button" className={styles.tag} aria-pressed={on} aria-controls="bench-title" onClick={() => pick(t.name)}>
                      <span className={styles.peg} aria-hidden="true" />
                      <span className={styles.tagLogos}>
                        {logos.map((l) => (
                          <LogoMark key={l} id={l} size={22} />
                        ))}
                      </span>
                      <span className={styles.tagName}>{t.name}</span>
                      {on && <span className={styles.inUse}>on the bench</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
