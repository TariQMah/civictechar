import { revalidateTag } from "next/cache";
import { DEMO, serviceClient } from "@/lib/supabase";

/**
 * Robot semanal (Vercel Cron, ver vercel.json): revisa que cada link responda.
 * Tres fallas seguidas → el proyecto pasa a "Pausado" hasta que alguien confirme que sigue vivo.
 */
export const maxDuration = 300;

async function alive(url: string) {
  for (const method of ["HEAD", "GET"] as const) {
    try {
      const res = await fetch(url, {
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(10_000),
        headers: { "User-Agent": "civictech.ar link checker (+https://civictech.ar)" },
      });
      if (res.status < 400) return true;
      if (method === "GET") return false;
    } catch {
      if (method === "GET") return false;
    }
  }
  return false;
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("No autorizado", { status: 401 });
  }
  if (DEMO) return Response.json({ demo: true });

  const db = serviceClient();
  const { data, error } = await db
    .from("projects")
    .select("id, url, status, link_failures")
    .eq("review", "publicado")
    .not("url", "is", null);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  let paused = 0;
  let failing = 0;
  for (const p of data) {
    const ok = await alive(p.url as string);
    const failures = ok ? 0 : p.link_failures + 1;
    const pause = !ok && failures >= 3 && (p.status === "Activo" || p.status === "Prototipo");
    if (!ok) failing++;
    if (pause) paused++;
    await db
      .from("projects")
      .update({ link_checked_at: new Date().toISOString(), link_failures: failures, ...(pause ? { status: "Pausado" } : {}) })
      .eq("id", p.id);
  }
  if (paused) revalidateTag("projects", "max");
  return Response.json({ checked: data.length, failing, paused });
}
