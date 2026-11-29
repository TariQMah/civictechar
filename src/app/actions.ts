"use server";

import { DEMO, db } from "@/lib/db";
import { mails, sendEmail } from "@/lib/email";
import {
  EMAIL_RE,
  HELP_OPTIONS,
  type Estado,
  type Tipo,
  TIPOS,
} from "@/lib/types";

export type Result =
  { ok: true; demo?: boolean } | { ok: false; error: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function humanCheck(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // sin Turnstile configurado no se chequea
  if (!token) return false;
  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
    },
  );
  const json = (await res.json()) as { success: boolean };
  return json.success;
}

const fail = (error: string): Result => ({ ok: false, error });
const ok = (): Result => (DEMO ? { ok: true, demo: true } : { ok: true });

// ───────────── Newsletter ─────────────

export async function subscribeNewsletter(
  email: string,
  token = "",
): Promise<Result> {
  if (!EMAIL_RE.test(email.trim())) return fail("Revisá el email.");
  if (!(await humanCheck(token)))
    return fail("No pudimos verificar que no seas un robot.");
  if (DEMO) return ok();
  try {
    const [{ token }] =
      await db()`select subscribe_newsletter(${email.trim()}) as token`;
    const m = mails.welcome(token);
    await sendEmail(email.trim(), m.subject, m.text);
    return ok();
  } catch (e) {
    console.error(e);
    return fail("No pudimos suscribirte. Probá de nuevo.");
  }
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

export async function submitProject(
  input: ProjectInput,
  token = "",
): Promise<Result> {
  const miss: string[] = [];
  if (!input.name.trim()) miss.push("el nombre");
  if (!input.description.trim()) miss.push("qué problema resuelve");
  if (!input.url.trim()) miss.push("el link");
  if (!EMAIL_RE.test(input.email.trim())) miss.push("un email válido");
  if (miss.length) return fail(`Falta completar ${miss.join(", ")}.`);
  if (input.description.length > 160)
    return fail("La descripción tiene que tener hasta 160 caracteres.");
  if (!(input.tipo in TIPOS)) return fail("Elegí quién lo hace.");
  if (
    input.help_wanted.some(
      (h) => !(HELP_OPTIONS as readonly string[]).includes(h),
    )
  )
    return fail("Opción de ayuda inválida.");
  if (!(await humanCheck(token)))
    return fail("No pudimos verificar que no seas un robot.");
  if (DEMO) return ok();

  try {
    await db()`
      select submit_project(
        ${input.name}, ${input.url}, ${input.description}, ${input.province_id}, ${input.place},
        ${input.tema}, ${input.tipo}::project_type, ${input.status}::project_status,
        ${input.help_wanted}::text[], ${input.open_data}, ${input.repo_url},
        ${input.email}, ${input.role}::submitter_role, ${input.submitter_name}
      )`;
    return ok();
  } catch (e) {
    console.error(e);
    return fail("No pudimos guardar el proyecto. Probá de nuevo en un rato.");
  }
}

export async function toggleLike(
  projectId: string,
  voterId: string,
): Promise<Result> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  if (!UUID_RE.test(projectId)) return fail("Proyecto inválido.");
  try {
    await db()`select toggle_project_like(${projectId}::uuid, ${voterId}::uuid)`;
    return ok();
  } catch {
    return fail("No se pudo guardar.");
  }
}

// ───────────── Problemas ─────────────

export async function submitProblem(
  input: {
    title: string;
    description: string;
    province_id: string;
    city: string;
  },
  token = "",
): Promise<Result> {
  if (input.title.trim().length < 5 || input.description.trim().length < 10)
    return fail("Contanos qué te gustaría que exista y por qué.");
  if (input.title.length > 80 || input.description.length > 200)
    return fail("Es un poco largo: acortalo.");
  if (!(await humanCheck(token)))
    return fail("No pudimos verificar que no seas un robot.");
  if (DEMO) return ok();
  try {
    await db()`select submit_problem(${input.title}, ${input.description}, ${input.province_id}, ${input.city})`;
    return ok();
  } catch (e) {
    console.error(e);
    return fail("No pudimos guardarlo. Probá de nuevo en un rato.");
  }
}

export async function toggleProblem(
  kind: "vote" | "take",
  problemId: string,
  voterId: string,
): Promise<Result> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  if (!UUID_RE.test(problemId)) return fail("Problema inválido.");
  try {
    if (kind === "vote")
      await db()`select toggle_problem_vote(${problemId}::uuid, ${voterId}::uuid)`;
    else
      await db()`select toggle_problem_taker(${problemId}::uuid, ${voterId}::uuid)`;
    return ok();
  } catch {
    return fail("No se pudo guardar.");
  }
}
