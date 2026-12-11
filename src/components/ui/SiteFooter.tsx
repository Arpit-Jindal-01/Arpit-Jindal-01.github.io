"use client";

import { usePathname } from "next/navigation";
import { profile } from "@/data/personal";
import styles from "./site-footer.module.css";

/**
 * Email, LinkedIn and GitHub on every page. In the rooms it is an ordinary footer under the page;
 * in the corridor it is a small line pinned to the bottom edge, below the doors and clear of the
 * "pick a door" hint and "replay intro".
 */
export function SiteFooter() {
  const path = usePathname();
  const home = path === "/";
  return (
    <footer className={styles.footer} data-home={home || undefined} data-chrome={home || undefined}>
      <ul className={styles.list} aria-label="Contact">
        <li>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </li>
        <li>
          <a href={profile.links.linkedin} target="_blank" rel="noopener">
            LinkedIn
          </a>
        </li>
        <li>
          <a href={profile.links.github} target="_blank" rel="noopener">
            GitHub
          </a>
        </li>
      </ul>
    </footer>
  );
}
