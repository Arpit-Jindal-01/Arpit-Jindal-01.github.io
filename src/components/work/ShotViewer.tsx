"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Shot } from "@/data/projects";
import { Frame } from "./Frame";
import styles from "./case.module.css";

/** Screens of a project as framed pictures; each one opens larger in a dialog. */
export function ShotViewer({ slug, shots }: { slug: string; shots: Shot[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Shot | null>(null);

  const show = (s: Shot) => {
    setOpen(s);
    dlg.current?.showModal();
  };

  return (
    <>
      <ul className={styles.shots} data-count={shots.length} data-phones={shots.every((s) => s.h > s.w) ? "" : undefined}>
        {shots.map((s, i) => (
          <li key={s.src} className={styles.shot} data-narrow={s.h > s.w ? "" : undefined}>
            <button type="button" className={styles.shotBtn} onClick={() => show(s)} aria-label={`View larger: ${s.caption ?? s.alt}`}>
              <Frame seed={`${slug}-shot-${i}`} shot={s} ratio={`${s.w} / ${s.h}`} sizes={shots.every((s) => s.h > s.w) ? "(max-width: 600px) 46vw, 220px" : "(max-width: 760px) 92vw, 45vw"} />
            </button>
            {s.caption && <p className={styles.caption}>{s.caption}</p>}
          </li>
        ))}
      </ul>
      <dialog
        ref={dlg}
        className={styles.viewer}
        aria-label={open?.caption ?? "Screenshot"}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dlg.current?.close(); // click on the backdrop
        }}
      >
        {open && (
          <figure className={styles.viewerFig}>
            <Image
              src={open.src}
              alt={open.alt}
              width={open.w}
              height={open.h}
              sizes="92vw"
              className={styles.viewerImg}
              style={{ background: open.bg }}
            />
            {open.caption && <figcaption className={styles.caption}>{open.caption}</figcaption>}
          </figure>
        )}
        <form method="dialog">
          <button className={styles.viewerClose} autoFocus>
            Close <span aria-hidden="true">×</span>
          </button>
        </form>
      </dialog>
    </>
  );
}
