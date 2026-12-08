import { NextResponse, type NextRequest } from "next/server";
import { elegirIdioma } from "@/i18n/config";
import { COOKIE_CONOCE, PARAMETRO_PORTADA, caminoInicial } from "@/lib/portada";

/**
 * Toda página vive bajo /es o /en: si la URL no trae idioma, se redirige según el navegador.
 * La raíz de cada idioma es la portada; quien ya la conoce va directo al inicio (ver `lib/portada.ts`).
 * /api y /archivos (reescritos al backend), /_next y los archivos estáticos no pasan por aquí.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const destino = caminoInicial(pathname, {
    conoce: request.cookies.has(COOKIE_CONOCE),
    verPortada: searchParams.has(PARAMETRO_PORTADA),
    idiomaPreferido: elegirIdioma(request.headers.get("accept-language")),
  });
  if (!destino) return;

  request.nextUrl.pathname = destino;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: ["/((?!api|archivos|_next|.*\\..*).*)"],
};
