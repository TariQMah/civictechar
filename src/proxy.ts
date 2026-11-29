import { type NextRequest, NextResponse } from "next/server";

/**
 * 1. /admin: sin cookie de sesión, al login. La validación real la hace la página contra la base.
 * 2. Idiomas: las páginas viven en app/[lang]. El español va sin prefijo, así que /sumar se reescribe a /es/sumar
 *    (la URL que ve la persona no cambia). /en/... pasa tal cual, y /es/... redirige a la versión sin prefijo
 *    para que no haya dos URLs con el mismo contenido.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    if (!process.env.DATABASE_URL) return NextResponse.next(); // modo demo
    const isLogin = pathname.startsWith("/admin/login");
    if (!isLogin && !request.cookies.has("ct_session")) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/en" || pathname.startsWith("/en/"))
    return NextResponse.next();

  // Las imágenes para compartir de /es/... son las que pone Next en og:image: no se redirigen
  // (WhatsApp y otros no siguen redirecciones al leer la imagen).
  if (pathname.startsWith("/es/") && pathname.endsWith("/opengraph-image"))
    return NextResponse.next();

  if (pathname === "/es" || pathname.startsWith("/es/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/es${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Todo menos la API, el login por mail, los archivos de Next y los que tienen extensión (íconos, imágenes,
  // sitemap.xml, robots.txt) y las imágenes generadas para compartir.
  matcher: [
    "/((?!api|auth|_next|favicon.ico|icon|apple-icon|manifest|opengraph-image|.*\\..*).*)",
  ],
};
