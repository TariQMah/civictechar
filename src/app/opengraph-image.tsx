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
    title: "El mapa de la tecnología cívica",
    accent: "argentina",
    subtitle:
      "Lo que vecinos, ONG, universidades y gobiernos construyen para su ciudad.",
    counts,
    stats: [
      { value: projects.length, label: "proyectos" },
      { value: Object.keys(counts).length, label: "provincias" },
    ],
  });
}
