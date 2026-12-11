import type { Metadata } from "next";

/** The site's public address. SITE_URL overrides it (set it when a custom domain is added). */
export const SITE_URL = (process.env.SITE_URL ?? "https://arpit-jindal-01.github.io").replace(/\/$/, "");

/** The shared card: the corridor in pencil, the name and the positioning line (public/og-image.png). */
const CARD = { url: "/og-image.png", width: 1200, height: 630, alt: "Arpit Jindal: a pencil-drawn corridor of doors, with the line “Full-stack developer who ships real products”." };

/**
 * Title, description, canonical link, Open Graph and Twitter card for one page. Next replaces
 * a parent's openGraph/twitter objects instead of merging them, so every page gets the full set.
 */
export function pageMeta({ title, description, path, image }: { title: string; description: string; path: string; image?: { url: string; width: number; height: number; alt: string } }): Metadata {
  const img = image ?? CARD;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "Arpit Jindal", locale: "en_IN", url: path, title, description, images: [img] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: img.url, alt: img.alt }] },
  };
}
