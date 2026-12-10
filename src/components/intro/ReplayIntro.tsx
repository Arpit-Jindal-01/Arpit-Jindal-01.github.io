"use client";

import { INTRO_KEY } from "./intro-state";
import styles from "./intro.module.css";

export function ReplayIntro() {
  return (
    <button
      type="button"
      className={styles.replay}
      data-chrome
      onClick={() => {
        try {
          sessionStorage.removeItem(INTRO_KEY);
        } catch {}
        window.location.reload();
      }}
    >
      replay intro ↺
    </button>
  );
}
