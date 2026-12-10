import { projects, type Project } from "@/data/projects";

/**
 * The Work room's catalogue: everything the cabinet and the notebook show, derived from
 * `data/projects.ts` (the single source of truth). Adding a project there adds a drawer;
 * nothing in the room is drawn per project. Fields a project does not have are left out,
 * never filled in.
 */

/** Small pencil symbols for drawer fronts. A project without one gets the generic sheet. */
export type Symbol = "book" | "campus" | "terminal" | "globe" | "clock" | "board" | "laptop" | "ballot" | "sheet";

export type CatalogItem = {
  id: string;
  number: string;
  title: string;
  /** The project's full name. */
  name: string;
  shortDescription: string;
  category: string;
  illustration: Symbol;
  technologies: string[];
  overview: string;
  problem?: string;
  solution?: string;
  contribution: string[];
  architecture: { label: string; detail: string }[];
  features: string[];
  challenges: { title: string; body: string }[];
  screenshots: Project["shots"];
  githubUrl?: string;
  liveUrl?: string;
  articleUrl?: string;
  featured: boolean;
  status: string;
};

/** The order the drawers are filed in: the five installations first, then the rest. */
const ORDER = ["wordoo", "sangam", "copilot-cli", "prithvinet", "timelock", "trackza", "rms", "midnight-nft-auction"];
const SYMBOL: Record<string, Symbol> = {
  wordoo: "book",
  sangam: "campus",
  "copilot-cli": "terminal",
  prithvinet: "globe",
  timelock: "clock",
  trackza: "board",
  rms: "laptop",
  "midnight-nft-auction": "ballot",
};
/** The short titles on the drawer labels (READLE is Wordoo's in-game title). */
const SHORT: Record<string, string> = { "copilot-cli": "Copilot CLI", timelock: "TimeLock", "midnight-nft-auction": "NFT Auction" };

export function toItem(p: Project, i: number): CatalogItem {
  const link = (k: "repo" | "live" | "article") => p.links.find((l) => l.kind === k)?.href;
  return {
    id: p.slug,
    number: String(i + 1).padStart(2, "0"),
    title: SHORT[p.slug] ?? p.name,
    name: p.name,
    shortDescription: p.tagline,
    category: p.kicker,
    illustration: SYMBOL[p.slug] ?? "sheet",
    technologies: p.stack,
    overview: p.intro,
    problem: p.problem,
    solution: p.solution,
    contribution: p.contribution,
    architecture: p.architecture,
    features: p.features,
    challenges: p.challenges,
    screenshots: p.shots,
    githubUrl: link("repo"),
    liveUrl: link("live"),
    articleUrl: link("article"),
    featured: p.size === "lg",
    status: p.status,
  };
}

export function workCatalog(): CatalogItem[] {
  const rank = (s: string) => (ORDER.includes(s) ? ORDER.indexOf(s) : ORDER.length);
  return [...projects].sort((a, b) => rank(a.slug) - rank(b.slug)).map(toItem);
}

/**
 * How the cabinet files a collection. It is a plan chest: wide, shallow drawers in one
 * column, at least four of them (so a small collection still reads as a chest), up to
 * eight a page; past eight, the drawers are paged (tabs on the top rail). The chest itself
 * never grows.
 */
export const PER_PAGE = 8;
export function cabinetLayout(n: number) {
  const pages = Math.max(1, Math.ceil(n / PER_PAGE));
  return { pages, cols: 1, rows: Math.min(PER_PAGE, Math.max(4, n)) };
}
