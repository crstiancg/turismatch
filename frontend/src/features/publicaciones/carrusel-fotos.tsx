"use client";

import { useRef, useState, type SyntheticEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FotoSuave } from "@/components/ui/foto-suave";
import { interpolar } from "@/lib/formato";
import { cn } from "@/lib/utils";

export type TextosCarrusel = { anterior: string; siguiente: string; fotoDe: string };
type Foto = { id: string; url: string };

/**
 * Las fotos de una publicación, una al lado de la otra: en el celular se pasan con el dedo (scroll-snap nativo)
 * y en escritorio con las flechas, que aparecen al pasar el mouse. Abajo, un punto por foto.
 * Para empezar otra vez desde la primera, el padre cambia la `key`.
 */
export function CarruselFotos({
  fotos,
  alt,
  sizes,
  textos,
  ajuste = "contain",
  sinOptimizar = false,
  prioridad = false,
  alCargarPrimera,
  className,
}: {
  fotos: readonly Foto[];
  alt: string;
  sizes: string;
  textos: TextosCarrusel;
  /** "contain": la foto entera sobre fondo oscuro (visor); "cover": llena el marco. */
  ajuste?: "contain" | "cover";
  /** Para vistas previas locales (`blob:`), que no pasan por el optimizador de imágenes. */
  sinOptimizar?: boolean;
  prioridad?: boolean;
  alCargarPrimera?: (e: SyntheticEvent<HTMLImageElement>) => void;
  className?: string;
}) {
  const pista = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const total = fotos.length;

  const ir = (i: number) => {
    const el = pista.current;
    if (!el) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: Math.max(0, Math.min(total - 1, i)) * el.clientWidth, behavior: reducido ? "auto" : "smooth" });
  };

  return (
    <div className={cn("group/carrusel relative size-full", className)}>
      <div
        ref={pista}
        onScroll={(e) => setActual(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        className="flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {fotos.map((f, i) => (
          <div
            key={f.id}
            role={total > 1 ? "group" : undefined}
            aria-roledescription={total > 1 ? "diapositiva" : undefined}
            aria-label={total > 1 ? interpolar(textos.fotoDe, { n: i + 1, total }) : undefined}
            className="relative size-full shrink-0 snap-center snap-always"
          >
            <FotoSuave
              src={f.url}
              alt={total > 1 ? `${alt} (${interpolar(textos.fotoDe, { n: i + 1, total })})` : alt}
              fill
              sizes={sizes}
              unoptimized={sinOptimizar}
              // Aparece tras un toque, no en la primera carga: basta pedirla ya y antes que las demás (`priority` está
              // obsoleto en Next 16 y su `<link rel="preload">` no sirve a esas alturas).
              loading={prioridad && i === 0 ? "eager" : undefined}
              fetchPriority={prioridad && i === 0 ? "high" : undefined}
              className={ajuste === "contain" ? "object-contain" : "object-cover"}
              onLoad={i === 0 ? alCargarPrimera : undefined}
            />
          </div>
        ))}
      </div>

      {total > 1 && (
        <>
          <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white tabular-nums backdrop-blur-md">
            {actual + 1}/{total}
          </span>
          <BotonFlecha lado="izquierda" etiqueta={textos.anterior} oculto={actual === 0} alPulsar={() => ir(actual - 1)} />
          <BotonFlecha lado="derecha" etiqueta={textos.siguiente} oculto={actual === total - 1} alPulsar={() => ir(actual + 1)} />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {fotos.map((f, i) => (
              <span key={f.id} className={cn("size-1.5 rounded-full bg-white/50 shadow-sm transition-all duration-300", i === actual && "w-4 bg-white")} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function BotonFlecha({ lado, etiqueta, oculto, alPulsar }: { lado: "izquierda" | "derecha"; etiqueta: string; oculto: boolean; alPulsar: () => void }) {
  const Flecha = lado === "izquierda" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={alPulsar}
      aria-label={etiqueta}
      tabIndex={oculto ? -1 : 0}
      className={cn(
        "absolute top-1/2 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full bg-fondo/85 text-tinta shadow-md backdrop-blur-md transition-[opacity,scale] duration-200 ease-resorte hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex",
        lado === "izquierda" ? "left-3" : "right-3",
        "opacity-0 group-hover/carrusel:opacity-100 focus-visible:opacity-100",
        oculto && "pointer-events-none opacity-0!",
      )}
    >
      <Flecha aria-hidden className="size-5" strokeWidth={2.25} />
    </button>
  );
}
