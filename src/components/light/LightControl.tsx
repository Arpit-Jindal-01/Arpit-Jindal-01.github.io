"use client";

import { useEffect, useRef, useState } from "react";
import { CHOICES, DEFAULT, LIGHT_KEY, timeFor, type Choice } from "./light-state";
import styles from "./light.module.css";

const LABEL: Record<Choice, string> = { auto: "auto", afternoon: "afternoon", sunset: "sunset", evening: "evening", night: "night" };
const ICON: Record<string, string> = { afternoon: "☼", sunset: "◒", evening: "◐", night: "☾" };

/** A small "light" control under the logo: auto (the visitor's clock), afternoon, sunset, evening, night. */
export function LightControl() {
  // null until read from the page (what the boot script applied), so nothing is overwritten first
  const [picked, setChoice] = useState<Choice | null>(null);
  const choice = picked ?? DEFAULT;
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  // pick up what the boot script applied, then allow transitions from here on
  useEffect(() => {
    const c = document.documentElement.dataset.light as Choice | undefined;
    setChoice(c && (CHOICES as readonly string[]).includes(c) ? c : DEFAULT);
    const id = requestAnimationFrame(() => document.documentElement.setAttribute("data-time-ready", ""));
    return () => {
      cancelAnimationFrame(id);
      document.documentElement.removeAttribute("data-time-ready");
    };
  }, []);

  // apply the choice; "auto" re-checks the clock every few minutes (a real change, not a loop)
  useEffect(() => {
    if (!picked) return;
    const root = document.documentElement;
    const apply = () => (root.dataset.time = timeFor(choice));
    root.dataset.light = choice;
    apply();
    try {
      localStorage.setItem(LIGHT_KEY, choice);
    } catch {}
    if (choice !== "auto") return;
    const t = window.setInterval(apply, 5 * 60 * 1000);
    return () => clearInterval(t);
  }, [picked, choice]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const shown = timeFor(choice);
  return (
    <div ref={box} className={styles.light} data-chrome data-light-control>
      <button ref={btn} type="button" className={styles.toggle} aria-expanded={open} aria-controls="light-choices" onClick={() => setOpen((o) => !o)}>
        <span aria-hidden="true" className={styles.icon}>
          {ICON[shown]}
        </span>
        <span className={styles.label}>light: {choice === "auto" ? `auto (${shown})` : LABEL[choice]}</span>
      </button>
      <fieldset id="light-choices" className={styles.choices} hidden={!open}>
        <legend className={styles.legend}>Corridor light</legend>
        {CHOICES.map((c) => (
          <label key={c} className={styles.choice}>
            <input
              type="radio"
              name="light"
              value={c}
              checked={choice === c}
              onChange={() => setChoice(c)}
              onKeyDown={(e) => e.key === "Enter" && setOpen(false)}
            />
            <span>{LABEL[c]}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
