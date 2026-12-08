/**
 * La dirección con un parámetro cambiado (o quitado, con `null` o ""), sin tocar los demás:
 * conParametro("/es/anfitriones/1", "?ver=resenas", "p", "abc") → "/es/anfitriones/1?ver=resenas&p=abc".
 */
export function conParametro(camino: string, busqueda: string, clave: string, valor: string | null): string {
  const parametros = new URLSearchParams(busqueda);
  if (valor) parametros.set(clave, valor);
  else parametros.delete(clave);
  const query = parametros.toString();
  return query ? `${camino}?${query}` : camino;
}

/**
 * Cambia un parámetro de la URL actual sin pedir nada al servidor. Next.js sincroniza `useSearchParams`
 * con `history.pushState`/`replaceState` (ver docs/app/getting-started/linking-and-navigating.md).
 * Con `nuevaEntrada`, "atrás" vuelve al estado anterior (abrir un visor); sin ella, lo reemplaza (pestañas).
 */
export function cambiarParametro(clave: string, valor: string | null, { nuevaEntrada = false } = {}) {
  const url = conParametro(window.location.pathname, window.location.search, clave, valor);
  if (nuevaEntrada) window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}
