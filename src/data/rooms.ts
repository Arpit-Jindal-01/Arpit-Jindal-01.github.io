export type RoomSlug =
  | "work"
  | "journey"
  | "achievements"
  | "about"
  | "toolbox"
  | "contact";

export type Room = {
  slug: RoomSlug;
  label: string;
  /** Short pencil annotation (interface copy, not a claim). */
  note: string;
  side: "left" | "right";
  /** 0 = nearest the viewer, 2 = farthest. */
  depth: 0 | 1 | 2;
};

export const rooms: Room[] = [
  { slug: "work", label: "WORK", note: "Things I've built", side: "left", depth: 0 },
  { slug: "journey", label: "JOURNEY", note: "Where it started", side: "left", depth: 1 },
  { slug: "achievements", label: "ACHIEVEMENTS", note: "Milestones", side: "left", depth: 2 },
  { slug: "about", label: "ABOUT", note: "A little about me", side: "right", depth: 0 },
  { slug: "toolbox", label: "TOOLBOX", note: "Tools of my trade", side: "right", depth: 1 },
  { slug: "contact", label: "CONTACT", note: "Let's connect", side: "right", depth: 2 },
];
