import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Home } from "@/components/home";
import { getProjects, getProvinces } from "@/lib/data";

export async function generateStaticParams() {
  const provinces = await getProvinces();
  return provinces.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/provincia/[id]">): Promise<Metadata> {
  const { id } = await params;
  const [provinces, projects] = await Promise.all([getProvinces(), getProjects()]);
  const prov = provinces.find((p) => p.id === id);
  if (!prov) return {};
  const n = projects.filter((p) => p.province_id === id).length;
  const title = `Tecnología cívica en ${prov.name}`;
  const description =
    n > 0
      ? `${n} ${n === 1 ? "proyecto" : "proyectos"} de tecnología cívica en ${prov.name}: mapas, alertas y herramientas hechas por vecinos, organizaciones y gobiernos.`
      : `Todavía no hay proyectos de tecnología cívica de ${prov.name} en el mapa. Sumá el primero.`;
  return { title, description, alternates: { canonical: `/provincia/${id}` }, openGraph: { title, description } };
}

export default async function Page({ params }: PageProps<"/provincia/[id]">) {
  const { id } = await params;
  const provinces = await getProvinces();
  if (!provinces.some((p) => p.id === id)) notFound();
  return <Home initialProvince={id} />;
}
