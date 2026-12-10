import type { Symbol } from "./catalog";

/**
 * THE INCUBATOR: work in the making, shown on top of the Project Engine, never in the archive.
 *
 * Leave this list empty until Arpit chooses to say something publicly about a project. With
 * nothing here, the incubator just says "Something interesting is brewing." Every field is
 * optional: a codename alone is fine. When a project is ready to be shown, add it to
 * data/projects.ts (the Blueprint Archive picks it up) and remove it from here.
 */
export type Upcoming = {
  /** A title or codename. */
  title?: string;
  /** One short line about it. */
  teaser?: string;
  /** e.g. "Exploring", "Prototyping". Never a claim that it is nearly done unless that is true. */
  status?: string;
  /** One of the archive's pencil symbols. */
  illustration?: Symbol;
};

export const UPCOMING: Upcoming[] = [];
