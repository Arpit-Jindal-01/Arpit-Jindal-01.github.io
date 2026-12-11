"use client";

import gsap from "gsap";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { PIGMENT } from "@/components/corridor/colour";
import { clunk, ding, tick, whir } from "@/components/sound/sound";
import { profile } from "@/data/personal";
import {
  BUTTONS,
  CAR,
  DOOR,
  DIAL,
  H,
  OPENING,
  PANEL,
  SCONCES,
  SHEET,
  SLOT,
  STOPS,
  STOP_LABELS,
  W,
  WINDOW,
  R4,
  R4_PAPER,
  buttonArt,
  carRoom,
  dial,
  doorArt,
  fittings,
  floorArt,
  frame,
  panel,
  room,
  room4,
  spill,
  type Shade,
} from "./elevator-art";
import { Sheet, type Letter } from "./Sheet";
import styles from "./elevator.module.css";

/**
 * The Contact room: an impossible elevator. Four destinations that are not
 * places (ideas, opportunities, collaborations, conversations); the last one
 * has a desk and a blank sheet of paper, and the letter you write on it goes
 * back out through the slot in the control panel to your own email app.
 */

type Floor = {
  id: "ideas" | "opportunities" | "collaborations" | "conversations";
  n: string;
  name: string;
  desc: string;
  line: string;
  items: string[];
  cta?: string;
  subject?: string;
  pigment: string;
};

export const FLOORS: Floor[] = [
  {
    id: "ideas",
    n: "01",
    name: "Ideas",
    desc: "sketches & half-finished things",
    line: "Have something interesting in mind?",
    items: ["Share an idea, however rough", "Talk through a project you're planning", "Think out loud with someone who builds"],
    cta: "Start a conversation about an idea",
    subject: "An idea I'd like to share",
    pigment: PIGMENT.sun,
  },
  {
    id: "opportunities",
    n: "02",
    name: "Opportunities",
    desc: "internships & real roles",
    line: "Maybe there's something we can build together.",
    items: ["Internship opportunities", "Software engineering roles", "A professional conversation"],
    cta: "Write about an opportunity",
    subject: "An opportunity",
    pigment: PIGMENT.wood,
  },
  {
    id: "collaborations",
    n: "03",
    name: "Collaborations",
    desc: "hackathons, startups, builds",
    line: "Good things happen when different minds meet.",
    items: ["Hackathon teams", "Startup ideas", "Technical projects", "Building something together"],
    cta: "Propose a collaboration",
    subject: "Let's build something together",
    pigment: PIGMENT.terracotta,
  },
  {
    id: "conversations",
    n: "04",
    name: "Conversations",
    desc: "no agenda. just hello.",
    line: "No agenda. Just say hello.",
    items: [],
    pigment: "#D9B98F",
  },
];

/** What the directory board says each floor holds. */
const DIRECTORY = ["a wall of sketches; pitch an idea", "internships, roles, serious talk", "hackathons, startups, building together", "the contact room: write to Arpit"];

/** The floors you pass on the way: none of them are on any plan of the building. */
const IMPOSSIBLE = ["B3", "7¾", "∞", "−2", "13½", "??", "π", "0.5", "404", "½", "99", "ø"];

const wait = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));
const place = (x: number, y: number, w: number, h: number) => ({ "--x": x, "--y": y, "--w": w, "--h": h }) as CSSProperties;

function Shades({ id, list }: { id: string; list: Shade[] }) {
  return (
    <>
      <defs>
        {list.map((s, i) => (
          <clipPath key={i} id={`${id}-${i}`}>
            <polygon points={s.pts.map((p) => p.join(",")).join(" ")} />
          </clipPath>
        ))}
      </defs>
      {list.map((s, i) => (
        <path key={i} d={s.d} clipPath={`url(#${id}-${i})`} className={styles.shade} />
      ))}
    </>
  );
}

type Phase = "lobby" | "riding" | "open" | "sending" | "sent";

/** Set by the Work room's incubator ("Start a conversation"): arrive and ride to this floor. */
export const GOTO_KEY = "c2-contact-goto";

export function Elevator() {
  const root = useRef<HTMLDivElement>(null);
  const needle = useRef<SVGGElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const paper = useRef<HTMLButtonElement>(null);
  const roomHeading = useRef<HTMLHeadingElement>(null);
  const insideRef = useRef(false);
  const [inside, setInsideState] = useState(false);
  const setInside = (v: boolean) => {
    insideRef.current = v;
    setInsideState(v);
  };
  const busy = useRef(false);
  const [floor, setFloor] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("lobby");
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [pressed, setPressed] = useState<number | null>(null);
  const [readout, setReadout] = useState("L · LOBBY");
  const [say, setSay] = useState("");
  const [subject, setSubject] = useState("");
  const [sheet, setSheet] = useState(false);
  const [sent, setSent] = useState<Letter | null>(null);
  /** Sent here from the Work room's "Start a conversation": go straight to floor 04 and point at the paper. */
  const [invited, setInvited] = useState(false);

  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** The needle on the dial, in degrees from straight up. */
  const point = useCallback((deg: number, dur = 0.6, ease = "elastic.out(1, 0.5)") => {
    const g = needle.current;
    if (!g) return;
    if (dur === 0 || calm()) gsap.set(g, { rotation: deg, svgOrigin: `${DIAL.cx} ${DIAL.cy - 2}` });
    else gsap.to(g, { rotation: deg, svgOrigin: `${DIAL.cx} ${DIAL.cy - 2}`, duration: dur, ease });
  }, []);

  // arriving: the camera moves down into the lobby, so the elevator fills the view
  useEffect(() => {
    if (calm()) return;
    let moved = false;
    const stop = () => (moved = true);
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchstart", stop, { once: true, passive: true });
    window.addEventListener("keydown", stop, { once: true });
    const t = window.setTimeout(() => {
      const el = root.current;
      if (!el || moved || window.scrollY > 10) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 64;
      if (window.innerWidth >= 900) window.scrollTo({ top, behavior: "smooth" });
    }, 1100);
    return () => {
      clearTimeout(t);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, []);

  /** Keep the car in sight (phones: the buttons sit below it). */
  const showCar = () => {
    const car = root.current?.querySelector("[data-car]");
    if (!car) return;
    const r = car.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight) car.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
  };

  // arriving in the lobby: the needle swings in from nowhere and settles on L
  useEffect(() => {
    const g = needle.current;
    if (!g) return;
    if (calm()) return point(STOPS[0], 0);
    gsap.set(g, { rotation: 150, svgOrigin: `${DIAL.cx} ${DIAL.cy - 2}` });
    const t = gsap.timeline({ delay: 0.9 });
    t.to(g, { rotation: -40, duration: 0.5, ease: "power2.inOut" })
      .to(g, { rotation: 60, duration: 0.45, ease: "power2.inOut" })
      .to(g, { rotation: STOPS[0], duration: 1.1, ease: "elastic.out(1, 0.45)" });
    return () => {
      t.kill();
    };
  }, [point]);

  /** Floor 04: walk out of the lift into the conversation room. */
  const enterRoom = useCallback(async () => {
    if (insideRef.current) return;
    setInside(true);
    setSay("You step out into the conversation room. A desk, a chair and one blank sheet of paper.");
    await wait(calm() ? 0 : 950);
    roomHeading.current?.focus({ preventScroll: true });
  }, []);
  /** Back into the lift, doors still open on floor 04. */
  const leaveRoom = useCallback(async (focus = true) => {
    if (!insideRef.current) return;
    setInside(false);
    setSay("Back in the lift. The panel is on the right.");
    await wait(calm() ? 0 : 900);
    if (focus) heading.current?.focus({ preventScroll: true });
  }, []);

  /** Ride the elevator to floor `i`. Resolves once the doors are open (and, for 04, once you have walked in). */
  const ride = useCallback(
    async (i: number) => {
      if (busy.current) return;
      busy.current = true;
      const f = FLOORS[i];
      const el = root.current!;
      setPressed(i);
      tick(0.7);
      if (insideRef.current) await leaveRoom(false);
      if (calm()) {
        setOpen(false);
        setFloor(i);
        point(STOPS[i + 1], 0);
        setReadout(`${f.n} · ${f.name.toUpperCase()}`);
        setOpen(true);
        setPhase("open");
        setSay(`Floor ${f.n}, ${f.name}. The doors are open.`);
        busy.current = false;
        setPressed(null);
        if (i === 3) await enterRoom();
        else requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
        return;
      }
      setSay(`Going to floor ${f.n}, ${f.name}.`);
      setPhase("riding");
      showCar();
      delete el.dataset.camera;
      if (open) {
        setOpen(false);
        await wait(820);
        clunk();
      } else await wait(180);
      // the ride: the car shakes, light from floors that should not exist slides past the seam
      el.dataset.riding = "";
      whir(2);
      const flips = window.setInterval(() => {
        setReadout(IMPOSSIBLE[Math.floor(Math.random() * IMPOSSIBLE.length)]);
        point(-80 + Math.random() * 160, 0.18, "power1.inOut");
      }, 150);
      await wait(1700);
      clearInterval(flips);
      delete el.dataset.riding;
      point(STOPS[i + 1], 0.9);
      setReadout(`${f.n} · ${f.name.toUpperCase()}`);
      setFloor(i);
      await wait(350);
      ding();
      el.dataset.camera = "";
      await wait(250);
      setOpen(true);
      setPhase("open");
      setPressed(null);
      setSay(`Floor ${f.n}, ${f.name}. The doors are open.`);
      await wait(900);
      busy.current = false;
      // floor 04 is a room of its own: the view walks out of the lift into it
      if (i === 3) await enterRoom();
      else heading.current?.focus({ preventScroll: true });
    },
    [open, point, enterRoom, leaveRoom],
  );

  // arriving from the Work room's incubator ("Start a conversation"): ride to floor 04 on your own
  const rideRef = useRef(ride);
  useEffect(() => {
    rideRef.current = ride;
  });
  useEffect(() => {
    let go = false;
    try {
      go = sessionStorage.getItem(GOTO_KEY) === "04";
    } catch {}
    if (!go) return;
    let live = true;
    (async () => {
      await wait(calm() ? 300 : 1700);
      if (!live) return;
      // cleared only once the ride really starts (a remount in between must still find it)
      try {
        sessionStorage.removeItem(GOTO_KEY);
      } catch {}
      setInvited(true);
      await rideRef.current(3);
      if (!live) return;
      setSay("Floor 04, the conversation room. Pick up the paper on the desk to contact Arpit.");
      // the room stops being inert on the next render: focus the paper after that
      await wait(60);
      requestAnimationFrame(() => {
        const el = paper.current;
        if (!el) return;
        el.focus({ preventScroll: true });
        // phones: the room sits below the fold, so bring the desk and its paper into view
        const r = el.getBoundingClientRect();
        if (window.innerWidth < 900 || r.top < 80 || r.bottom > window.innerHeight - 20) el.closest("[data-room4]")?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
      });
    })();
    return () => {
      live = false;
    };
  }, []);

  /** From floors 01 to 03: ride down to the conversation room with a subject already on the paper. */
  const startLetter = async (s: string) => {
    setSubject(s);
    await ride(3);
    setSheet(true);
  };

  /** The letter goes into the slot, then out to the visitor's own email app. */
  const send = async (letter: Letter, sheetEl: HTMLElement | null) => {
    const body = `${letter.message}\n\n${letter.name}\n${letter.email}`;
    const href = `mailto:${profile.email}?subject=${encodeURIComponent(letter.subject || `Hello from ${letter.name}`)}&body=${encodeURIComponent(body)}`;
    const el = root.current!;
    if (calm() || !sheetEl) {
      setSheet(false);
      setInside(false);
      window.location.href = href;
      setSent(letter);
      setPhase("sent");
      setReadout("→ YOUR MAIL APP");
      requestAnimationFrame(showCar);
      setSay("Your email app should now open with the letter. It is only sent when you press send there.");
      return;
    }
    busy.current = true;
    setPhase("sending");
    // 1. the paper folds into a letter
    const from = sheetEl.getBoundingClientRect();
    const env = document.createElement("div");
    env.className = styles.envelope;
    env.dataset.envelope = "";
    env.innerHTML = `<svg viewBox="0 0 120 76" aria-hidden="true"><path d="M3 4 L117 3 L116 73 L4 72 Z" /><path d="M3 4 L60 44 L117 3" /><path d="M4 72 L46 34 M116 73 L74 34" /></svg>`;
    document.body.appendChild(env);
    gsap.set(env, { left: from.left + from.width / 2 - 60, top: from.top + from.height / 2 - 38, scale: 2.4, opacity: 0, rotation: -4 });
    sheetEl.dataset.folding = "";
    await wait(520);
    gsap.to(env, { opacity: 1, scale: 1.4, duration: 0.25 });
    setSheet(false);
    // back into the lift with the letter, to the slot in the panel
    if (insideRef.current) {
      setInside(false);
      await wait(950);
    } else await wait(260);
    // 2. it flies to the panel and goes into the slot
    const slot = [...document.querySelectorAll<HTMLElement | SVGElement>("[data-slot]")].map((s) => s.getBoundingClientRect()).find((r) => r.width > 0)!;
    const sx = slot.left + slot.width / 2 - 60;
    const sy = slot.top + slot.height / 2 - 38;
    const k = Math.max(0.2, slot.width / 120);
    await gsap.to(env, { left: sx, top: sy - 40, scale: k, rotation: 0, duration: 0.8, ease: "power2.inOut" });
    tick(1.4);
    await gsap.to(env, { top: sy + 6, clipPath: "inset(0 0 100% 0)", duration: 0.35, ease: "power1.in" });
    env.remove();
    // 3. out to the email app (a mailto: link cannot tell us if it was sent, so we never claim it was)
    window.location.href = href;
    // 4. the elevator takes it: lights, doors, the needle running wild
    el.dataset.lit = "";
    setOpen(false);
    showCar();
    await wait(820);
    clunk();
    el.dataset.riding = "";
    whir(1.8);
    const flips = window.setInterval(() => {
      setReadout(IMPOSSIBLE[Math.floor(Math.random() * IMPOSSIBLE.length)]);
      point(-80 + Math.random() * 160, 0.14, "power1.inOut");
    }, 110);
    await wait(1500);
    clearInterval(flips);
    delete el.dataset.riding;
    point(0, 0.8);
    setReadout("→ YOUR MAIL APP");
    await wait(400);
    ding();
    setSent(letter);
    setPhase("sent");
    setOpen(true);
    setSay("Your email app should now open with the letter. It is only sent when you press send there.");
    await wait(900);
    delete el.dataset.lit;
    heading.current?.focus({ preventScroll: true });
    busy.current = false;
  };

  const f = floor === null ? null : FLOORS[floor];
  const lit = hover ?? pressed;
  const vars = { "--pigment": f?.pigment ?? PIGMENT.sun } as CSSProperties;

  return (
    <div ref={root} className={styles.lobby} data-elevator data-phase={phase} data-open={open || undefined} data-inside={inside || undefined} style={vars}>
      <div className={styles.cam}>
        <div className={styles.stage}>
        {/* ---------- the drawing ---------- */}
        <svg className={`${styles.place} ${styles.art}`} style={place(0, 0, W, H)} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
          <defs>
            <filter id="el-wc" x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="9" result="blot" />
              <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.6 0 0 0 0.56" result="blotA" />
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="3" result="grain" />
              <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.5 0 0 0 0.66" result="grainA" />
              <feComposite in="SourceGraphic" in2="blotA" operator="in" result="w1" />
              <feComposite in="w1" in2="grainA" operator="in" result="w2" />
              <feMorphology in="SourceAlpha" operator="erode" radius="1.6" result="inner" />
              <feComposite in="SourceAlpha" in2="inner" operator="out" result="rimA" />
              <feFlood floodColor="#7a5c42" floodOpacity="0.32" />
              <feComposite in2="rimA" operator="in" result="rim" />
              <feMerge>
                <feMergeNode in="w2" />
                <feMergeNode in="rim" />
              </feMerge>
            </filter>
            <radialGradient id="el-glow">
              <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity="0.9" />
              <stop offset="100%" stopColor={PIGMENT.sun} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* colour, washed in under the graphite, one region at a time */}
          <g className={styles.washes} filter="url(#el-wc)">
            <path d={spill} fill="var(--pigment)" className={styles.wash} data-on={open || undefined} data-wash="spill" />
            <path d={dial.wash} fill={PIGMENT.sun} className={styles.wash} data-on={phase === "riding" || phase === "sending" || lit !== null || undefined} data-wash="dial" />
            <path d={panel.wash} fill={PIGMENT.wood} fillOpacity={0.55} className={styles.wash} data-on={lit !== null || undefined} data-wash="panel" />
            {buttonArt.map((b, i) => (
              <path key={i} d={b.wash} fill={FLOORS[i].pigment} className={styles.wash} data-on={lit === i || floor === i || undefined} data-wash={`button-${i}`} />
            ))}
          </g>
          {SCONCES.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1] - 22} r="70" fill="url(#el-glow)" className={styles.sconce} />
          ))}

          <g className={styles.part} style={{ "--i": 0 } as CSSProperties}>
            <Shades id="el-room" list={room.shade} />
            <path d={room.line} pathLength={1} className={styles.line} />
          </g>
          <g className={styles.part} style={{ "--i": 1 } as CSSProperties}>
            <Shades id="el-fit" list={fittings.shade} />
            <path d={fittings.line} pathLength={1} className={styles.line} />
          </g>
          <g className={styles.part} style={{ "--i": 2 } as CSSProperties}>
            <Shades id="el-frame" list={frame.shade} />
            <path d={frame.line} pathLength={1} className={`${styles.line} ${styles.heavy}`} />
          </g>
          <g className={styles.part} style={{ "--i": 3 } as CSSProperties} data-dial>
            <Shades id="el-dial" list={dial.shade} />
            <path d={dial.line} pathLength={1} className={styles.line} />
            {STOP_LABELS.map((p, i) => (
              <text key={i} x={p[0]} y={p[1]} textAnchor="middle" className={styles.stop} data-on={(i === 0 ? floor === null : floor === i - 1) || undefined}>
                {i === 0 ? "L" : FLOORS[i - 1].n}
              </text>
            ))}
            <g ref={needle} data-needle>
              <path d={`M${DIAL.cx} ${DIAL.cy - 2}L${DIAL.cx} ${DIAL.cy - DIAL.r + 20}`} className={styles.needle} />
              <path d={`M${DIAL.cx - 4} ${DIAL.cy - DIAL.r + 30}L${DIAL.cx} ${DIAL.cy - DIAL.r + 18}L${DIAL.cx + 4} ${DIAL.cy - DIAL.r + 30}`} className={styles.needle} />
            </g>
            <text x={WINDOW.x + WINDOW.w / 2} y={WINDOW.y + 18} textAnchor="middle" className={styles.readout} data-readout>
              {readout}
            </text>
          </g>
          <g className={styles.part} style={{ "--i": 4 } as CSSProperties}>
            <Shades id="el-panel" list={panel.shade} />
            <path d={panel.line} pathLength={1} className={styles.line} />
            {buttonArt.map((b, i) => (
              <g key={i} className={styles.btnArt} data-on={lit === i || undefined} data-down={pressed === i || undefined}>
                <path d={b.line} className={styles.line} pathLength={1} />
                <path d={b.tick} className={styles.line} pathLength={1} />
                <text x={BUTTONS[i][0] - 38} y={BUTTONS[i][1] + 5} textAnchor="end" className={styles.engrave}>
                  {FLOORS[i].n}
                </text>
              </g>
            ))}
            <rect x={SLOT.x} y={SLOT.y} width={SLOT.w} height={SLOT.h} className={styles.slotHit} data-slot />
          </g>
        </svg>

        {/* ---------- inside the car ---------- */}
        <div className={`${styles.place} ${styles.car}`} style={place(OPENING.x, OPENING.y, OPENING.w, OPENING.h)} data-car>
          <svg className={styles.carArt} viewBox={`0 0 ${CAR.w} ${CAR.h}`} aria-hidden="true" focusable="false">
            <path d={carRoom} className={styles.line} pathLength={1} />
            {f && phase !== "sent" && <path key={f.id} d={floorArt[f.id]} className={`${styles.line} ${styles.scene}`} pathLength={1} />}
          </svg>
          <div className={styles.carBody} aria-hidden={!open}>
            {phase === "sent" && sent ? (
              <>
                <p className={styles.floorNo}>delivered to your email app</p>
                <h2 ref={heading} tabIndex={-1} className={styles.floorLine}>
                  Until our paths cross again.
                </h2>
                <p className={styles.small} role="status">
                  Your email app should now be open with your letter to Arpit. It is only sent when you press send there.
                </p>
                <p className={styles.small}>
                  Nothing opened? Write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.
                </p>
                <button type="button" className={styles.cta} onClick={() => (setSent(null), setPhase("open"), setSheet(true))} tabIndex={open ? 0 : -1}>
                  Write another letter
                </button>
              </>
            ) : f ? (
              <>
                <p className={styles.floorNo}>
                  floor {f.n} · {f.name.toLowerCase()}
                </p>
                <h2 ref={heading} tabIndex={-1} className={styles.floorLine}>
                  {f.line}
                </h2>
                {f.items.length > 0 && (
                  <ul className={styles.items}>
                    {f.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                )}
                {f.cta && (
                  <button type="button" className={styles.cta} onClick={() => startLetter(f.subject!)} tabIndex={open ? 0 : -1}>
                    {f.cta} <span aria-hidden="true">→</span>
                  </button>
                )}
                {f.id === "conversations" && (
                  <button type="button" className={styles.cta} onClick={() => enterRoom()} tabIndex={open ? 0 : -1} data-step-in-room>
                    Step into the room <span aria-hidden="true">→</span>
                  </button>
                )}
              </>
            ) : null}
          </div>
        </div>

        {/* ---------- the doors ---------- */}
        <div className={`${styles.place} ${styles.doors}`} style={place(OPENING.x, OPENING.y, OPENING.w, OPENING.h)} aria-hidden="true">
          {doorArt.map((d, i) => (
            <svg key={i} className={`${styles.door} ${i ? styles.doorR : styles.doorL}`} viewBox={`0 0 ${DOOR.w} ${DOOR.h}`} focusable="false">
              <path d={d.wash} fill={PIGMENT.wood} fillOpacity={0.5} filter="url(#el-wc)" className={styles.wash} data-on={phase === "riding" || phase === "sending" || lit !== null || undefined} />
              <Shades id={`el-door-${i}`} list={d.shade} />
              <path d={d.line} className={`${styles.line} ${styles.doorLine}`} pathLength={1} />
            </svg>
          ))}
          <span className={styles.passing} />
        </div>

        {/* ---------- floor 04: the conversation room ---------- */}
        <section className={styles.room4} data-room4 data-in={inside || undefined} aria-label="Floor 04: the conversation room" inert={!inside}>
          <div className={styles.room4Inner}>
            <svg className={styles.room4Art} viewBox={`0 0 ${R4.w} ${R4.h}`} aria-hidden="true" focusable="false">
              <path d={room4.glow} fill={PIGMENT.sun} filter="url(#el-wc)" className={`${styles.wash} ${styles.r4glow}`} data-on={inside || undefined} />
              <Shades id="el-r4" list={room4.shade} />
              <path key={inside ? "in" : "out"} d={room4.line} pathLength={1} className={`${styles.line} ${styles.r4line}`} />
            </svg>
            <button
              ref={paper}
              type="button"
              className={styles.bigPaper}
              style={{ left: `${(R4_PAPER.x / R4.w) * 100}%`, top: `${(R4_PAPER.y / R4.h) * 100}%`, width: `${(R4_PAPER.w / R4.w) * 100}%`, height: `${(R4_PAPER.h / R4.h) * 100}%` }}
              onClick={() => setSheet(true)}
              data-paper
              data-invite={invited || undefined}
            >
              <span className={styles.bigSheet} aria-hidden="true" />
              <span className={styles.bigLabel}>{invited ? "pick up the paper to contact me" : "pick up the paper"}</span>
            </button>
          </div>
          <div className={styles.room4Copy}>
            <p className={styles.floorNo}>floor 04 · conversations</p>
            {invited && (
              <p className={styles.invite} data-invite-note>
                From the workshop? You&apos;re in the right place: pick up the paper to contact me.
              </p>
            )}
            <h2 ref={roomHeading} tabIndex={-1} className={styles.room4Line}>
              No agenda. Just say hello.
            </h2>
            <p className={styles.room4Sub}>
              Pick up the paper on the desk and write whatever you like. It goes to Arpit from your own email app. Or write to{" "}
              <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </p>
          </div>
          <button type="button" className={styles.backLift} onClick={() => leaveRoom()} data-back-lift>
            <span aria-hidden="true">←</span> Back to the lift
          </button>
        </section>
        </div>

        {/* ---------- on the walls ---------- */}
        <p className={`${styles.place} ${styles.message}`} style={place(56, 92, 330, 130)} data-message>
          Some destinations aren&apos;t places. <span>They&apos;re people.</span>
        </p>

        <section className={`${styles.place} ${styles.directory}`} style={place(46, 226, 338, 214)} aria-labelledby="el-dir-title" data-directory>
          <h2 id="el-dir-title" className={styles.dirTitle}>
            Floor directory
          </h2>
          <ol className={styles.dirList}>
            <li data-here={floor === null || undefined}>
              <span className={styles.dirNo}>L</span>
              <span className={styles.dirName}>Lobby</span>
              <span className={styles.dirWhat}>{floor === null ? "you are here" : "where you came in"}</span>
            </li>
            {FLOORS.map((fl, i) => (
              <li key={fl.id} data-here={(floor === i && open) || undefined}>
                <button type="button" className={styles.dirRow} onClick={() => ride(i)}>
                  {/* the spoken name is the visible words, plus where the button takes you */}
                  <span className={styles.dirNo}>{fl.n}</span>
                  <span className={styles.dirName}> {fl.name}</span>
                  <span className={styles.dirWhat}> {DIRECTORY[i]}</span>
                  <span className="sr-only">. Take the lift there.</span>
                </button>
              </li>
            ))}
          </ol>
          <p className={styles.dirHint}>
            <span className={styles.hintWide}>press a floor on the panel by the doors →</span>
            <span className={styles.hintPhone}>or press a floor on the panel under the lift ↑</span>
          </p>
        </section>

        <div className={styles.wallThings}>
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.place} ${styles.notice}`}
            style={place(150, 452, 196, 122)}
            data-social="linkedin"
          >
            <span className={styles.pin} aria-hidden="true" />
            <span className={styles.noticeHead}>Notice</span>
            <span className={styles.noticeBody}>For professional enquiries, Arpit can also be found on LinkedIn.</span>
            <span className={styles.dest}>
              linkedin.com/in/arpit-jindal-dev <span aria-hidden="true">↗</span>
            </span>
          </a>

          <div className={`${styles.place} ${styles.plate}`} style={place(966, 92, 196, 76)} data-social="email">
            <a href={`mailto:${profile.email}`} className={styles.plateLink}>
              <span className={styles.plateName}>A. Jindal</span>
              <span className={styles.plateMail}>{profile.email}</span>
            </a>
            <CopyEmail />
          </div>

          <a href={profile.resume} download="Arpit-Jindal-Resume.pdf" className={`${styles.place} ${styles.cert}`} style={place(1000, 198, 150, 190)} data-social="resume">
            <span className={styles.certHead}>Certificate of inspection</span>
            <span className={styles.certBody}>Arpit Jindal. Inspected, tested, in working order.</span>
            <span className={styles.dest}>
              the résumé, as a PDF <span aria-hidden="true">↓</span>
            </span>
          </a>

          <a
            href={profile.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.place} ${styles.engraved}`}
            style={place(PANEL.x + 14, PANEL.y + 12, PANEL.w - 28, 30)}
            data-social="github"
            aria-label="GitHub: github.com/Arpit-Jindal-01 (opens in a new tab)"
          >
            <span className={styles.tip}>
              github.com/Arpit-Jindal-01 <span aria-hidden="true">↗</span>
            </span>
            <span className={styles.ghMobile} aria-hidden="true">
              <span className={styles.ghMark}>&lt;/&gt;</span> github.com/Arpit-Jindal-01 ↗
            </span>
          </a>
        </div>

        {/* ---------- the control panel ---------- */}
        <div className={styles.panel} role="group" aria-label="Elevator control panel: choose a floor">
          {FLOORS.map((fl, i) => (
            <button
              key={fl.id}
              type="button"
              className={`${styles.place} ${styles.btn}`}
              style={place(BUTTONS[i][0] - 20, BUTTONS[i][1] - 20, 40, 40)}
              aria-label={`Floor ${fl.n}: ${fl.name}`}
              aria-describedby={`el-desc-${i}`}
              aria-current={floor === i && open ? "true" : undefined}
              data-floor={fl.id}
              data-down={pressed === i || undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && (setHover(i), tick(1.6 + i * 0.1))}
              onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => ride(i)}
            >
              <span className={styles.btnFace} aria-hidden="true" />
              <span className={styles.btnLabel}>
                <span className={styles.btnNo}>{fl.n}</span> {fl.name}
              </span>
              <span id={`el-desc-${i}`} className="sr-only">
                {fl.desc}
              </span>
            </button>
          ))}
          <span className={styles.mobileSlot} data-slot aria-hidden="true" />
        </div>
        <p className={`${styles.place} ${styles.desc}`} style={place(820, 224, 172, 60)} aria-hidden="true" data-desc>
          {lit !== null ? FLOORS[lit].desc : phase === "lobby" ? "choose a floor" : ""}
        </p>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {say}
      </p>

      {sheet && (
        <Sheet
          subject={subject}
          onClose={() => {
            setSheet(false);
            requestAnimationFrame(() => {
        const el = paper.current;
        if (!el) return;
        el.focus({ preventScroll: true });
        // phones: the room sits below the fold, so bring the desk and its paper into view
        const r = el.getBoundingClientRect();
        if (window.innerWidth < 900 || r.top < 80 || r.bottom > window.innerHeight - 20) el.closest("[data-room4]")?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
      });
          }}
          onSend={send}
        />
      )}
    </div>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={styles.copy}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(profile.email);
          setCopied(true);
          tick(1.3);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? "copied" : "copy"}
      <span className="sr-only" aria-live="polite">
        {copied ? "Email address copied" : ""}
      </span>
    </button>
  );
}
