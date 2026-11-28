"use server";

import { DEMO, publicClient } from "@/lib/supabase";
import { EMAIL_RE, HELP_OPTIONS, type Estado, type Tipo, TIPOS } from "@/lib/types";

export type Result = { ok: true; demo?: boolean } | { ok: false; error: string };

const UUID_RE = /^[0-9a-f-]{36}$/i;

async function humanCheck(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // sin Turnstile configurado no se chequea
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
  });
  const json = (await res.json()) as { success: boolean };
  return json.success;
}

const fail = (error: string): Result => ({ ok: false, error });
const ok = (): Result => (DEMO ? { ok: true, demo: true } : { ok: true });

// ───────────── Newsletter ─────────────

export async function subscribeNewsletter(email: string, token = ""): Promise<Result> {
  if (!EMAIL_RE.test(email.trim())) return fail("Revisá el email.");
  if (!(await humanCheck(token))) return fail("No pudimos verificar que no seas un robot.");
  if (DEMO) return ok();
  const { error } = await publicClient().rpc("subscribe_newsletter", { p_email: email.trim() });
  return error ? fail("No pudimos suscribirte. Probá de nuevo.") : ok();
}

// ───────────── Proyectos ─────────────

export type ProjectInput = {
  name: string;
  url: string;
  description: string;
  province_id: string | null; // null = todo el país
  place: string;
  tema: string;
  tipo: Tipo;
  status: Exclude<Estado, "Sin revisar">;
  help_wanted: string[];
  open_data: boolean;
  repo_url: string;
  role: "autor" | "conocido";
  submitter_name: string;
  email: string;
};

export async function submitProject(input: ProjectInput, token = ""): Promise<Result> {
  const miss: string[] = [];
  if (!input.name.trim()) miss.push("el nombre");
  if (!input.description.trim()) miss.push("qué problema resuelve");
  if (!input.url.trim()) miss.push("el link");
  if (!EMAIL_RE.test(input.email.trim())) miss.push("un email válido");
  if (miss.length) return fail(`Falta completar ${miss.join(", ")}.`);
  if (input.description.length > 160) return fail("La descripción tiene que tener hasta 160 caracteres.");
  if (!(input.tipo in TIPOS)) return fail("Elegí quién lo hace.");
  if (input.help_wanted.some((h) => !(HELP_OPTIONS as readonly string[]).includes(h))) return fail("Opción de ayuda inválida.");
  if (!(await humanCheck(token))) return fail("No pudimos verificar que no seas un robot.");
  if (DEMO) return ok();

  const { error } = await publicClient().rpc("submit_project", {
    p_name: input.name,
    p_url: input.url,
    p_description: input.description,
    p_province_id: input.province_id,
    p_place: input.place,
    p_tema: input.tema,
    p_tipo: input.tipo,
    p_status: input.status,
    p_help_wanted: input.help_wanted,
    p_open_data: input.open_data,
    p_repo_url: input.repo_url,
    p_email: input.email,
    p_role: input.role,
    p_submitter_name: input.submitter_name,
  });
  return error ? fail("No pudimos guardar el proyecto. Probá de nuevo en un rato.") : ok();
}

export async function toggleLike(projectId: string, voterId: string): Promise<Result> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  const { error } = await publicClient().rpc("toggle_project_like", { p_project_id: projectId, p_voter_id: voterId });
  return error ? fail("No se pudo guardar.") : ok();
}

// ───────────── Problemas ─────────────

export async function submitProblem(
  input: { title: string; description: string; province_id: string; city: string },
  token = "",
): Promise<Result> {
  if (input.title.trim().length < 5 || input.description.trim().length < 10)
    return fail("Contanos qué te gustaría que exista y por qué.");
  if (input.title.length > 80 || input.description.length > 200) return fail("Es un poco largo: acortalo.");
  if (!(await humanCheck(token))) return fail("No pudimos verificar que no seas un robot.");
  if (DEMO) return ok();
  const { error } = await publicClient().rpc("submit_problem", {
    p_title: input.title,
    p_description: input.description,
    p_province_id: input.province_id,
    p_city: input.city,
  });
  return error ? fail("No pudimos guardarlo. Probá de nuevo en un rato.") : ok();
}

export async function toggleProblem(kind: "vote" | "take", problemId: string, voterId: string): Promise<Result> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  const fn = kind === "vote" ? "toggle_problem_vote" : "toggle_problem_taker";
  const { error } = await publicClient().rpc(fn, { p_problem_id: problemId, p_voter_id: voterId });
  return error ? fail("No se pudo guardar.") : ok();
}
