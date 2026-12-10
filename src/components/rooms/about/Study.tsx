"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ellipse, hatch, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { SketchBorder } from "@/components/work/Sketch";
import { areas, beyond, building, education, principles, profile } from "@/data/personal";
import { curve, leaf, rect, scribble, wave } from "../draw";
import styles from "./study.module.css";

/* ------------------------------------------------------------------ drawing */
// The study is drawn once, in a 1200×720 box. Each object keeps its own path
// set so it can darken on hover and take colour when it is picked.

const W = 1200;
const H = 720;
const r = seeded(4021);
const L = { wobble: 1.1, overshoot: 4 };

type Shade = { pts: Pt[]; d: string };
type Art = { line: string; shade?: Shade[]; accent?: string };
/** Hatching that stays inside its polygon (clipped when drawn). */
const sh = (pts: Pt[], angle: number, gap: number): Shade => ({ pts, d: hatch(r, pts, angle, gap) });

const room: Art = {
  line:
    // floor and skirting
    stroke(r, [0, 640], [W, 636], { wobble: 2, overshoot: 0 }) +
    stroke(r, [0, 652], [W, 650], { wobble: 2, overshoot: 0 }) +
    // desk top and front
    poly(r, [[50, 492], [1180, 492], [1196, 516], [34, 516]], L) +
    stroke(r, [34, 516], [34, 530], L) +
    stroke(r, [1196, 516], [1196, 530], L) +
    stroke(r, [34, 530], [1196, 530], L) +
    // legs and a drawer
    poly(r, [[66, 530], [92, 530], [92, 712], [66, 712]], L) +
    poly(r, [[1140, 530], [1166, 530], [1166, 712], [1140, 712]], L) +
    rect(r, 880, 530, 240, 70) +
    stroke(r, [970, 566], [1030, 566], { wobble: 0.6, overshoot: 1 }),
  shade: [sh([[34, 516], [1196, 516], [1196, 530], [34, 530]], 70, 5), sh([[66, 530], [92, 530], [92, 712], [66, 712]], 60, 6), sh([[1140, 530], [1166, 530], [1166, 712], [1140, 712]], 60, 6)],
};

const notes: Art = (() => {
  const n1: Pt[] = [[118, 86], [238, 80], [244, 192], [122, 198]];
  const n2: Pt[] = [[262, 72], [378, 78], [374, 186], [258, 182]];
  const n3: Pt[] = [[176, 214], [296, 208], [300, 300], [180, 306]];
  let line = poly(r, n1, L) + poly(r, n2, L) + poly(r, n3, L);
  // tape
  line += poly(r, [[160, 72], [204, 70], [205, 90], [161, 92]], { wobble: 0.6, overshoot: 1 });
  line += poly(r, [[300, 62], [342, 66], [340, 86], [298, 82]], { wobble: 0.6, overshoot: 1 });
  line += ellipse(r, [238, 214], 5, 5);
  return { line, accent: `M${n1.join("L")}Z M${n2.join("L")}Z M${n3.join("L")}Z` };
})();

const books: Art = (() => {
  let line = rect(r, 104, 446, 196, 44) + rect(r, 122, 406, 164, 40) + rect(r, 112, 370, 176, 36);
  // spines
  line += stroke(r, [128, 446], [128, 490], L) + stroke(r, [142, 406], [142, 446], L) + stroke(r, [132, 370], [132, 406], L);
  line += scribble(r, 150, 468, 110) + scribble(r, 160, 427, 90) + scribble(r, 150, 389, 100);
  // a standing book leaning on the stack
  line += poly(r, [[304, 330], [330, 324], [354, 488], [326, 492]], L);
  return {
    line,
    shade: [sh([[122, 406], [286, 406], [286, 446], [122, 446]], 45, 5), sh([[304, 330], [330, 324], [354, 488], [326, 492]], -30, 5)],
    accent: "M122 406H286V446H122Z M304 330L330 324L354 488L326 492Z",
  };
})();

const laptop: Art = (() => {
  const screen: Pt[] = [[384, 240], [690, 236], [700, 440], [376, 444]];
  let line = poly(r, screen, L) + poly(r, [[398, 254], [676, 251], [684, 426], [392, 429]], { wobble: 0.8, overshoot: 2 });
  // code on the screen
  const rows: [number, number][] = [
    [412, 120], [432, 170], [432, 90], [452, 200], [452, 140], [432, 60], [412, 110], [432, 180], [452, 96],
  ];
  rows.forEach(([x, w], i) => (line += stroke(r, [x, 276 + i * 17], [x + w, 276 + i * 17], { wobble: 0.8, overshoot: 0 })));
  // base and keys
  line += poly(r, [[376, 444], [700, 440], [744, 486], [334, 490]], L);
  for (let i = 0; i < 3; i++) line += stroke(r, [372 - i * 8, 454 + i * 9], [706 + i * 8, 451 + i * 9], { wobble: 0.6, overshoot: 0 });
  line += rect(r, 500, 474, 82, 10, { wobble: 0.5, overshoot: 1 });
  return { line, accent: `M${screen.join("L")}Z` };
})();

const notebook: Art = (() => {
  const left: Pt[] = [[756, 452], [846, 444], [852, 486], [760, 494]];
  const right: Pt[] = [[846, 444], [934, 450], [940, 490], [852, 486]];
  let line = poly(r, left, L) + poly(r, right, L);
  for (let i = 0; i < 3; i++) {
    line += stroke(r, [770, 460 + i * 9], [838, 454 + i * 9], { wobble: 0.5, overshoot: 0 });
    line += stroke(r, [860, 456 + i * 9], [926, 460 + i * 9], { wobble: 0.5, overshoot: 0 });
  }
  // pencil lying across
  line += poly(r, [[868, 500], [966, 470], [970, 478], [872, 508]], { wobble: 0.6, overshoot: 1 });
  line += stroke(r, [966, 470], [984, 471], { wobble: 0.4, overshoot: 0 }) + stroke(r, [984, 471], [970, 478], { wobble: 0.4, overshoot: 0 });
  return { line, accent: `M${left.join("L")}Z M${right.join("L")}Z` };
})();

const mug: Art = (() => {
  let line = ellipse(r, [1010, 398], 34, 9);
  line += stroke(r, [976, 400], [981, 482], L) + stroke(r, [1044, 400], [1039, 482], L);
  line += curve([981, 482], [1010, 494], [1039, 482]);
  line += curve([1043, 418], [1074, 430], [1041, 462]) + curve([1043, 428], [1062, 436], [1042, 452]);
  line += wave(r, [998, 384], [994, 334], 4) + wave(r, [1020, 382], [1024, 322], 4);
  return {
    line,
    shade: [sh([[1022, 404], [1044, 400], [1039, 482], [1018, 488]], 70, 4)],
    accent: "M976 400L1044 400L1039 482Q1010 494 981 482Z",
  };
})();

const plant: Art = (() => {
  const pot: Pt[] = [[1084, 418], [1164, 418], [1152, 490], [1096, 490]];
  let line = poly(r, pot, L) + stroke(r, [1080, 432], [1168, 432], L);
  const base: Pt = [1124, 418];
  line += leaf(r, base, [1074, 330], 16) + leaf(r, base, [1112, 300], 14) + leaf(r, base, [1160, 314], 15) + leaf(r, base, [1184, 370], 13) + leaf(r, base, [1060, 392], 11);
  return {
    line,
    shade: [sh(pot, 60, 5)],
    accent: "M1124 418Q1060 360 1074 330Q1100 360 1124 418Z M1124 418Q1100 320 1112 300Q1140 330 1124 418Z M1124 418Q1150 330 1160 314Q1170 360 1124 418Z",
  };
})();

// The portrait sits in a hanging frame; the photo itself is an <Image> laid over the inner box.
const PHOTO = { x: 818, y: 92, w: 156, h: 156 };
const photo: Art = (() => {
  let line = stroke(r, [896, 30], [804, 76], { wobble: 0.8, overshoot: 0 }) + stroke(r, [896, 30], [988, 76], { wobble: 0.8, overshoot: 0 });
  line += ellipse(r, [896, 28], 4, 4);
  line += rect(r, 796, 70, 200, 200) + rect(r, PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h, { wobble: 0.6, overshoot: 2 });
  return { line, shade: [sh([[796, 70], [996, 70], [996, 92], [796, 92]], 30, 5)] };
})();

function Shades({ id, list }: { id: string; list?: Shade[] }) {
  if (!list) return null;
  return (
    <>
      {list.map((x, i) => (
        <g key={i}>
          <clipPath id={`sh-${id}-${i}`}>
            <polygon points={x.pts.map((p) => p.join(",")).join(" ")} />
          </clipPath>
          <path d={x.d} clipPath={`url(#sh-${id}-${i})`} className={styles.shade} />
        </g>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ objects */
type Id = "photo" | "notebook" | "laptop" | "books" | "notes" | "plant" | "mug";
type Obj = { id: Id; thing: string; topic: string; art: Art; box: [number, number, number, number]; tag: Pt };

const OBJECTS: Obj[] = [
  { id: "photo", thing: "Photo", topic: "Hello", art: photo, box: [790, 20, 214, 258], tag: [1010, 160] },
  { id: "notebook", thing: "Notebook", topic: "Education", art: notebook, box: [750, 438, 240, 74], tag: [790, 540] },
  { id: "laptop", thing: "Laptop", topic: "What I build", art: laptop, box: [330, 230, 418, 264], tag: [520, 220] },
  { id: "books", thing: "Books", topic: "Areas I've worked in", art: books, box: [100, 320, 258, 174], tag: [120, 300] },
  { id: "notes", thing: "Wall notes", topic: "How I work", art: notes, box: [110, 60, 274, 250], tag: [400, 130] },
  { id: "plant", thing: "Plant", topic: "Beyond the code", art: plant, box: [1056, 296, 134, 196], tag: [1070, 270] },
  { id: "mug", thing: "Mug", topic: "Off the clock", art: mug, box: [970, 318, 110, 176], tag: [920, 330] },
];

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/* ------------------------------------------------------------------ panels */
function Panel({ id }: { id: Id }) {
  switch (id) {
    case "photo":
      return (
        <>
          <h2 className={styles.ph}>Hi, I&apos;m Arpit.</h2>
          <p>{profile.intro}</p>
          <p className={styles.meta}>Based in {profile.location}.</p>
        </>
      );
    case "notebook":
      return (
        <>
          <h2 className={styles.ph}>{education.school}</h2>
          <dl className={styles.facts}>
            <div>
              <dt>Degree</dt>
              <dd>{education.degree}</dd>
            </div>
            <div>
              <dt>Years</dt>
              <dd>{education.years}</dd>
            </div>
            <div>
              <dt>CGPA</dt>
              <dd>{education.cgpa}</dd>
            </div>
          </dl>
          <p className={styles.meta}>Fundamentals: {education.fundamentals.join(" · ")}.</p>
        </>
      );
    case "laptop":
      return (
        <>
          <h2 className={styles.ph}>What I like building</h2>
          <ul className={styles.items}>
            {building.map((b) => (
              <li key={b.title}>
                <strong>{b.title}.</strong> {b.body}{" "}
                <Link href={b.href} className={styles.ev}>
                  {b.from} →
                </Link>
              </li>
            ))}
          </ul>
        </>
      );
    case "books":
      return (
        <>
          <h2 className={styles.ph}>Areas I&apos;ve worked in</h2>
          <p className={styles.meta}>Each one has a project behind it.</p>
          <ul className={styles.areas}>
            {areas.map((a) => (
              <li key={a.area}>
                <span>{a.area}</span>
                <em>{a.from}</em>
              </li>
            ))}
          </ul>
        </>
      );
    case "notes":
      return (
        <>
          <h2 className={styles.ph}>How I work</h2>
          <ol className={styles.items}>
            {principles.map((p) => (
              <li key={p.no}>
                <strong>{p.title}</strong> {p.body} <em className={styles.from}>from {p.from}</em>
              </li>
            ))}
          </ol>
        </>
      );
    case "plant":
      return (
        <>
          <h2 className={styles.ph}>Beyond the code</h2>
          <ul className={styles.items}>
            {beyond.map((b) => (
              <li key={b.title}>
                <strong>{b.title}.</strong> {b.body}
              </li>
            ))}
          </ul>
        </>
      );
    case "mug":
      return (
        <>
          <h2 className={styles.ph}>Off the clock</h2>
          <p>When I&apos;m not shipping code, I&apos;m usually doing something right next to it.</p>
          <ul className={styles.offList}>
            <li>
              <strong>Quizzing.</strong> I like a good business quiz. At Iris&apos;26, IIM Indore, I made the top 8 of more than 500 teams.
            </li>
            <li>
              <strong>Drawing.</strong> I drew the 48 characters, scenes and props for Wordoo, a reading adventure for children with dyslexia.
            </li>
            <li>
              <strong>Money and markets.</strong> I&apos;m the Technical Head of the Money Matters Club at IIIT Naya Raipur.
            </li>
            <li>
              <strong>Showing up.</strong> Hackathons with team Kavach, and volunteering at the Digital India Talk Show for the IndiaAI Impact Summit.
            </li>
          </ul>
        </>
      );
  }
}

/* ------------------------------------------------------------------ component */
export function Study() {
  const [active, setActive] = useState<Id>("photo");
  const [hover, setHover] = useState<Id | null>(null);
  const current = OBJECTS.find((o) => o.id === active)!;

  return (
    <div className={styles.study}>
      <div className={styles.sceneWrap}>
        <div className={styles.scene}>
          <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} aria-hidden="true" focusable="false">
            <defs>
              <clipPath id="study-photo">
                <rect x={PHOTO.x} y={PHOTO.y} width={PHOTO.w} height={PHOTO.h} />
              </clipPath>
            </defs>
            <g className={styles.room}>
              <Shades id="room" list={room.shade} />
              <path d={room.line} pathLength={1} className={styles.line} />
            </g>
            {OBJECTS.map((o, i) => (
              <g
                key={o.id}
                className={styles.obj}
                data-on={active === o.id || undefined}
                data-hover={hover === o.id || undefined}
                style={{ "--i": i } as React.CSSProperties}
              >
                {o.art.accent && <path d={o.art.accent} className={styles.accent} />}
                <Shades id={o.id} list={o.art.shade} />
                <path d={o.art.line} pathLength={1} className={styles.line} />
              </g>
            ))}
            <g className={styles.scrawl}>
              <text x={132} y={128} transform="rotate(-3 132 128)">one source</text>
              <text x={132} y={156} transform="rotate(-3 132 156)">of truth</text>
              <text x={272} y={116} transform="rotate(3 272 116)">guard it</text>
              <text x={272} y={144} transform="rotate(3 272 144)">server-side</text>
              <text x={192} y={252} transform="rotate(-2 192 252)">ship once,</text>
              <text x={192} y={280} transform="rotate(-2 192 280)">update all</text>
            </g>
            {OBJECTS.map((o) => (
              <text key={o.id} x={o.tag[0]} y={o.tag[1]} className={styles.tag} data-on={active === o.id || hover === o.id || undefined}>
                {o.thing.toLowerCase()}
              </text>
            ))}
          </svg>
          <div className={styles.photo} style={{ left: pct(PHOTO.x, W), top: pct(PHOTO.y, H), width: pct(PHOTO.w, W), height: pct(PHOTO.h, H) }}>
            <Image src={profile.portrait.src} alt="" fill sizes="(max-width: 760px) 30vw, 160px" className={styles.photoImg} loading="eager" />
          </div>
          {/* Pointer targets laid over each object. Keyboard and screen readers use the list below instead. */}
          {OBJECTS.map((o) => (
            <button
              key={o.id}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className={styles.hot}
              style={{ left: pct(o.box[0], W), top: pct(o.box[1], H), width: pct(o.box[2], W), height: pct(o.box[3], H) }}
              onClick={() => setActive(o.id)}
              onPointerEnter={() => setHover(o.id)}
              onPointerLeave={() => setHover((h) => (h === o.id ? null : h))}
            />
          ))}
        </div>
        <p className={styles.hint} aria-hidden="true">
          pick up anything on the desk ↑
        </p>
        <div className={styles.chips} role="group" aria-label="Things in the study">
          {OBJECTS.map((o) => (
            <button
              key={o.id}
              type="button"
              className={styles.chip}
              aria-pressed={active === o.id}
              aria-controls="study-panel"
              onClick={() => setActive(o.id)}
              onPointerEnter={() => setHover(o.id)}
              onPointerLeave={() => setHover((h) => (h === o.id ? null : h))}
              onFocus={() => setHover(o.id)}
              onBlur={() => setHover(null)}
            >
              <span className={styles.chipThing}>{o.thing}</span>
              <span className={styles.chipTopic}>{o.topic}</span>
            </button>
          ))}
        </div>
      </div>

      <section id="study-panel" className={styles.panel} aria-live="polite" aria-label={`${current.thing}: ${current.topic}`}>
        <SketchBorder seed={`panel-${active}`} className={styles.border} />
        {active === "photo" && (
          <div className={styles.portrait}>
            <Image src={profile.portrait.src} alt={profile.portrait.alt} width={profile.portrait.w} height={profile.portrait.h} sizes="120px" loading="eager" />
          </div>
        )}
        <p className={styles.kicker}>
          {current.thing} · {current.topic}
        </p>
        <div key={active} className={styles.body}>
          <Panel id={active} />
        </div>
      </section>
    </div>
  );
}
