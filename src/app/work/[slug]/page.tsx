import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/work/CaseStudy";
import { getProject, projects } from "@/data/projects";
import { pageMeta } from "@/data/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return pageMeta({
    title: `${p.name} — Work — Arpit Jindal`,
    description: `${p.tagline} ${p.intro}`.slice(0, 300),
    path: `/work/${p.slug}`,
    // a project's own PNG/JPG screenshot when it is big and wide enough for a share card; otherwise the corridor card
    image: p.cover && /\.(png|jpe?g)$/.test(p.cover.src) && p.cover.w >= 1000 && p.cover.w / p.cover.h >= 1.3 ? { url: p.cover.src, width: p.cover.w, height: p.cover.h, alt: p.cover.alt } : undefined,
  });
}

export default async function Page({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  return <CaseStudy p={p} />;
}
