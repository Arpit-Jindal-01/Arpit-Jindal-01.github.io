"use client";

import Link from "next/link";

/** Matches DRAWER_KEY in studio/Studio.tsx: the workshop puts this project back on the bench. */
const DRAWER_KEY = "c2-work-drawer";

/** From a project's notebook, back to the Work room (with that project on the bench), not the corridor. */
export function BackToWorkshop({ slug, className, label, children }: { slug: string; className?: string; label?: string; children: React.ReactNode }) {
  return (
    <Link
      href="/work"
      className={className}
      aria-label={label}
      data-back-workshop
      onClick={() => {
        try {
          sessionStorage.setItem(DRAWER_KEY, slug);
        } catch {}
      }}
    >
      {children}
    </Link>
  );
}
