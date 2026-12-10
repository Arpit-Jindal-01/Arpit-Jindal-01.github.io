import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Not found — Arpit Jindal",
};

/**
 * Shown for any URL that isn't a room or a project. Its styles live in globals.css
 * (".nf-*"): the root not-found is bundled with every route, so a CSS module here
 * would be preloaded, unused, on every page.
 */
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="nf-room">
      <p className="nf-kicker">404 · no door here</p>
      <h1 className="nf-title">Wrong turn</h1>
      <p className="nf-note">this corridor doesn&apos;t have that room</p>
      <p className="nf-lede">The page you were looking for isn&apos;t here. Try the corridor, or go straight to the work.</p>
      <p className="nf-lede">
        <Link href="/">Back to the corridor →</Link>
        <br />
        <Link href="/work">See the work →</Link>
      </p>
    </main>
  );
}
