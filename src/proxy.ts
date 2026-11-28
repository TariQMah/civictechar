import { type NextRequest, NextResponse } from "next/server";

/**
 * Filtro rápido para /admin: sin cookie de sesión, al login.
 * La validación real (que la sesión exista y no haya vencido) la hace la página contra la base.
 */
export function proxy(request: NextRequest) {
  if (!process.env.DATABASE_URL) return NextResponse.next(); // modo demo
  const isLogin = request.nextUrl.pathname.startsWith("/admin/login");
  if (!isLogin && !request.cookies.has("ct_session")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
