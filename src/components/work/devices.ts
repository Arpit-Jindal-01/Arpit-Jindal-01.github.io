import type { Project, Shot } from "@/data/projects";

export type DeviceKind = "browser" | "window" | "terminal" | "phone" | "picture";

/** How each project's screens are presented: the device and what its title/address bar says. */
const WEB: Record<string, { kind: DeviceKind; url?: string; title?: string }> = {
  trackza: { kind: "browser", url: "trackza-demo.vercel.app", title: "TrackZa" },
  sangam: { kind: "browser", url: "sangamapp.xyz", title: "Sangam" },
  rms: { kind: "window", title: "RMS — Restaurant Management System" },
  wordoo: { kind: "picture" },
  prithvinet: { kind: "browser", title: "PrithviNet" },
  "midnight-nft-auction": { kind: "browser", title: "Midnight NFT Auction" },
  timelock: { kind: "browser", title: "TimeLock Predictions" },
  "copilot-cli": { kind: "terminal", title: "Terminal" },
};

export function deviceFor(p: Project) {
  return WEB[p.slug] ?? { kind: "browser" as DeviceKind, title: p.name };
}

/** Logos and artwork stay in picture frames; everything else is a screen. */
export const isPicture = (p: Project, s: Shot) => deviceFor(p).kind === "picture" || /\/logo[.-]/.test(s.src);
export const isPhone = (s: Shot) => s.h > s.w * 1.05;
