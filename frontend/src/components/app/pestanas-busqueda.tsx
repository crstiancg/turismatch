"use client";

import Link from "next/link";
import { useRuta } from "@/components/app/contexto";
import { cn } from "@/lib/utils";

/**
 * «Salidas · Anfitriones» arriba de la búsqueda (a donde lleva la lupa). Son enlaces, no pestañas de un mismo panel:
 * cada una es su página, con su URL y sus filtros. Solo en el celular: en escritorio la barra lateral ya lleva a las dos.
 */
export function PestanasBusqueda({ activa, textos }: { activa: "salidas" | "anfitriones"; textos: { etiqueta: string; salidas: string; anfitriones: string } }) {
  const ruta = useRuta();
  const enlaces = [
    { clave: "salidas", href: ruta("/ofertas"), texto: textos.salidas },
    { clave: "anfitriones", href: ruta("/anfitriones"), texto: textos.anfitriones },
  ] as const;
  return (
    <nav aria-label={textos.etiqueta} className="mb-8 flex gap-1 border-b border-linea lg:hidden">
      {enlaces.map((e) => (
        <Link
          key={e.clave}
          href={e.href}
          aria-current={activa === e.clave ? "page" : undefined}
          className={cn(
            "-mb-px inline-flex min-h-11 items-center border-b-2 px-4 text-base transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lago-500",
            activa === e.clave ? "border-violeta-500 font-semibold text-tinta dark:border-inti-400" : "border-transparent text-tinta-suave hover:text-tinta",
          )}
        >
          {e.texto}
        </Link>
      ))}
    </nav>
  );
}
