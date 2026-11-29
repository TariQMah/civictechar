import { NextResponse } from "next/server";
import { verifyLogin } from "@/lib/auth";
import { DEMO } from "@/lib/db";

/** Link del mail de login: crea la sesión y manda al panel. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const t = url.searchParams.get("token") ?? "";
  if (DEMO) return NextResponse.redirect(new URL("/admin", url.origin));
  const ok = t.length > 20 && (await verifyLogin(t));
  return NextResponse.redirect(
    new URL(ok ? "/admin" : "/admin/login?error=link", url.origin),
  );
}
