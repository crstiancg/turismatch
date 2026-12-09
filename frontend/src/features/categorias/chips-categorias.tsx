"use client";

import { cn } from "@/lib/utils";
import { COLORES_CATEGORIA } from "./colores";
import { useCategoriasDe } from "./use-categorias";

/** Las categorías de una persona o salida, como chips con su color. Sin categorías, no muestra nada. */
export function ChipsCategorias({ codigos, etiqueta, className }: { codigos: readonly string[]; etiqueta: string; className?: string }) {
  const categorias = useCategoriasDe(codigos);
  if (categorias.length === 0) return null;
  return (
    <ul aria-label={etiqueta} className={cn("flex flex-wrap gap-1.5", className)}>
      {categorias.map((c) => (
        <li key={c.codigo}>
          <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-[0.8rem] font-semibold", COLORES_CATEGORIA[c.color].fondo, COLORES_CATEGORIA[c.color].tinta)}>
            {c.texto}
          </span>
        </li>
      ))}
    </ul>
  );
}
