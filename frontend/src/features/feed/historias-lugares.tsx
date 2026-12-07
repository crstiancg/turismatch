"use client";

import Image from "next/image";
import Link from "next/link";
import { Mountain } from "lucide-react";
import { useRuta } from "@/components/app/contexto";
import { useLugaresDelMapa } from "@/features/lugares/use-lugares";

/**
 * Los lugares como "historias": el gesto más reconocible de una red social, con un anillo sólido
 * del azul de la marca (sin degradados).
 */
export function HistoriasLugares({ etiqueta }: { etiqueta: string }) {
  const ruta = useRuta();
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
    <nav aria-label={etiqueta} className="relative">
      <ul className="flex snap-x scroll-px-4 gap-5 overflow-x-auto px-4 pt-2 pb-3 sm:scroll-px-0 [scrollbar-width:none] sm:px-0 [&::-webkit-scrollbar]:hidden">
        {data.map((l) => (
          <li key={l.id} className="snap-start">
            <Link href={ruta(`/lugares/${l.slug}`)} className="group flex w-[4.5rem] flex-col items-center gap-1.5 focus-visible:outline-none">
              <span className="relative block size-16 overflow-hidden rounded-full bg-superficie ring-2 ring-lago-500 ring-offset-2 ring-offset-fondo transition-transform group-hover:scale-105 group-focus-visible:ring-tinta motion-reduce:transition-none">
                {l.fotoUrl ? (
                  <Image src={l.fotoUrl} alt="" fill sizes="64px" className="object-cover" />
                ) : (
                  <Mountain aria-hidden className="absolute inset-0 m-auto size-6 text-tinta-suave" />
                )}
              </span>
              <span className="mt-1 w-full truncate text-center text-xs text-tinta">{nombreCorto(l.nombre)}</span>
            </Link>
          </li>
        ))}
      </ul>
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
