"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, CalendarPlus } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import { botonVariantes } from "@/components/ui/boton";
import { ErrorCarga, Esqueleto, VacioConIcono } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { TarjetaOferta } from "@/features/ofertas/tarjeta-oferta";
import { useBuscarOfertas } from "@/features/ofertas/use-ofertas";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { cn } from "@/lib/utils";

type Textos = Diccionario["anfitriones"]["publico"];

/** Las próximas experiencias publicadas del anfitrión (la misma búsqueda de Explorar, filtrada por él). */
export function ExperienciasAnfitrion({ anfitrionId, esPropio, textos, textosTarjeta }: { anfitrionId: string; esPropio: boolean; textos: Textos; textosTarjeta: Diccionario["ofertas"]["tarjeta"] }) {
  const comun = useComun();
  const ruta = useRuta();
  const [pagina, setPagina] = useState(0);
  const ofertas = useBuscarOfertas({ anfitrion: anfitrionId, pagina });

  if (ofertas.isPending) {
    return (
      <div aria-busy className="grid gap-x-5 gap-y-10 pt-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Esqueleto key={i} className="aspect-[4/3] rounded-3xl" />
        ))}
      </div>
    );
  }
  if (ofertas.isError) {
    return <ErrorCarga mensaje={mensajeDeError(ofertas.error, comun.errorGenerico)} reintentar={() => ofertas.refetch()} textoReintentar={comun.reintentar} />;
  }
  if (ofertas.data.content.length === 0) {
    return esPropio ? (
      <VacioConIcono
        icono={<CalendarPlus />}
        titulo={textos.sinExperienciasPropio}
        texto={textos.sinExperienciasPropioAyuda}
        accion={
          <Link href={ruta("/anfitrion/ofertas/nueva")} className={cn(botonVariantes(), "mt-2")}>
            {textos.nuevaExperiencia}
          </Link>
        }
      />
    ) : (
      <VacioConIcono icono={<CalendarDays />} titulo={textos.sinExperiencias} texto={textos.sinExperienciasAyuda} />
    );
  }

  return (
    <>
      <div className="grid gap-x-5 gap-y-10 pt-6 sm:grid-cols-2 lg:grid-cols-3">
        {ofertas.data.content.map((o) => (
          <TarjetaOferta key={o.id} oferta={o} href={ruta(`/ofertas/${o.id}`)} textos={textosTarjeta} />
        ))}
      </div>
      <Paginacion pagina={pagina} totalPaginas={ofertas.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
    </>
  );
}
