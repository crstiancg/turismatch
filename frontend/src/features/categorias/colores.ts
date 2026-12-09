import type { Esquemas } from "@/lib/api/cliente";

export type ColorCategoria = Esquemas["CategoriaDto"]["color"];

/**
 * Cada categoría lleva uno de los colores de la marca (lo elige el admin). Se usa de fondo cuando no tiene foto,
 * en el anillo al elegirla y en sus chips. `tinta`: el texto que se lee bien encima.
 */
export const COLORES_CATEGORIA: Record<ColorCategoria, { fondo: string; tinta: string; anillo: string }> = {
  CHICHA: { fondo: "bg-chicha-500", tinta: "text-white", anillo: "ring-chicha-500" },
  VIOLETA: { fondo: "bg-violeta-500", tinta: "text-white", anillo: "ring-violeta-500" },
  INTI: { fondo: "bg-inti-500", tinta: "text-chicha-950", anillo: "ring-inti-500" },
  LAGO: { fondo: "bg-lago-500", tinta: "text-white", anillo: "ring-lago-500" },
  SELVA: { fondo: "bg-selva-600", tinta: "text-white", anillo: "ring-selva-600" },
  NARANJA: { fondo: "bg-naranja-500", tinta: "text-chicha-950", anillo: "ring-naranja-500" },
  TURQUESA: { fondo: "bg-turquesa-400", tinta: "text-chicha-950", anillo: "ring-turquesa-400" },
  MUSGO: { fondo: "bg-musgo-400", tinta: "text-chicha-950", anillo: "ring-musgo-400" },
  ACENTO: { fondo: "bg-acento-500", tinta: "text-white", anillo: "ring-acento-500" },
};

export const LISTA_COLORES = Object.keys(COLORES_CATEGORIA) as ColorCategoria[];
