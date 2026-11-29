import { notFound } from "next/navigation";
import { getProjects } from "@/lib/data";
import { OG_SIZE, ogImage } from "@/lib/og";
import { clip, loadProject, whereOf } from "@/lib/project";

export const alt =
  "Ficha del proyecto en el mapa de la tecnología cívica argentina";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadProject(slug);
  if (!data) notFound();
  const { p, prov } = data;
  const where =
    p.is_national && !prov ? "Todo el país" : whereOf(p, prov?.name);
  return ogImage({
    kicker: [p.tipo, where].filter(Boolean).join(" · "),
    title: p.name,
    subtitle: p.description
      ? clip(p.description, 110)
      : `Tecnología cívica de ${whereOf(p, prov?.name)}`,
    counts: {},
    highlight: p.is_national ? "all" : (p.province_id ?? undefined),
  });
}
