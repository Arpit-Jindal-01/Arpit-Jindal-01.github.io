"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { rooms } from "@/data/rooms";
import { step } from "@/components/sound/sound";
import { RETURN_KEY } from "./CorridorDoors";
import styles from "./corridor.module.css";

type Face = "left" | "right";
const FACE_KEY = "c2-face";
const PORTRAIT = "(max-aspect-ratio: 1/1)";
const names = (side: Face) =>
  rooms
    .filter((r) => r.side === side)
    .sort((a, b) => a.depth - b.depth)
    .map((r) => r.label[0] + r.label.slice(1).toLowerCase());

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Phones see the corridor one wall at a time (three big doors each). This turns
 * you round to face the other wall: a tap on the pencilled "turn around", or a
 * sideways swipe across the corridor. Which wall you faced is kept for the visit,
 * and coming back out of a room you face that room's wall.
 */
export function CorridorTurn() {
  const [face, setFace] = useState<Face>("left");
  const busy = useRef(false);

  // before the first paint: face the wall of the room you are walking out of, else the last wall you faced
  useLayoutEffect(() => {
    let f: Face = "left";
    try {
      const back = sessionStorage.getItem(RETURN_KEY);
      const room = rooms.find((r) => r.slug === back);
      f = room
        ? (room.side as Face)
        : sessionStorage.getItem(FACE_KEY) === "right"
          ? "right"
          : "left";
    } catch {}
    const stage = document.getElementById("corridor-stage");
    if (stage) stage.dataset.face = f;
    setFace(f);
  }, []);

  const turn = useCallback((to?: Face) => {
    const stage = document.getElementById("corridor-stage");
    if (!stage || busy.current || stage.style.transform) return; // not while a door is opening
    const from = (stage.dataset.face as Face) ?? "left";
    const next: Face = to ?? (from === "left" ? "right" : "left");
    if (next === from) return;
    try {
      sessionStorage.setItem(FACE_KEY, next);
    } catch {}
    setFace(next);
    const out = stage.querySelector<SVGSVGElement>(`svg[data-face="${from}"]`);
    const inn = stage.querySelector<SVGSVGElement>(`svg[data-face="${next}"]`);
    if (!out || !inn || reduced()) {
      stage.dataset.face = next;
      return;
    }
    busy.current = true;
    step(next === "right" ? 1 : 0, 0.35);
    stage.dataset.turning = "";
    // turning to the right wall pans the view left (and back again)
    const dx = next === "right" ? -1 : 1;
    const opts = {
      duration: 520,
      easing: "cubic-bezier(.45,0,.2,1)",
      fill: "both" as const,
    };
    const a = out.animate(
      [
        { transform: "translateX(0) scale(1)", opacity: 1 },
        { transform: `translateX(${dx * 22}%) scale(1.04)`, opacity: 0 },
      ],
      opts,
    );
    const b = inn.animate(
      [
        { transform: `translateX(${-dx * 22}%) scale(1.04)`, opacity: 0 },
        { transform: "translateX(0) scale(1)", opacity: 1 },
      ],
      opts,
    );
    b.onfinish = () => {
      stage.dataset.face = next;
      delete stage.dataset.turning;
      a.cancel();
      b.cancel();
      busy.current = false;
    };
  }, []);

  // a sideways swipe across the corridor turns you too (taps on doors still open them)
  useEffect(() => {
    const stage = document.getElementById("corridor-stage");
    if (!stage) return;
    let start: { x: number; y: number; t: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !window.matchMedia(PORTRAIT).matches)
        return;
      start = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    };
    const up = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const quick = e.timeStamp - start.t < 700;
      start = null;
      if (quick && Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6)
        turn(dx < 0 ? "right" : "left");
    };
    const cancel = () => (start = null);
    stage.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      stage.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, [turn]);

  const other: Face = face === "left" ? "right" : "left";
  return (
    <button
      type="button"
      className={styles.turn}
      data-chrome
      data-to={other}
      onClick={() => turn()}
      aria-label={`Turn around to the ${other} wall: ${names(other).join(", ")}`}
    >
      {other === "left" && (
        <span aria-hidden="true" className={styles.turnArrow}>
          ←
        </span>
      )}
      <span className={styles.turnText}>
        <span className={styles.turnLead}>turn around</span>
        <span className={styles.turnRooms}>{names(other).join(" · ")}</span>
      </span>
      {other === "right" && (
        <span aria-hidden="true" className={styles.turnArrow}>
          →
        </span>
      )}
    </button>
  );
}
