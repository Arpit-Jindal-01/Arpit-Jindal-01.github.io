"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { turnOver } from "@/components/transitions/page-turn";
import { SoundToggle } from "@/components/sound/SoundToggle";
import { useEffect, useRef, useState } from "react";
import { rooms } from "@/data/rooms";
import { BackToWorkshop } from "@/components/work/BackToWorkshop";
import styles from "./site-header.module.css";

const ORDER = ["work", "journey", "about", "toolbox", "achievements", "contact"] as const;
export const RESUME_HREF = "/Arpit-Jindal-Resume.pdf";

/** Logo, back-to-corridor, résumé and the menu: on every page. */
export function SiteHeader() {
  const path = usePathname();
  const inRoom = path !== "/";
  /** On /work/<slug>: that project. */
  const project = /^\/work\/([^/]+)\/?$/.exec(path)?.[1] ?? null;
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  // From a room, "Back to corridor" (and the logo) turn a sketchbook page back over the room first.
  const back = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!inRoom || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    router.prefetch("/");
    turnOver().then(() => router.push("/"));
  };
  const firstLink = useRef<HTMLAnchorElement>(null);

  // Close on navigation.
  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    const main = document.querySelector("main");
    if (main) main.inert = open;
    if (!open) return;
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (main) main.inert = false;
    };
  }, [open]);

  return (
    <>
      <header className={styles.bar} data-chrome data-room={inRoom ? "" : undefined}>
        <a href="#main" className={styles.skipLink}>
          Skip to content
        </a>
        <div className={styles.left}>
          <Link href="/" className={styles.logo} aria-label="APJ: back to the corridor" onClick={back}>
            APJ
          </Link>
          {inRoom && project ? (
            // in a project's notebook the way back is to the workshop, not the corridor
            <BackToWorkshop slug={project} className={styles.back} label="Back to the workshop">
              <span aria-hidden="true">←</span> <span className={styles.backLong}>Back to </span>workshop
            </BackToWorkshop>
          ) : (
            inRoom && (
              <Link href="/" className={styles.back} onClick={back}>
                <span aria-hidden="true">←</span> <span className={styles.backLong}>Back to </span>corridor
              </Link>
            )
          )}
        </div>
        <div className={styles.right}>
          <SoundToggle />
          <Link href="/quick" className={styles.quick} data-in-room={inRoom || undefined} aria-current={path === "/quick" ? "page" : undefined}>
            Quick view
          </Link>
          <a href={RESUME_HREF} className={styles.pill} target="_blank" rel="noopener">
            Résumé
          </a>
          <button
            ref={menuBtn}
            type="button"
            className={styles.menuBtn}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <nav id="site-menu" className={styles.menu} data-open={open || undefined} aria-label="Main" hidden={!open}>
        <ul className={styles.list}>
          <li>
            <Link ref={firstLink} href="/" className={styles.item} aria-current={path === "/" ? "page" : undefined}>
              <span className={styles.itemLabel}>Corridor</span>
              <span className={styles.itemNote}>home</span>
            </Link>
          </li>
          {ORDER.map((slug) => {
            const r = rooms.find((x) => x.slug === slug)!;
            const href = `/${slug}`;
            return (
              <li key={slug}>
                <Link href={href} className={styles.item} aria-current={path.startsWith(href) ? "page" : undefined}>
                  <span className={styles.itemLabel}>{r.label[0] + r.label.slice(1).toLowerCase()}</span>
                  <span className={styles.itemNote}>{r.note}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link href="/quick" className={styles.item} aria-current={path === "/quick" ? "page" : undefined}>
              <span className={styles.itemLabel}>Quick view</span>
              <span className={styles.itemNote}>everything on one page</span>
            </Link>
          </li>
          <li>
            <a href={RESUME_HREF} className={styles.item} target="_blank" rel="noopener">
              <span className={styles.itemLabel}>Résumé</span>
              <span className={styles.itemNote}>PDF, opens in a new tab</span>
            </a>
          </li>
        </ul>
      </nav>
    </>
  );
}
