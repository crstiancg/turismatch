"use client";

import Link from "next/link";
import { useNombresIdiomas } from "@/components/app/elegir-idiomas";
import { Avatar } from "@/components/ui/avatar";
import type { Esquemas } from "@/lib/api/cliente";
import { InsigniaVerificado } from "./insignia-verificado";

/** Una fila de anfitrión, sin recuadro: va dentro de una lista separada por líneas. */
export function TarjetaAnfitrion({ anfitrion, href, verificado }: { anfitrion: Esquemas["AnfitrionTarjeta"]; href: string; verificado: string }) {
  const nombresIdiomas = useNombresIdiomas();
  return (
    <Link href={href} className="group flex gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500">
      <Avatar nombre={anfitrion.nombre} fotoUrl={anfitrion.fotoUrl} tamano="ml" />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold group-hover:underline">{anfitrion.nombre}</h3>
          <InsigniaVerificado texto={verificado} />
        </div>
        <p className="mt-1 line-clamp-2 text-pretty text-tinta-suave">{anfitrion.presentacion}</p>
        <p className="mt-2 text-sm text-tinta-suave">{nombresIdiomas(anfitrion.idiomas)}</p>
      </div>
    </Link>
  );
}
