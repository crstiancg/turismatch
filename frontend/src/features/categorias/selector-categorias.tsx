"use client";

import { Check } from "lucide-react";
import { useIdioma } from "@/components/app/contexto";
import { cn } from "@/lib/utils";
import { COLORES_CATEGORIA } from "./colores";
import { IconoCategoria } from "./icono-categoria";
import { nombreCategoria, useCategorias } from "./use-categorias";

type Props = {
  valor: readonly string[];
  alCambiar: (codigos: string[]) => void;
  maximo: number;
  /** Para el grupo (lectores de pantalla). */
  etiqueta: string;
  /** Id del mensaje de error o ayuda, si lo hay. */
  descritoPor?: string;
};

/**
 * Elegir categorías en un formulario (perfil del anfitrión, salidas): chips que se pintan con su color al elegirlos.
 * Al llegar al máximo, los demás se apagan. Una categoría escondida que ya estaba elegida se sigue mostrando.
 */
export function SelectorCategorias({ valor, alCambiar, maximo, etiqueta, descritoPor }: Props) {
  const idioma = useIdioma();
  const { data: categorias = [] } = useCategorias();
  const lleno = valor.length >= maximo;

  function alternar(codigo: string) {
    alCambiar(valor.includes(codigo) ? valor.filter((c) => c !== codigo) : [...valor, codigo]);
  }

  return (
    <div role="group" aria-label={etiqueta} aria-describedby={descritoPor} className="flex flex-wrap gap-2">
      {categorias.map((c) => {
        const elegida = valor.includes(c.codigo);
        const color = COLORES_CATEGORIA[c.color];
        return (
          <button
            key={c.codigo}
            type="button"
            aria-pressed={elegida}
            disabled={!elegida && lleno}
            onClick={() => alternar(c.codigo)}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-[background-color,color,scale,opacity] duration-200 ease-resorte active:scale-95 disabled:opacity-40",
              elegida ? cn(color.fondo, color.tinta) : "bg-superficie text-tinta hover:bg-chicha-100 dark:hover:bg-white/10",
            )}
          >
            {elegida ? <Check aria-hidden className="size-4" strokeWidth={3} /> : <IconoCategoria codigo={c.codigo} className="size-4" />}
            {nombreCategoria(c, idioma)}
          </button>
        );
      })}
    </div>
  );
}
