"use client";

import { Check } from "lucide-react";
import { useIdioma } from "@/components/app/contexto";
import { Esqueleto } from "@/components/ui/estados";
import { FotoSuave } from "@/components/ui/foto-suave";
import { cn } from "@/lib/utils";
import { COLORES_CATEGORIA } from "./colores";
import { IconoCategoria } from "./icono-categoria";
import { detalleCategoria, nombreCategoria, useCategorias, type Categoria } from "./use-categorias";
import { enCelular } from "@/lib/tamano-foto";

/**
 * Las categorías como fichas grandes con su foto, para elegir varias (bienvenida, ser anfitrión). Con `maximo`, al
 * llegar al tope las demás se apagan hasta que suelte alguna.
 */
export function MosaicoCategorias({
  valor,
  alCambiar,
  maximo,
  textoElegida,
  descritoPor,
}: {
  valor: string[];
  alCambiar: (c: string[]) => void;
  maximo?: number;
  textoElegida: string;
  descritoPor?: string;
}) {
  const categorias = useCategorias();
  const lleno = maximo !== undefined && valor.length >= maximo;
  const alternar = (codigo: string) => {
    if (valor.includes(codigo)) alCambiar(valor.filter((c) => c !== codigo));
    else if (!lleno) alCambiar([...valor, codigo]);
  };

  return (
    <ul aria-describedby={descritoPor} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {categorias.isPending &&
        Array.from({ length: 8 }, (_, i) => (
          <li key={i}>
            <Esqueleto className="aspect-[4/5] rounded-[1.75rem]" />
          </li>
        ))}
      {(categorias.data ?? []).map((c, i) => {
        const elegida = valor.includes(c.codigo);
        return (
          <li key={c.codigo} style={{ animationDelay: `${i * 35}ms` }} className="animate-subir">
            <Ficha categoria={c} elegida={elegida} apagada={lleno && !elegida} alPulsar={() => alternar(c.codigo)} textoElegida={textoElegida} />
          </li>
        );
      })}
    </ul>
  );
}

function Ficha({ categoria: c, elegida, apagada, alPulsar, textoElegida }: { categoria: Categoria; elegida: boolean; apagada: boolean; alPulsar: () => void; textoElegida: string }) {
  const idioma = useIdioma();
  const color = COLORES_CATEGORIA[c.color];
  const nombre = nombreCategoria(c, idioma);
  const detalle = detalleCategoria(c, idioma);
  return (
    <button
      type="button"
      aria-pressed={elegida}
      aria-disabled={apagada || undefined}
      onClick={alPulsar}
      className={cn(
        "group relative block aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] text-left ring-offset-4 ring-offset-fondo transition-[scale,box-shadow] duration-300 ease-resorte focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-inti-400 active:scale-95",
        color.fondo,
        elegida && "scale-[0.96] ring-4 ring-inti-400",
        apagada && "opacity-40 saturate-50",
      )}
    >
      {c.fotoUrl ? (
        <FotoSuave src={c.fotoUrl} alt="" fill sizes={`(min-width: 1024px) 18rem, (min-width: 640px) 30vw, ${enCelular(45)}`} className="object-cover transition-[scale] duration-500 ease-salida group-hover:scale-105" />
      ) : (
        <span aria-hidden className={cn("absolute inset-x-4 top-4 text-[clamp(1.5rem,4vw,2.25rem)] leading-[0.95] font-black tracking-[-0.04em] text-balance", color.tinta)}>
          {nombre}
        </span>
      )}
      {elegida && (
        <span className="absolute top-3 right-3 grid size-9 animate-pop place-items-center rounded-full bg-inti-500 text-chicha-950 shadow-[0_3px_0_rgb(22_9_38/0.35)]">
          <Check aria-hidden className="size-5" strokeWidth={3} />
          <span className="sr-only">{textoElegida}</span>
        </span>
      )}
      <span className="absolute inset-x-3 bottom-3 flex flex-col items-start gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white py-1.5 pr-3 pl-2 text-sm leading-tight font-bold text-chicha-950 sm:text-base">
          <IconoCategoria codigo={c.codigo} className="size-[1.15em]" strokeWidth={2} />
          {nombre}
        </span>
        {detalle && <span className="hidden rounded-full bg-chicha-950 px-2.5 py-1 text-xs font-medium text-white sm:inline">{detalle}</span>}
      </span>
    </button>
  );
}
