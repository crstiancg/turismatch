"use client";

import { useComun, useIdioma } from "@/components/app/contexto";
import { chipFiltro } from "@/components/ui/chip-filtro";
import { FilaDesplazable } from "@/components/ui/fila-desplazable";
import { cn } from "@/lib/utils";
import { COLORES_CATEGORIA } from "./colores";
import { IconoCategoria } from "./icono-categoria";
import { nombreCategoria, useCategorias } from "./use-categorias";

/**
 * Una fila deslizable de píldoras: «Todas» y una por categoría, con su ícono y su color; la elegida se llena de su
 * color. La usan la búsqueda de salidas y la de anfitriones.
 */
export function FiltroCategorias({
  elegida,
  alElegir,
  textos,
  className,
}: {
  elegida: string | undefined;
  alElegir: (codigo: string | undefined) => void;
  textos: { etiqueta: string; todas: string };
  className?: string;
}) {
  const idioma = useIdioma();
  const comun = useComun();
  const { data: categorias } = useCategorias();
  return (
    <FilaDesplazable etiqueta={textos.etiqueta} textos={{ anterior: comun.verAnteriores, siguiente: comun.verMas }} className={cn("gap-2", className)}>
      <li className="shrink-0">
        <button type="button" aria-pressed={!elegida} onClick={() => alElegir(undefined)} className={chipFiltro({ activa: !elegida, neutra: true })}>
          {textos.todas}
        </button>
      </li>
      {(categorias ?? []).map((c) => {
        const activa = elegida === c.codigo;
        const color = COLORES_CATEGORIA[c.color];
        return (
          <li key={c.codigo} className="shrink-0">
            <button type="button" aria-pressed={activa} onClick={() => alElegir(activa ? undefined : c.codigo)} className={cn(chipFiltro({ activa }), "pl-2", activa && cn(color.fondo, color.tinta))}>
              <span aria-hidden className={cn("inline-flex size-7 items-center justify-center rounded-full", activa ? "bg-white/20" : cn(color.fondo, color.tinta))}>
                <IconoCategoria codigo={c.codigo} className="size-4" strokeWidth={2.25} />
              </span>
              {nombreCategoria(c, idioma)}
            </button>
          </li>
        );
      })}
    </FilaDesplazable>
  );
}
