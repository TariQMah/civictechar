import type { MetadataRoute } from "next";
import { getProjects, getProvinces } from "@/lib/data";
import { SITE } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [provinces, projects] = await Promise.all([
    getProvinces(),
    getProjects(),
  ]);
  return [
    { url: SITE, changeFrequency: "daily", priority: 1 },
    { url: `${SITE}/problemas`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE}/sumar`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/legales`, changeFrequency: "yearly", priority: 0.2 },
    // Solo las provincias con proyectos: las vacías llevan noindex (ver provincia/[id]/page.tsx).
    ...provinces
      .filter((p) => projects.some((x) => x.province_id === p.id))
      .map((p) => ({
        url: `${SITE}/provincia/${p.id}`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    // Solo las fichas con descripción: las demás llevan noindex (ver proyecto/[slug]/page.tsx).
    ...projects
      .filter((p) => p.description)
      .map((p) => ({
        url: `${SITE}/proyecto/${p.slug}`,
        ...(p.reviewed_on && { lastModified: p.reviewed_on }),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
  ];
}
