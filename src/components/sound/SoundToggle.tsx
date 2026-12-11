"use client";

import { useEffect, useState } from "react";
import { loadSteps, music, prefetchMusic, prefetchSteps, setSound, soundOn, SOUND_EVENT } from "./sound";
import styles from "./sound.module.css";

/** "sound" on the header: music and footsteps, off until asked for, remembered after. */
export function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(soundOn());
    const sync = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    document.addEventListener(SOUND_EVENT, sync);
    // remembered "on": browsers only allow sound after a gesture, so the music starts with the first one
    if (soundOn()) {
      prefetchSteps();
      prefetchMusic();
    }
    const first = () => {
      if (!soundOn()) return;
      loadSteps();
      music();
    };
    window.addEventListener("pointerdown", first, { once: true });
    window.addEventListener("keydown", first, { once: true });
    return () => {
      document.removeEventListener(SOUND_EVENT, sync);
      window.removeEventListener("pointerdown", first);
      window.removeEventListener("keydown", first);
    };
  }, []);

  return (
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
  );
}
