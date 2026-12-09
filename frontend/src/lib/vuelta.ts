import { esIdioma } from "@/i18n/config";

/**
 * A dónde lleva "volver" en cada página interna de la app cuando no hay historial propio (se entró por un enlace
 * directo). Las secciones principales (inicio, explorar, lugares, planes, perfil, el panel) no tienen vuelta: `null`.
 */
const REGLAS: readonly [RegExp, string][] = [
  [/^\/lugares\/[^/]+/, "/lugares"],
  [/^\/ofertas\/[^/]+/, "/ofertas"],
  [/^\/anfitriones\/[^/]+/, "/anfitriones"],
  [/^\/anfitrion\/ofertas\/[^/]+/, "/anfitrion/ofertas"],
  [/^\/anfitrion\/[^/]+/, "/anfitrion"],
  [/^\/avisos\/?$/, "/inicio"],
  [/^\/perfil\/[^/]+/, "/perfil"],
];

export function destinoDeVuelta(camino: string): string | null {
  const [, idioma, resto = ""] = /^\/([^/]+)(\/.*)?$/.exec(camino) ?? [];
  if (!idioma || !esIdioma(idioma)) return null;
  const regla = REGLAS.find(([patron]) => patron.test(resto));
  return regla ? `/${idioma}${regla[1]}` : null;
}

/** Si la pestaña tiene una página anterior de la app (no de otro sitio). Sin la API de navegación, se asume que no. */
export function hayPaginaAnterior(): boolean {
  return typeof window !== "undefined" && "navigation" in window && puedeRetroceder(window.navigation);
}

// La API de navegación aún no está en los tipos de TypeScript: se revisa a mano.
const puedeRetroceder = (n: unknown): boolean => typeof n === "object" && n !== null && "canGoBack" in n && n.canGoBack === true;
