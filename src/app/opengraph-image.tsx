import { getProjects } from "@/lib/data";
import { OG_SIZE, countByProvince, ogImage } from "@/lib/og";

export const alt =
  "civictech.ar: mapa de la tecnología cívica argentina, provincia por provincia";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const projects = await getProjects();
  const counts = countByProvince(projects);
  return ogImage({
    title: "Lo que la gente construye para su ciudad",
    subtitle: `${projects.length} proyectos de tecnología cívica, en ${Object.keys(counts).length} provincias y en todo el país`,
    counts,
  });
}
