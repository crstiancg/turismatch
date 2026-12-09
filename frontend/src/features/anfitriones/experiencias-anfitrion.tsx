"use client";

import Link from "next/link";
import { useState } from "react";
import { useComun, useRuta } from "@/components/app/contexto";
import { botonVariantes } from "@/components/ui/boton";
import { ErrorCarga, VacioConIcono } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { Icono } from "@/components/ui/iconos";
import { InsigniaMosaico, MosaicoSalida, RejillaMosaicos } from "@/features/ofertas/mosaico-salida";
import { useBuscarOfertas } from "@/features/ofertas/use-ofertas";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { cn } from "@/lib/utils";

type Textos = Diccionario["anfitriones"]["publico"];

/** "3 cupos libres", "Queda 1 cupo" o "Sin cupos". */
function textoCupos(n: number, t: Diccionario["ofertas"]["tarjeta"]) {
  return n === 0 ? t.agotada : n === 1 ? t.unCupo : interpolar(t.cupos, { n });
}

/** Las próximas experiencias publicadas del anfitrión (la misma búsqueda de Explorar, filtrada por él). */
export function ExperienciasAnfitrion({ anfitrionId, esPropio, textos, textosTarjeta }: { anfitrionId: string; esPropio: boolean; textos: Textos; textosTarjeta: Diccionario["ofertas"]["tarjeta"] }) {
  const comun = useComun();
  const ruta = useRuta();
  const [pagina, setPagina] = useState(0);
  const ofertas = useBuscarOfertas({ anfitrion: anfitrionId, pagina });

  if (ofertas.isPending) return <RejillaMosaicos cargando />;
  if (ofertas.isError) {
    return <ErrorCarga mensaje={mensajeDeError(ofertas.error, comun.errorGenerico)} reintentar={() => ofertas.refetch()} textoReintentar={comun.reintentar} />;
  }
  if (ofertas.data.content.length === 0) {
    return esPropio ? (
      <VacioConIcono
        icono={<Icono nombre="nuevaSalida" />}
        titulo={textos.sinExperienciasPropio}
        texto={textos.sinExperienciasPropioAyuda}
        accion={
          <Link href={ruta("/anfitrion/ofertas/nueva")} className={cn(botonVariantes(), "mt-2")}>
            {textos.nuevaExperiencia}
          </Link>
        }
      />
    ) : (
      <VacioConIcono icono={<Icono nombre="fecha" />} titulo={textos.sinExperiencias} texto={textos.sinExperienciasAyuda} />
    );
  }

  return (
    <>
      <RejillaMosaicos>
        {ofertas.data.content.map((o) => {
          const cupos = textoCupos(o.cuposDisponibles, textosTarjeta);
          return (
            <MosaicoSalida
              key={o.id}
              href={ruta(`/ofertas/${o.id}`)}
              titulo={o.titulo}
              lugar={o.lugar.nombre}
              fotoUrl={o.fotoUrl}
              inicio={o.inicio}
              zonaHoraria={o.lugar.zonaHoraria}
              detalle={cupos}
              apagada={o.cuposDisponibles === 0}
              insignia={<InsigniaMosaico icono={<Icono nombre="grupo" aria-hidden />} corto={String(o.cuposDisponibles)} largo={cupos} tono={o.cuposDisponibles === 0 ? "acento" : "oscuro"} />}
            />
          );
        })}
      </RejillaMosaicos>
      <Paginacion pagina={pagina} totalPaginas={ofertas.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
    </>
  );
}
