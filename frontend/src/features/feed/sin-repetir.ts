/**
 * La paginación es por posición: si se publica una experiencia mientras bajas, la siguiente página
 * puede traer otra vez la última que ya viste. Se queda la primera aparición de cada una.
 */
export function sinRepetir<T extends { id: string }>(lista: T[]): T[] {
  const vistos = new Set<string>();
  return lista.filter((o) => {
    if (vistos.has(o.id)) return false;
    vistos.add(o.id);
    return true;
  });
}
