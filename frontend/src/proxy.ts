import { NextResponse, type NextRequest } from "next/server";
import { IDIOMAS, elegirIdioma } from "@/i18n/config";

/**
 * Toda página vive bajo /es o /en. Si la URL no trae idioma, se redirige según el navegador.
 * /api y /archivos (reescritos al backend), /_next y los archivos estáticos no pasan por aquí.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const tieneIdioma = IDIOMAS.some((i) => pathname === `/${i}` || pathname.startsWith(`/${i}/`));
  if (tieneIdioma) return;

  const idioma = elegirIdioma(request.headers.get("accept-language"));
  request.nextUrl.pathname = `/${idioma}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: ["/((?!api|archivos|_next|.*\\..*).*)"],
};
