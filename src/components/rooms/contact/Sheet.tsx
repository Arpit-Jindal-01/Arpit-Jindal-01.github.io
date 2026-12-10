"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { profile } from "@/data/personal";
import styles from "./elevator.module.css";

export type Letter = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Letter, string>>;

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

function check(l: Letter): Errors {
  const e: Errors = {};
  if (!l.name.trim()) e.name = "Add your name, so Arpit knows who is writing.";
  if (!l.email.trim()) e.email = "Add your email address, so Arpit can write back.";
  else if (!EMAIL.test(l.email.trim())) e.email = "That email address doesn't look complete. Check the @ and the part after it.";
  if (!l.message.trim()) e.message = "Write a line or two. Even just hello.";
  else if (l.message.trim().length < 2) e.message = "A little more than that, please.";
  return e;
}

/**
 * The blank sheet from the conversation desk, unfolded into a letter. There is
 * no server behind it: a valid letter is handed to the visitor's own email app.
 */
export function Sheet({ subject, onClose, onSend }: { subject: string; onClose: () => void; onSend: (l: Letter, sheet: HTMLElement | null) => void }) {
  const id = useId();
  const sheet = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);

  useEffect(() => {
    first.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !sheet.current) return;
      // keep the keyboard on the paper while it is open
      const f = [...sheet.current.querySelectorAll<HTMLElement>("input,textarea,button,a[href]")].filter((x) => !x.hasAttribute("disabled"));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    };
    document.addEventListener("keydown", key);
    // the page behind the paper holds still
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      html.style.overflow = was;
    };
  }, [onClose]);

  const read = (form: HTMLFormElement): Letter => {
    const d = new FormData(form);
    return {
      name: String(d.get("name") ?? "").trim(),
      email: String(d.get("email") ?? "").trim(),
      subject: String(d.get("subject") ?? "").trim(),
      message: String(d.get("message") ?? "").trim(),
    };
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const l = read(e.currentTarget);
    const errs = check(l);
    setErrors(errs);
    setTried(true);
    const bad = (Object.keys(errs) as (keyof Letter)[])[0];
    if (bad) {
      e.currentTarget.querySelector<HTMLElement>(`[name=${bad}]`)?.focus();
      return;
    }
    onSend(l, sheet.current);
  };

  const field = (name: keyof Letter, label: string, opts: { type?: string; auto?: string; optional?: boolean; area?: boolean; value?: string } = {}) => {
    const err = errors[name];
    const props = {
      id: `${id}-${name}`,
      name,
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? `${id}-${name}-err` : undefined,
      defaultValue: opts.value,
      onInput: tried ? (ev: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => setErrors(check(read(ev.currentTarget.form!))) : undefined,
    };
    return (
      <div className={styles.field} data-bad={err ? "" : undefined}>
        <label htmlFor={`${id}-${name}`}>
          {label} {opts.optional && <span className={styles.opt}>(optional)</span>}
        </label>
        {opts.area ? (
          <textarea {...props} rows={5} />
        ) : (
          <input {...props} ref={name === "name" ? first : undefined} type={opts.type ?? "text"} autoComplete={opts.auto} />
        )}
        {err && (
          <p id={`${id}-${name}-err`} className={styles.err}>
            {err}
          </p>
        )}
      </div>
    );
  };

  return createPortal(
    <div className={styles.sheetLayer} data-sheet-layer>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <div ref={sheet} className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} aria-describedby={`${id}-how`} data-sheet>
        <span className={styles.crease} aria-hidden="true" />
        <button type="button" className={styles.close} onClick={onClose} aria-label="Put the paper down">
          ×
        </button>
        <h2 id={`${id}-title`} className={styles.sheetTitle}>
          Dear Arpit,
        </h2>
        <p id={`${id}-how`} className={styles.how}>
          There is no server behind this paper. Sending it hands the letter to your own email app, addressed to {profile.email}, and nothing leaves until you press send there.
        </p>
        <form noValidate onSubmit={submit} className={styles.form}>
          <div className={styles.row}>
            {field("name", "Your name", { auto: "name" })}
            {field("email", "Your email", { type: "email", auto: "email" })}
          </div>
          {field("subject", "Subject", { optional: true, value: subject })}
          {field("message", "Your message", { area: true })}
          {tried && Object.keys(errors).length > 0 && (
            <p className={styles.errSum} role="alert">
              {Object.keys(errors).length === 1 ? "One thing to fix before it can go." : `${Object.keys(errors).length} things to fix before it can go.`}
            </p>
          )}
          <button type="submit" className={styles.stamp} data-stamp>
            <span>Send message</span>
            <small>via your email app</small>
          </button>
        </form>
      </div>
    </div>,
    document.body,
  );
}
