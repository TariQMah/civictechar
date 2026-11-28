import { NextResponse } from "next/server";
import { DEMO, sessionClient } from "@/lib/supabase";

/** Vuelta del link mágico: cambia el código por una sesión. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/admin";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/admin";
  if (!DEMO && code) {
    const supabase = await sessionClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL("/admin/login?error=1", url.origin));
  }
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
