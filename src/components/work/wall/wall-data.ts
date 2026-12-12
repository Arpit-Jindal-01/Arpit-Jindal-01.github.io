import { projects, type Project, type Shot } from "@/data/projects";
import { deviceFor, isPhone } from "../devices";

/**
 * THE PROJECT WALL's catalogue, derived from `data/projects.ts` (the single source of truth).
 * Adding a project there hangs a new frame on the wall: the wall grows by rows, the frames
 * never shrink. Nothing here is invented: every field comes from the project's own data, and
 * fields a project does not have are left out.
 */

/** The pencil symbol drawn in a frame. A project without one gets the generic sheet. */
export type Symbol = "trackza" | "sangam" | "rms" | "wordoo" | "prithvinet" | "auction" | "timelock" | "terminal" | "sheet";

/** How the monitor shows a project. */
export type Preview =
  | { kind: "browser" | "window"; shot: Shot; url?: string; title?: string }
  | { kind: "phones"; shots: Shot[] }
  | { kind: "terminal"; shots: Shot[]; title: string }
  | { kind: "placeholder" };

export type WallItem = {
  id: string;
  number: string;
  /** Short title for the frame label. */
  title: string;
  /** The project's full name. */
  name: string;
  tagline: string;
  kicker: string;
  status: string;
  year: string;
  stack: string[];
  symbol: Symbol;
  preview: Preview;
};

/**
 * The order the frames hang in. The first six are the main wall (Arpit's choice; RMS is live
 * client work), the rest go to the archive. Unknown slugs go last, in data order.
 */
const ORDER = ["wordoo", "sangam", "rms", "prithvinet", "timelock", "copilot-cli", "trackza", "midnight-nft-auction"];
/** Frames per page of the wall: three across, two down. More projects add archive pages, never smaller frames. */
export const PER_PAGE = 6;
const SYMBOL: Record<string, Symbol> = {
  wordoo: "wordoo",
  sangam: "sangam",
  "copilot-cli": "terminal",
  prithvinet: "prithvinet",
  timelock: "timelock",
  trackza: "trackza",
  rms: "rms",
  "midnight-nft-auction": "auction",
};
const SHORT: Record<string, string> = { "copilot-cli": "Copilot CLI", timelock: "TimeLock", "midnight-nft-auction": "NFT Auction" };

/** Never shown anywhere: RMS staff names and salary data. */
const PRIVATE = /staff|salary/i;
/** Logos, characters and painted backgrounds are artwork, not an interface. */
const ARTWORK = /\/(logo|char\.|bg\.|still\.)/;

export function previewFor(p: Project): Preview {
  const shots = p.shots.filter((s) => !PRIVATE.test(s.src) && !ARTWORK.test(s.src));
  if (!shots.length) return { kind: "placeholder" };
  const d = deviceFor(p);
  if (d.kind === "terminal") return { kind: "terminal", shots: shots.slice(0, 2), title: d.title ?? "Terminal" };
  const wide = shots.filter((s) => !isPhone(s));
  const tall = shots.filter(isPhone);
  // a phone app (or artwork-framed app): up to three of its real screens, side by side
  if (d.kind === "picture" || tall.length > wide.length) return tall.length ? { kind: "phones", shots: tall.slice(0, 3) } : { kind: "placeholder" };
  return { kind: d.kind === "window" ? "window" : "browser", shot: wide[0], url: d.url, title: d.title ?? p.name };
}

export function toWallItem(p: Project, i: number): WallItem {
  return {
    id: p.slug,
    number: String(i + 1).padStart(2, "0"),
    title: SHORT[p.slug] ?? p.name,
    name: p.fullName ?? p.name,
    tagline: p.tagline,
    kicker: p.kicker,
    status: p.status,
    year: p.year,
    stack: p.stack,
    symbol: SYMBOL[p.slug] ?? "sheet",
    preview: previewFor(p),
  };
}

export function wallItems(list: Project[] = projects): WallItem[] {
  const rank = (s: string) => (ORDER.includes(s) ? ORDER.indexOf(s) : ORDER.length);
  return [...list].sort((a, b) => rank(a.slug) - rank(b.slug)).map(toWallItem);
}

/** Every image the monitor can show for a project (to warm the cache on hover). */
export function previewSources(p: Preview): string[] {
  if (p.kind === "browser" || p.kind === "window") return [p.shot.src];
  if (p.kind === "phones" || p.kind === "terminal") return p.shots.map((s) => s.src);
  return [];
}
