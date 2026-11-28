"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DEMO, sessionClient } from "@/lib/supabase";
import { EMAIL_RE, type Estado, type Tipo } from "@/lib/types";

type Result = { ok: true } | { ok: false; error: string };
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function sendMagicLink(email: string): Promise<Result> {
  if (!EMAIL_RE.test(email.trim())) return { ok: false, error: "Revisá el email." };
  if (DEMO) return { ok: true };
  const supabase = await sessionClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: { emailRedirectTo: `${SITE}/auth/callback?next=/admin`, shouldCreateUser: false },
  });
  // No decimos si el mail existe o no.
  if (error && error.status !== 422 && error.status !== 400) return { ok: false, error: "No pudimos mandar el link. Probá en un rato." };
  return { ok: true };
}

export async function signOut() {
  if (!DEMO) await (await sessionClient()).auth.signOut();
  redirect("/admin/login");
}

export type ProjectEdit = {
  name: string;
  url: string;
  description: string;
  province_id: string | null;
  place: string;
  tema: string;
  tipo: Tipo;
  status: Estado;
  repo_url: string;
  open_data: boolean;
  checked: boolean;
};

export type ProblemEdit = { title: string; description: string; province_id: string; city: string; tema: string };

const today = () => new Date().toISOString().slice(0, 10);
const nn = (v: string) => (v.trim() ? v.trim() : null);

/** Guarda los cambios del panel y publica o rechaza en un solo paso. */
export async function decide(
  entity: "project" | "problem",
  id: string,
  action: "publicado" | "rechazado",
  edits: ProjectEdit | ProblemEdit | null,
  note?: string,
): Promise<Result> {
  if (action === "rechazado" && !note?.trim()) return { ok: false, error: "Elegí o escribí un motivo." };
  if (DEMO) return { ok: true };
  const supabase = await sessionClient();

  if (edits && action === "publicado") {
    if (entity === "project") {
      const e = edits as ProjectEdit;
      if (e.description.length > 280) return { ok: false, error: "La descripción es demasiado larga." };
      const { error } = await supabase
        .from("projects")
        .update({
          name: e.name.trim(),
          url: nn(e.url),
          description: e.description.trim(),
          province_id: e.province_id,
          is_national: e.province_id === null,
          place: e.province_id === null ? "Alcance nacional" : nn(e.place),
          tema: nn(e.tema),
          tipo: e.tipo,
          status: e.checked ? e.status : "Sin revisar",
          reviewed_on: e.checked ? today() : null,
          repo_url: nn(e.repo_url),
          open_data: e.open_data,
        })
        .eq("id", id);
      if (error) return { ok: false, error: "No se pudieron guardar los cambios: " + error.message };
    } else {
      const e = edits as ProblemEdit;
      const { error } = await supabase
        .from("problems")
        .update({ title: e.title.trim(), description: e.description.trim(), province_id: e.province_id, city: nn(e.city), tema: nn(e.tema) })
        .eq("id", id);
      if (error) return { ok: false, error: "No se pudieron guardar los cambios: " + error.message };
    }
  }

  const { error } = await supabase.rpc("moderate", { p_entity: entity, p_id: id, p_action: action, p_note: note ?? null });
  if (error) return { ok: false, error: error.message };
  updateTag(entity === "project" ? "projects" : "problems");
  return { ok: true };
}
