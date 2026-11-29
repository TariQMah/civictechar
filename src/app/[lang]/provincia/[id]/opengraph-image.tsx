import { notFound } from "next/navigation";
import { getProjects, getProvinces } from "@/lib/data";
import { OG_SIZE, countByProvince, ogImage } from "@/lib/og";
import { getDict, isLang } from "@/lib/i18n";

export const alt = "Mapa de la Argentina con la provincia resaltada";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const provinces = await getProvinces();
  return provinces.map((p) => ({ id: p.id }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string; lang: string }>;
}) {
  const { id, lang } = await params;
  const t = getDict(isLang(lang) ? lang : "es");
  const [provinces, projects] = await Promise.all([
    getProvinces(),
    getProjects(),
  ]);
  const prov = provinces.find((p) => p.id === id);
  if (!prov) notFound();
  const name = prov.name;
  const n = countByProvince(projects)[id] || 0;
  return ogImage({
    title: t.meta.provTitle(name),
    subtitle: t.og.provSubtitle(n),
    counts: {},
    highlight: id,
  });
}
