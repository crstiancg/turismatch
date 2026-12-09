/**
 * Los colores de las regiones de la portada como anillos, para que la app sea de la misma familia (historias de
 * lugares, avatares de la columna lateral). Siempre en este orden, que alterna claros y oscuros, y escritos
 * completos para que Tailwind los encuentre.
 */
export const ANILLOS_MARCA = [
  "ring-violeta-500",
  "ring-inti-500",
  "ring-lago-500",
  "ring-naranja-500",
  "ring-selva-500",
  "ring-turquesa-400",
  "ring-chicha-500",
  "ring-musgo-400",
] as const;

export function anilloMarca(indice: number): (typeof ANILLOS_MARCA)[number] {
  return ANILLOS_MARCA[indice % ANILLOS_MARCA.length];
}
