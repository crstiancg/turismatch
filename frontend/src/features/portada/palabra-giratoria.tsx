"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMovimientoReducido } from "@/lib/movimiento";
import { cn } from "@/lib/utils";

type Palabra = { texto: string; clase: string };

const CADA_MS = 2600;

/**
 * La palabra del titular que va cambiando (Cusco, el Titicaca, la Amazonía…), cada una en el color de su región.
 * La etiqueta mide el ancho de la palabra siguiente y lo anima, para que el cambio no salte. Es decorativa: el titular
 * completo está en texto para lectores de pantalla. Con movimiento reducido se queda en la primera.
 */
export function PalabraGiratoria({ palabras }: { palabras: readonly Palabra[] }) {
  const [actual, setActual] = useState(0);
  const [ancho, setAncho] = useState<number>();
  const medidas = useRef<(HTMLSpanElement | null)[]>([]);
  const reducido = useMovimientoReducido();

  useEffect(() => {
    if (reducido) return;
    const t = window.setInterval(() => setActual((n) => (n + 1) % palabras.length), CADA_MS);
    return () => window.clearInterval(t);
  }, [palabras.length, reducido]);

  // Medir antes de pintar: si no, la etiqueta se vería un instante con el ancho de la palabra anterior.
  useLayoutEffect(() => {
    const medir = () => setAncho(medidas.current[actual]?.offsetWidth);
    medir();
    // Las fuentes pueden llegar después del primer pintado y cambiar el ancho.
    void document.fonts?.ready.then(medir);
  }, [actual]);

  const palabra = palabras[actual];
  return (
    <span className="relative inline-flex max-w-full">
      <span aria-hidden className="invisible absolute top-0 left-0 flex whitespace-nowrap">
        {palabras.map((p, i) => (
          <span key={p.texto} ref={(e) => {
              medidas.current[i] = e;
            }} className="px-[0.2em]">
            {p.texto}
          </span>
        ))}
      </span>
      <span
        className={cn(
          "inline-flex overflow-hidden rounded-[0.24em] px-[0.2em] pb-[0.06em] whitespace-nowrap transition-[width,background-color,color] duration-500 ease-salida",
          palabra.clase,
        )}
        style={{ width: ancho }}
      >
        <span key={palabra.texto} className="inline-block animate-entrar-palabra">
          {palabra.texto}
        </span>
      </span>
    </span>
  );
}
