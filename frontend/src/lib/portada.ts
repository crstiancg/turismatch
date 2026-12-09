import { IDIOMAS, type Idioma } from "@/i18n/config";

/**
 * La raíz de cada idioma (`/es`, `/en`) es la portada: la presentación de turismomach para quien llega por primera vez.
 * Quien ya la conoce (entró a explorar o abrió sesión alguna vez en este navegador) va directo al inicio (`/es/inicio`).
 *
 * Lo marca esta cookie, sin datos personales, para que el proxy decida antes de mostrar nada. La sesión no sirve
 * para esto: su cookie solo viaja a `/api/auth` y el access token vive en memoria.
 */
export const COOKIE_CONOCE = "tm_conoce";

/** Con `?portada`, la portada se muestra aunque ya la conozca (enlace "¿Qué es turismomach?"). */
export const PARAMETRO_PORTADA = "portada";

/**
 * El camino al que hay que redirigir antes de mostrar la página, o `null` si se muestra la pedida.
 * Toda página vive bajo un idioma: si la URL no lo trae, se agrega el que prefiere el navegador.
 */
export function caminoInicial(
  camino: string,
  { conoce, verPortada, idiomaPreferido }: { conoce: boolean; verPortada: boolean; idiomaPreferido: Idioma },
): string | null {
  const idioma = IDIOMAS.find((i) => camino === `/${i}` || camino.startsWith(`/${i}/`));
  const raiz = `/${idioma ?? idiomaPreferido}`;
  const conIdioma = idioma ? camino : `${raiz}${camino === "/" ? "" : camino}`;
  const destino = conIdioma === raiz && conoce && !verPortada ? `${raiz}/inicio` : conIdioma;
  return destino === camino ? null : destino;
}

/** Al cerrar sesión: la raíz vuelve a mostrar la portada (sin cuenta no hay más que ver). */
export function olvidarQueConoce() {
  document.cookie = `${COOKIE_CONOCE}=; path=/; max-age=0; samesite=lax`;
}

/** Recuerda por un año que este navegador ya conoce turismomach (al explorar o al abrir sesión). */
export function recordarQueConoce() {
  const segura = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${COOKIE_CONOCE}=1; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax${segura}`;
}
