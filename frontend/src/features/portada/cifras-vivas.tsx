"use client";

import { useEffect, useRef, useState } from "react";
import { useAnfitriones } from "@/features/anfitriones/use-anfitriones";
import { useBuscarLugares } from "@/features/lugares/use-lugares";
import { useBuscarOfertas } from "@/features/ofertas/use-ofertas";
import type { Diccionario } from "@/i18n/diccionarios";
import { useMovimientoReducido } from "@/lib/movimiento";
import { cn } from "@/lib/utils";

type Textos = Diccionario["portada"]["confianza"]["cifras"];

/**
 * Tres números en vivo (anfitriones verificados, lugares y salidas próximas) que cuentan desde cero al aparecer en
 * pantalla. Las consultas son las mismas que usan otras partes de la portada, así que no piden nada de más.
 */
export function CifrasVivas({ textos }: { textos: Textos }) {
  const anfitriones = useAnfitriones(undefined).data?.totalElements;
  const lugares = useBuscarLugares({ pagina: 0 }).data?.totalElements;
  const salidas = useBuscarOfertas({ pagina: 0, tamano: 3 }).data?.totalElements;
  const cifras = [
    { valor: anfitriones, texto: textos.anfitriones, color: "text-inti-400" },
    { valor: lugares, texto: textos.lugares, color: "text-acento-300" },
    { valor: salidas, texto: textos.salidas, color: "text-turquesa-400" },
  ];
  return (
    <dl className="grid grid-cols-3 gap-4 border-y border-white/15 py-8 sm:gap-8">
      {cifras.map((c) => (
        // El número va arriba a la vista, pero después del rótulo en el HTML (`dt` antes que `dd`).
        <div key={c.texto} className="flex flex-col-reverse justify-end gap-2">
          <dt className="text-sm font-semibold text-pretty text-white/70 sm:text-base">{c.texto}</dt>
          <dd className={cn("text-[clamp(2.75rem,9vw,5.5rem)] leading-none font-black tabular-nums tracking-[-0.05em] font-stretch-[125%]", c.color)}>
            {c.valor === undefined ? <span className="inline-block h-[0.8em] w-[1.2em] animate-pulse rounded-lg bg-white/10" /> : <Contador hasta={c.valor} />}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Cuenta de 0 al valor en algo más de un segundo, la primera vez que se ve. Con movimiento reducido, muestra el valor. */
function Contador({ hasta }: { hasta: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [valor, setValor] = useState(0);
  const reducido = useMovimientoReducido();

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || reducido) return;
    let cuadro = 0;
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada?.isIntersecting) return;
      observador.disconnect();
      const inicio = performance.now();
      const paso = (ahora: number) => {
        const t = Math.min(1, (ahora - inicio) / 1300);
        setValor(Math.round(hasta * (1 - (1 - t) ** 3)));
        if (t < 1) cuadro = requestAnimationFrame(paso);
      };
      cuadro = requestAnimationFrame(paso);
    });
    observador.observe(elemento);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(cuadro);
    };
  }, [hasta, reducido]);

  return (
    <span ref={ref}>
      <span aria-hidden>{reducido ? hasta : valor}</span>
      <span className="sr-only">{hasta}</span>
    </span>
  );
}
