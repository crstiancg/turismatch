"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Una fila que se desliza de costado (historias de lugares, lugares que conoce un anfitrión). Con el dedo o el
 * trackpad se desliza sola; con el mouse no hay cómo, así que aparecen flechas a los lados cuando queda más en esa
 * dirección, como en las historias de Instagram. Cada flecha avanza casi una pantalla de la fila.
 */
export function FilaDesplazable({
  textos,
  etiqueta,
  className,
  posicionFlechas = "top-1/2 -translate-y-1/2",
  children,
}: {
  textos: { anterior: string; siguiente: string };
  etiqueta?: string;
  /** Clases de la lista (`<ul>`): separación entre elementos y márgenes. */
  className?: string;
  /** Altura de las flechas: por defecto, al centro de la fila; conviene centrarlas en las fotos, no en los nombres. */
  posicionFlechas?: string;
  children: ReactNode;
}) {
  const pista = useRef<HTMLUListElement>(null);
  const [bordes, setBordes] = useState({ alInicio: true, alFinal: true });

  const medir = useCallback(() => {
    const el = pista.current;
    if (el) setBordes({ alInicio: el.scrollLeft <= 1, alFinal: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  }, []);

  // Al montarse y cada vez que cambia el ancho (la ventana, la columna) se vuelve a medir.
  useEffect(() => {
    const el = pista.current;
    if (!el) return;
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [medir]);

  const mover = (sentido: 1 | -1) => {
    const el = pista.current;
    if (!el) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: sentido * el.clientWidth * 0.8, behavior: reducido ? "auto" : "smooth" });
  };

  return (
    <div className="relative">
      <ul ref={pista} aria-label={etiqueta} onScroll={medir} className={cn("flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}>
        {children}
      </ul>
      <Flecha lado="izquierda" etiqueta={textos.anterior} oculta={bordes.alInicio} posicion={posicionFlechas} alPulsar={() => mover(-1)} />
      <Flecha lado="derecha" etiqueta={textos.siguiente} oculta={bordes.alFinal} posicion={posicionFlechas} alPulsar={() => mover(1)} />
    </div>
  );
}

function Flecha({ lado, etiqueta, oculta, posicion, alPulsar }: { lado: "izquierda" | "derecha"; etiqueta: string; oculta: boolean; posicion: string; alPulsar: () => void }) {
  const Icono = lado === "izquierda" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={alPulsar}
      aria-label={etiqueta}
      className={cn(
        // Solo con mouse: en una pantalla táctil la fila se desliza con el dedo.
        "absolute z-10 hidden size-8 items-center justify-center rounded-full bg-fondo/95 text-tinta shadow-md ring-1 ring-linea backdrop-blur-md transition-[opacity,visibility,scale] duration-200 ease-resorte hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500 pointer-fine:flex",
        lado === "izquierda" ? "left-1" : "right-1",
        posicion,
        // Invisible (no solo transparente): así tampoco se alcanza con Tab ni la anuncia un lector de pantalla.
        oculta && "invisible opacity-0",
      )}
    >
      <Icono aria-hidden className="size-4" strokeWidth={2.5} />
    </button>
  );
}
