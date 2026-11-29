import { notFound } from "next/navigation";
import { getProjects, getProvinces } from "@/lib/data";
import { OG_SIZE, countByProvince, ogImage } from "@/lib/og";
import { plural } from "@/lib/types";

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
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [provinces, projects] = await Promise.all([
    getProvinces(),
    getProjects(),
  ]);
  const prov = provinces.find((p) => p.id === id);
  if (!prov) notFound();
  const name = prov.name;
  const n = countByProvince(projects)[id] || 0;
  return ogImage({
    title: `Tecnología cívica en ${name}`,
    subtitle:
      n > 0
        ? `${plural(n, "proyecto", "proyectos")} hechos por vecinos, organizaciones y gobiernos`
        : "Todavía no hay proyectos. Sumá el primero.",
    counts: {},
    highlight: id,
  });
}
