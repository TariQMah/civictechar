import type { Metadata } from "next";
import { Suspense } from "react";
import { getProjects, getProvinces } from "@/lib/data";
import { DEMO, sessionClient } from "@/lib/supabase";
import { normalize } from "@/lib/types";
import { type LogEntry, ModerationPanel, type QueueItem } from "./moderation-panel";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Moderación", robots: { index: false } };

const DEMO_QUEUE: QueueItem[] = [
  { entity: "project", id: "d1", title: "Mapa de Arbolado", url: "arboladocba.ar", description: "Cada árbol de la ciudad en un mapa: especie, estado y pedidos de poda.", province_id: "cordoba", city: "Córdoba", tema: "Ambiente", tipo: "Vecinos", status: "Prototipo", repo_url: "", open_data: true, help_wanted: ["Diseño"], email: "lu@mail.com", submitter_name: "Lucía", role: "autor", created_at: new Date(Date.now() - 2 * 36e5).toISOString(), dupOf: null },
  { entity: "project", id: "d2", title: "Hay Bache Paraná", url: "haybache-parana.vercel.app", description: "Versión de Hay Bache para Paraná: reportás un bache en 30 segundos, con mapa y ranking.", province_id: "entre-rios", city: "Paraná", tema: "Calles", tipo: "Vecinos", status: "Activo", repo_url: "", open_data: false, help_wanted: [], email: "nico@mail.com", submitter_name: null, role: "autor", created_at: new Date(Date.now() - 26 * 36e5).toISOString(), dupOf: null },
  { entity: "problem", id: "d3", title: "Horarios del interurbano", url: "", description: "No hay forma de saber cuándo pasa el colectivo a Chilecito. Esperás una hora al sol.", province_id: "la-rioja", city: "Chilecito", tema: "Transporte", tipo: null, status: "Sin revisar", repo_url: "", open_data: false, help_wanted: [], email: null, submitter_name: null, role: null, created_at: new Date(Date.now() - 5 * 36e5).toISOString(), dupOf: null },
];

/** Busca proyectos publicados con nombre parecido, para avisar posibles repetidos. */
function findDup(title: string, published: string[]) {
  const t = normalize(title).replace(/[^a-z0-9 ]/g, "").trim();
  if (t.length < 4) return null;
  return published.find((n) => {
    const p = normalize(n).replace(/[^a-z0-9 ]/g, "").trim();
    return p.length >= 4 && (t === p || t.startsWith(p + " ") || p.startsWith(t + " "));
  }) ?? null;
}

async function Admin() {
  const [projects, provinces] = await Promise.all([getProjects(), getProvinces()]);
  const names = projects.map((p) => p.name);

  if (DEMO) {
    const queue = DEMO_QUEUE.map((q) => ({ ...q, dupOf: q.entity === "project" ? findDup(q.title, names) : null }));
    return <ModerationPanel queue={queue} log={[]} provinces={provinces} admin="Modo demo" demo />;
  }

  const supabase = await sessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!user || !isAdmin) {
    return (
      <main className="grid min-h-screen place-items-center bg-soft px-6">
        <div className="max-w-[420px] rounded-3xl bg-white p-8">
          <h1 className="font-display text-2xl font-bold">No tenés acceso</h1>
          <p className="mt-2 text-[15px] text-muted">Tu cuenta no está en la lista de admins.</p>
          <form action={signOut} className="mt-5">
            <button className="min-h-11 cursor-pointer rounded-full border-[1.5px] border-ink bg-white px-5 font-semibold">Salir</button>
          </form>
        </div>
      </main>
    );
  }

  const [pp, pb, lg, me] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, url, description, province_id, place, tema, tipo, status, repo_url, open_data, help_wanted, created_at, project_submissions(email, name, role)")
      .eq("review", "pendiente")
      .order("created_at"),
    supabase.from("problems").select("id, title, description, province_id, city, tema, created_at").eq("review", "pendiente").order("created_at"),
    supabase.from("moderation_log").select("id, entity, entity_id, action, note, created_at").order("created_at", { ascending: false }).limit(50),
    supabase.from("admins").select("name").eq("user_id", user.id).single(),
  ]);

  type Sub = { email: string; name: string | null; role: "autor" | "conocido" };
  const queue: QueueItem[] = [
    ...(pp.data ?? []).map((p) => {
      const s = (Array.isArray(p.project_submissions) ? p.project_submissions[0] : p.project_submissions) as Sub | null;
      return {
        entity: "project" as const, id: p.id, title: p.name, url: p.url ?? "", description: p.description ?? "",
        province_id: p.province_id, city: p.place ?? "", tema: p.tema ?? "", tipo: p.tipo, status: p.status,
        repo_url: p.repo_url ?? "", open_data: p.open_data, help_wanted: p.help_wanted ?? [],
        email: s?.email ?? null, submitter_name: s?.name ?? null, role: s?.role ?? null, created_at: p.created_at,
        dupOf: findDup(p.name, names),
      };
    }),
    ...(pb.data ?? []).map((p) => ({
      entity: "problem" as const, id: p.id, title: p.title, url: "", description: p.description, province_id: p.province_id,
      city: p.city ?? "", tema: p.tema ?? "", tipo: null, status: "Sin revisar" as const, repo_url: "", open_data: false,
      help_wanted: [], email: null, submitter_name: null, role: null, created_at: p.created_at, dupOf: null,
    })),
  ];

  // Nombres para el historial
  const ids = (lg.data ?? []).map((l) => l.entity_id);
  const [lp, lb] = ids.length
    ? await Promise.all([
        supabase.from("projects").select("id, name").in("id", ids),
        supabase.from("problems").select("id, title").in("id", ids),
      ])
    : [{ data: [] }, { data: [] }];
  const titleOf = new Map<string, string>([
    ...((lp.data ?? []) as { id: string; name: string }[]).map((x) => [x.id, x.name] as [string, string]),
    ...((lb.data ?? []) as { id: string; title: string }[]).map((x) => [x.id, x.title] as [string, string]),
  ]);
  const log: LogEntry[] = (lg.data ?? []).map((l) => ({
    id: String(l.id), entity: l.entity as "project" | "problem", action: l.action, note: l.note ?? "",
    title: titleOf.get(l.entity_id) ?? "(borrado)", at: l.created_at,
  }));

  return <ModerationPanel queue={queue} log={log} provinces={provinces} admin={me.data?.name ?? user.email ?? "admin"} />;
}

export default function Page() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-soft text-muted">Cargando el panel…</main>}>
      <Admin />
    </Suspense>
  );
}
