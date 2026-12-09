/** Un elemento del inicio: una salida o una publicación de un anfitrión. */
export type ElementoFeed<S, P> = { tipo: "salida"; salida: S } | { tipo: "publicacion"; publicacion: P };

/**
 * Mezcla las salidas con las publicaciones: una publicación cada `cada` salidas, en el orden en que llegan.
 * Mientras queden salidas por cargar (`salidasCompletas` falso), las publicaciones que sobran esperan a las
 * siguientes salidas; cuando ya no hay más salidas, van todas al final.
 */
export function intercalar<S, P>(salidas: readonly S[], publicaciones: readonly P[], salidasCompletas: boolean, cada = 2): ElementoFeed<S, P>[] {
  const lista: ElementoFeed<S, P>[] = [];
  let p = 0;
  salidas.forEach((salida, i) => {
    lista.push({ tipo: "salida", salida });
    if ((i + 1) % cada === 0 && p < publicaciones.length) lista.push({ tipo: "publicacion", publicacion: publicaciones[p++] });
  });
  if (salidasCompletas) for (; p < publicaciones.length; p++) lista.push({ tipo: "publicacion", publicacion: publicaciones[p] });
  return lista;
}
