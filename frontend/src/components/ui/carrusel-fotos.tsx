"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type FotoCarrusel = { id: string; url: string; alt: string; credito?: string | null };
type Textos = { anterior: string; siguiente: string; posicion: (n: number, total: number) => string };

/**
 * Fotos a pantalla completa que se deslizan con el dedo (scroll-snap) o con flechas en escritorio.
 * `children` va encima de las fotos (por ejemplo, el título del lugar) y no bloquea el deslizamiento.
 */
export function CarruselFotos({ fotos, sizes, textos, className, children, vacio }: { fotos: FotoCarrusel[]; sizes: string; textos: Textos; className?: string; children?: ReactNode; vacio?: ReactNode }) {
  const pista = useRef<HTMLUListElement>(null);
  const [actual, setActual] = useState(0);
  const total = fotos.length;

  const ir = (i: number) => {
    const nodo = pista.current;
    if (nodo) nodo.scrollTo({ left: i * nodo.clientWidth, behavior: "smooth" });
  };
  const alDeslizar = () => {
    const nodo = pista.current;
    if (nodo) setActual(Math.round(nodo.scrollLeft / Math.max(nodo.clientWidth, 1)));
  };
  const foto = fotos[actual];

  return (
    <figure className="flex flex-col gap-2">
      <div className={cn("relative overflow-hidden bg-lago-50 dark:bg-white/5", className)}>
        {total === 0 ? (
          vacio
        ) : (
          <ul ref={pista} onScroll={alDeslizar} className="flex size-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {fotos.map((f, i) => (
              <li key={f.id} className="relative size-full shrink-0 snap-center" aria-label={textos.posicion(i + 1, total)}>
                <Image src={f.url} alt={f.alt} fill sizes={sizes} priority={i === 0} className="object-cover" />
              </li>
            ))}
          </ul>
        )}
        <div className="pointer-events-none absolute inset-0">{children}</div>
        {total > 1 && (
          <>
            <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white tabular-nums backdrop-blur-md">
              {actual + 1}/{total}
            </span>
            <BotonFlecha lado="izq" etiqueta={textos.anterior} oculto={actual === 0} alPulsar={() => ir(actual - 1)} />
            <BotonFlecha lado="der" etiqueta={textos.siguiente} oculto={actual === total - 1} alPulsar={() => ir(actual + 1)} />
          </>
        )}
      </div>
      {foto?.credito && <figcaption className="px-4 text-xs text-tinta-suave sm:px-0">{foto.credito}</figcaption>}
    </figure>
  );
}

function BotonFlecha({ lado, etiqueta, oculto, alPulsar }: { lado: "izq" | "der"; etiqueta: string; oculto: boolean; alPulsar: () => void }) {
  if (oculto) return null;
  const Icono = lado === "izq" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={alPulsar}
      aria-label={etiqueta}
      className={cn(
        "absolute top-1/2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-tinta shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-lago-500 sm:inline-flex",
        lado === "izq" ? "left-3" : "right-3",
      )}
    >
      <Icono aria-hidden className="size-5" />
    </button>
  );
}
