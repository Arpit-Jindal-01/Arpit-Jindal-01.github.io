"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  loadSteps,
  music,
  prefetchMusic,
  prefetchSteps,
  roomFor,
  setRoom,
  setSound,
  setVolume,
  soundOn,
  startAmbience,
  SOUND_EVENT,
  VOLUME_EVENT,
  volumes,
} from "./sound";
import styles from "./sound.module.css";

/**
 * "sound" on the header: music, effects and the room's ambience, off until asked for, remembered
 * after. Beside it, a small "volume" control opens the music and effects levels.
 */
export function SoundToggle() {
  const [on, setOn] = useState(false);
  const [open, setOpen] = useState(false);
  const [vol, setVol] = useState({ music: 0.8, fx: 0.7 });
  const path = usePathname();
  const panelId = useId();
  const wrap = useRef<HTMLSpanElement>(null);
  const levelsBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOn(soundOn());
    setVol(volumes());
    const sync = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    const syncVol = () => setVol(volumes());
    document.addEventListener(SOUND_EVENT, sync);
    document.addEventListener(VOLUME_EVENT, syncVol);
    // remembered "on": browsers only allow sound after a gesture, so it starts with the first one
    if (soundOn()) {
      prefetchSteps();
      if (volumes().music > 0) prefetchMusic();
    }
    const first = () => {
      if (!soundOn()) return;
      loadSteps();
      music();
      startAmbience();
    };
    window.addEventListener("pointerdown", first, { once: true });
    window.addEventListener("keydown", first, { once: true });
    return () => {
      document.removeEventListener(SOUND_EVENT, sync);
      document.removeEventListener(VOLUME_EVENT, syncVol);
      window.removeEventListener("pointerdown", first);
      window.removeEventListener("keydown", first);
    };
  }, []);

  // each room has its own ambience: tell the sound where we are
  useEffect(() => setRoom(roomFor(path)), [path]);

  // the levels panel closes on Escape, on a click elsewhere, and on navigation
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      levelsBtn.current?.focus();
    };
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key, true);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("pointerdown", away);
    };
  }, [open]);

  const slider = (kind: "music" | "fx", label: string) => (
    <label className={styles.level}>
      <span className={styles.levelName}>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(vol[kind] * 100)}
        onChange={(e) => {
          const v = Number(e.currentTarget.value) / 100;
          setVol((x) => ({ ...x, [kind]: v }));
          setVolume(kind, v);
        }}
        aria-valuetext={`${Math.round(vol[kind] * 100)}%`}
        data-volume={kind}
      />
    </label>
  );

  return (
    <span className={styles.wrap} ref={wrap}>
      <button
        type="button"
        className={styles.toggle}
        aria-pressed={on}
        onClick={() => setSound(!on)}
        data-sound-toggle
        title={on ? "Turn music and sounds off" : "Turn music and sounds on"}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={styles.icon}>
          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
          {on ? (
            <g className={styles.waves}>
              <path d="M15 9.2c1.2 1.4 1.2 4.2 0 5.6" />
              <path d="M17.6 7c2.3 2.7 2.3 7.3 0 10" />
            </g>
          ) : (
            <path d="M16 9.5l5 5M21 9.5l-5 5" />
          )}
        </svg>
        <span className={styles.label}>sound</span>
        <span className="sr-only">{on ? ": on" : ": off"}</span>
      </button>
      <button
        ref={levelsBtn}
        type="button"
        className={styles.levelsBtn}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Volume"
        title="Music and effects volume"
        onClick={() => setOpen((o) => !o)}
        data-sound-levels
      >
        <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>
      <div id={panelId} className={styles.panel} role="group" aria-label="Volume" hidden={!open}>
        {slider("music", "Music")}
        {slider("fx", "Effects")}
        {!on && <p className={styles.hint}>Sound is off: turn it on to hear it.</p>}
      </div>
    </span>
  );
}
