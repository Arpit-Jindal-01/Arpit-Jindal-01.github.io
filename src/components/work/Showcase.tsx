"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Shot } from "@/data/projects";
import { Device } from "./Device";
import { isPhone, type DeviceKind } from "./devices";
import styles from "./showcase.module.css";

type Look = { kind: DeviceKind; url?: string; title?: string };

/**
 * A project's screens inside the device they run on. Pick a screen from the
 * list (or use ← →) the way you'd step through the app; long pages scroll
 * inside the device; any screen can be opened full size.
 */
export function Showcase({ slug, shots, look }: { slug: string; shots: Shot[]; look: Look }) {
  const web = shots.filter((s) => !isPhone(s));
  const phone = shots.filter(isPhone);
  const dlg = useRef<HTMLDialogElement>(null);
  const [big, setBig] = useState<Shot | null>(null);
  const zoom = (s: Shot) => {
    setBig(s);
    dlg.current?.showModal();
  };

  return (
    <div className={styles.showcase} data-both={web.length && phone.length ? "" : undefined}>
      {web.length > 0 && <Stage id={`${slug}-web`} shots={web} look={look} onZoom={zoom} />}
      {phone.length > 0 && <Stage id={`${slug}-phone`} shots={phone} look={{ kind: "phone" }} onZoom={zoom} />}
      <dialog
        ref={dlg}
        className={styles.viewer}
        aria-label={big?.caption ?? "Screenshot"}
        onClose={() => setBig(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dlg.current?.close();
        }}
      >
        {big && (
          <figure className={styles.viewerFig}>
            <div className={styles.viewerScroll}>
              <Image src={big.src} alt={big.alt} width={big.w} height={big.h} sizes="94vw" className={styles.viewerImg} />
            </div>
            {big.caption && <figcaption className={styles.viewerCaption}>{big.caption}</figcaption>}
          </figure>
        )}
        <form method="dialog">
          <button className={styles.viewerClose} autoFocus>
            Close <span aria-hidden="true">×</span>
          </button>
        </form>
      </dialog>
    </div>
  );
}

function Stage({ id, shots, look, onZoom }: { id: string; shots: Shot[]; look: Look; onZoom: (s: Shot) => void }) {
  const [i, setI] = useState(0);
  const [tall, setTall] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const s = shots[i];
  const isPhoneStage = look.kind === "phone";
  const ratios = shots.map((x) => x.w / x.h).sort((a, b) => a - b);
  const ratio = Math.min(2.4, Math.max(1.3, ratios[Math.floor(ratios.length / 2)]));

  // only when the visitor changes screens: on first render this would drag the page down to the device
  const shownI = useRef(i);
  useEffect(() => {
    if (shownI.current === i) return;
    shownI.current = i;
    screen.current?.scrollTo({ top: 0 });
    tabs.current[i]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [i]);

  const go = (n: number, focus = false) => {
    const k = (n + shots.length) % shots.length;
    setI(k);
    if (focus) tabs.current[k]?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (k) {
      e.preventDefault();
      go(i + k, true);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      go(e.key === "Home" ? 0 : shots.length - 1, true);
    }
  };
  const measure = () => {
    const el = screen.current;
    setTall(!!el && el.scrollHeight > el.clientHeight + 6);
  };

  const zoomBtn = (
    <button type="button" className={styles.zoom} onClick={() => onZoom(s)} aria-label={`Open full size: ${s.caption ?? s.alt}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </button>
  );

  return (
    <div className={styles.stage} data-phone={isPhoneStage ? "" : undefined} data-single={shots.length === 1 ? "" : undefined}>
      <div className={styles.device}>
        <Device
          kind={look.kind === "picture" ? "browser" : look.kind}
          title={look.title}
          url={look.url}
          ratio={isPhoneStage ? undefined : ratio}
          tools={zoomBtn}
          screenRef={screen}
          screenProps={{
            id: `${id}-panel`,
            role: shots.length > 1 ? "tabpanel" : undefined,
            "aria-labelledby": shots.length > 1 ? `${id}-tab-${i}` : undefined,
            tabIndex: 0,
            onScroll: () => tall && screen.current && screen.current.scrollTop > 20 && setTall(false),
          }}
        >
          <Image
            key={s.src}
            src={s.src}
            alt={s.alt}
            width={s.w}
            height={s.h}
            sizes={isPhoneStage ? "320px" : "(max-width: 900px) 94vw, 1100px"}
            className={styles.shot}
            loading="eager"
            onLoad={measure}
          />
          {tall && (
            <span className={styles.scrollHint} aria-hidden="true">
              scroll ↓
            </span>
          )}
        </Device>
        {shots.length === 1 && s.caption && <p className={styles.caption}>{s.caption}</p>}
      </div>

      {shots.length > 1 && (
        <div className={styles.nav}>
          <div className={styles.list} role="tablist" aria-label="Screens" aria-orientation={isPhoneStage ? "vertical" : "horizontal"} onKeyDown={onKey}>
            {shots.map((x, k) => (
              <button
                key={x.src}
                ref={(el) => {
                  tabs.current[k] = el;
                }}
                id={`${id}-tab-${k}`}
                type="button"
                role="tab"
                aria-selected={k === i}
                aria-controls={`${id}-panel`}
                tabIndex={k === i ? 0 : -1}
                className={styles.tab}
                onClick={() => go(k)}
              >
                <span className={styles.tabNo}>{String(k + 1).padStart(2, "0")}</span>
                <span className={styles.tabText}>{x.caption ?? x.alt}</span>
              </button>
            ))}
          </div>
          <div className={styles.step}>
            <button type="button" className={styles.stepBtn} onClick={() => go(i - 1)} aria-label="Previous screen">
              ←
            </button>
            <span className={styles.count} aria-live="polite">
              {i + 1} / {shots.length}
            </span>
            <button type="button" className={styles.stepBtn} onClick={() => go(i + 1)} aria-label="Next screen">
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
