import { revalidateTag } from "next/cache";
import { DEMO, db } from "@/lib/db";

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
        headers: {
          "User-Agent": "civictech.ar link checker (+https://civictech.ar)",
        },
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

  const sql = db();
  const rows = await sql<
    { id: string; url: string; status: string; link_failures: number }[]
  >`
    select id, url, status, link_failures from projects where review = 'publicado' and url is not null`;

  let paused = 0;
  let failing = 0;
  for (const p of rows) {
    const ok = await alive(p.url);
    const failures = ok ? 0 : p.link_failures + 1;
    const pause =
      !ok &&
      failures >= 3 &&
      (p.status === "Activo" || p.status === "Prototipo");
    if (!ok) failing++;
    if (pause) paused++;
    await sql`
      update projects set link_checked_at = now(), link_failures = ${failures},
        status = case when ${pause} then 'Pausado'::project_status else status end
      where id = ${p.id}::uuid`;
  }
  if (paused) revalidateTag("projects", "max");
  return Response.json({ checked: rows.length, failing, paused });
}
