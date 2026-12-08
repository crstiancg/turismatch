"use client";

import Image from "next/image";
import Link from "next/link";
import { Mountain } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import { FilaDesplazable } from "@/components/ui/fila-desplazable";
import { useLugaresDelMapa } from "@/features/lugares/use-lugares";

/**
 * Los lugares como "historias": el gesto más reconocible de una red social, con un anillo sólido
 * del azul de la marca (sin degradados).
 */
export function HistoriasLugares({ etiqueta }: { etiqueta: string }) {
  const ruta = useRuta();
  const comun = useComun();
  const { data, isPending } = useLugaresDelMapa();

  if (isPending) {
    return (
      <div aria-hidden className="flex gap-4 overflow-hidden px-4 py-3 sm:px-0">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="flex w-[4.5rem] shrink-0 flex-col items-center gap-2">
            <div className="size-[4.5rem] animate-pulse rounded-full bg-linea" />
            <div className="h-3 w-12 animate-pulse rounded bg-linea" />
          </div>
        ))}
      </div>
    );
  }
  if (!data?.length) return null;

  return (
    <nav aria-label={etiqueta}>
      {/* Las flechas quedan a la altura del centro de los círculos (pt-2 + 32 px), no de los nombres. */}
      <FilaDesplazable
        textos={{ anterior: comun.verAnteriores, siguiente: comun.verMas }}
        className="snap-x scroll-px-4 gap-5 px-4 pt-2 pb-3 sm:scroll-px-0 sm:px-0"
        posicionFlechas="top-6"
      >
        {data.map((l, i) => (
          // Entran en cascada una sola vez: el único momento orquestado del inicio.
          <li key={l.id} className="animate-aparecer snap-start" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
            <Link href={ruta(`/lugares/${l.slug}`)} className="group flex w-[4.5rem] flex-col items-center gap-1.5 focus-visible:outline-none">
              <span className="relative block size-16 overflow-hidden rounded-full bg-superficie ring-[2.5px] ring-lago-500 ring-offset-[3px] ring-offset-fondo transition-shadow duration-300 group-hover:ring-acento-500 group-focus-visible:ring-tinta dark:ring-lago-400">
                {l.fotoUrl ? (
                  <Image src={l.fotoUrl} alt="" fill sizes="64px" className="object-cover transition-transform duration-500 ease-salida group-hover:scale-115" />
                ) : (
                  <Mountain aria-hidden className="absolute inset-0 m-auto size-6 text-tinta-suave" />
                )}
              </span>
              <span className="mt-1 w-full truncate text-center text-xs font-medium text-tinta">{nombreCorto(l.nombre)}</span>
            </Link>
          </li>
        ))}
      </FilaDesplazable>
    </nav>
  );
}

/** "Islas flotantes de los Uros" → "Uros"; "Juli, la pequeña Roma de América" → "Juli". */
function nombreCorto(nombre: string): string {
  const antesDeComa = nombre.split(",")[0];
  const sinParentesis = antesDeComa.replace(/\s*\(.*\)/, "");
  const palabras = sinParentesis.replace(/^(Islas? flotantes de los |Isla |Chullpas de |Mirador |Buque museo |Templo de la )/i, "");
  return palabras.length > 2 ? palabras : sinParentesis;
}
