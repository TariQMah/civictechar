import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { DEMO, publicClient } from "./supabase";
import { PROVINCE_SHAPES } from "./geo";
import demoProjects from "./demo-projects.json";
import type { Portal, Problem, Project, Province } from "./types";

const DEMO_PROBLEMS: Problem[] = [
  { id: "p1", title: "Saber cuándo pasa el recolector", description: "Que cada barrio sepa a qué hora pasa el camión de residuos, para no sacar la bolsa antes de tiempo.", province_id: "santiago-del-estero", province_name: "Santiago del Estero", city: "Santiago del Estero", tema: "Residuos", votes: 41, takers: 0, published_at: "2026-11-20" },
  { id: "p2", title: "Alertas de anegamiento por barrio", description: "Cuando llueve fuerte, avisar qué calles se inundan primero y por dónde conviene salir.", province_id: "santa-cruz", province_name: "Santa Cruz", city: "Río Gallegos", tema: "Inundaciones", votes: 33, takers: 1, published_at: "2026-11-21" },
  { id: "p3", title: "Agua segura en parajes rurales", description: "Un mapa de dónde hay agua apta para consumo y cuándo llega el camión cisterna.", province_id: "formosa", province_name: "Formosa", city: "Zona rural", tema: "Agua", votes: 27, takers: 0, published_at: "2026-11-22" },
  { id: "p4", title: "Horarios reales de colectivos interurbanos", description: "Los horarios publicados no coinciden con los reales. Que los pasajeros puedan reportar en vivo.", province_id: "la-rioja", province_name: "La Rioja", city: "La Rioja", tema: "Transporte", votes: 22, takers: 0, published_at: "2026-11-23" },
  { id: "p5", title: "Estado de los caminos rurales después de la lluvia", description: "Saber si un camino de tierra está transitable antes de salir, con reportes de quienes pasaron.", province_id: "santa-fe", province_name: "Santa Fe", city: "Departamento San Javier", tema: "Caminos", votes: 18, takers: 2, published_at: "2026-11-24" },
  { id: "p6", title: "Farmacias de turno, de verdad", description: "Un listado actualizado y en mapa de qué farmacia está de turno hoy y hasta qué hora.", province_id: "corrientes", province_name: "Corrientes", city: "Corrientes", tema: "Salud", votes: 15, takers: 0, published_at: "2026-11-25" },
];

const DEMO_PORTALS: Portal[] = [
  { province_id: "caba", name: "Buenos Aires Data", url: "https://buenosaires.gob.ar/datosabiertos" },
  { province_id: "santa-fe", name: "Datos Rosario", url: "https://datos.rosario.gob.ar" },
  { province_id: "la-pampa", name: "IDE Santa Rosa", url: null },
];

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "es");

export async function getProvinces(): Promise<Province[]> {
  "use cache";
  cacheLife("days");
  return PROVINCE_SHAPES.map(({ id, name }) => ({ id, name })).sort(byName);
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");
  if (DEMO) return demoProjects as Project[];
  const { data, error } = await publicClient().from("public_projects").select("*").order("name");
  if (error) throw error;
  return data as Project[];
}

export async function getProblems(): Promise<Problem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("problems");
  if (DEMO) return DEMO_PROBLEMS;
  const { data, error } = await publicClient().from("public_problems").select("*").order("votes", { ascending: false });
  if (error) throw error;
  return data as Problem[];
}

export async function getPortals(): Promise<Portal[]> {
  "use cache";
  cacheLife("days");
  cacheTag("portals");
  if (DEMO) return DEMO_PORTALS;
  const { data, error } = await publicClient().from("open_data_portals").select("province_id, name, url");
  if (error) throw error;
  return data as Portal[];
}
