import { notFound } from "next/navigation";
import { getProjects } from "@/lib/data";
import { OG_SIZE, ogImage } from "@/lib/og";
import { getDict, isLang, tipoLabel } from "@/lib/i18n";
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
  params: Promise<{ slug: string; lang: string }>;
}) {
  const { slug, lang: raw } = await params;
  const lang = isLang(raw) ? raw : "es";
  const t = getDict(lang);
  const data = await loadProject(slug);
  if (!data) notFound();
  const { p, prov } = data;
  const country = t.common.theArgentina;
  const where =
    p.is_national && !prov
      ? t.project.wholeCountry
      : whereOf(p, prov?.name, country);
  return ogImage({
    kicker: [p.tipo && tipoLabel(lang, p.tipo), where]
      .filter(Boolean)
      .join(" · "),
    title: p.name,
    subtitle: p.description
      ? clip(p.description, 110)
      : t.og.projectFallback(whereOf(p, prov?.name, country)),
    counts: {},
    highlight: p.is_national ? "all" : (p.province_id ?? undefined),
  });
}
