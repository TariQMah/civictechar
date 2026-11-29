import "server-only";
import { getProjects, getProvinces } from "./data";
import type { Project } from "./types";

/** Un proyecto publicado por slug, con su provincia y la lista completa (para relacionados). */
export async function loadProject(slug: string) {
  const [projects, provinces] = await Promise.all([
    getProjects(),
    getProvinces(),
  ]);
  const p = projects.find((x) => x.slug === slug);
  if (!p) return null;
  const prov = p.province_id
    ? provinces.find((x) => x.id === p.province_id)
    : undefined;
  return { p, prov, projects };
}

/**
 * El lugar del proyecto cuando suma algo a la provincia. Los nacionales traen "Alcance nacional", que no es un lugar,
 * y en CABA el lugar "CABA" repite la provincia.
 */
export const placeOf = (p: Project) =>
  p.is_national || (p.province_id === "caba" && p.place === "CABA")
    ? null
    : p.place;

/** "Rosario, Santa Fe", "Santa Fe" o "la Argentina" (o el nombre del país en el idioma que se pase). */
export const whereOf = (
  p: Project,
  provName?: string,
  country = "la Argentina",
) => {
  const place = placeOf(p);
  if (p.is_national && !provName) return country;
  return place && provName && place !== provName
    ? `${place}, ${provName}`
    : (place ?? provName ?? country);
};

/** Corta un texto en la última palabra entera antes de `n` caracteres. */
export const clip = (t: string, n = 160) =>
  t.length <= n ? t : `${t.slice(0, n - 1).replace(/\s+\S*$/, "")}…`;
