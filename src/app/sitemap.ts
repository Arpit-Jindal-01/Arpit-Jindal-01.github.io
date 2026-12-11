import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { SITE_URL } from "@/data/seo";

export const dynamic = "force-static";

/** Every page of the static site: the corridor, the six rooms, quick view and each case study. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/quick", "/about", "/work", "/journey", "/achievements", "/toolbox", "/contact", ...projects.map((p) => `/work/${p.slug}`)];
  return pages.map((path) => ({ url: `${SITE_URL}${path === "/" ? "/" : path}`, priority: path === "/" ? 1 : path === "/quick" ? 0.9 : 0.7 }));
}
