"use client";

import { useState } from "react";
import Link from "next/link";
import { useComun, useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { botonVariantes } from "@/components/ui/boton";
import { ErrorCarga, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { Rejilla, RejillaCargando } from "@/components/ui/rejilla";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { Icono } from "@/components/ui/iconos";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { TarjetaOferta } from "./tarjeta-oferta";
import { useMisOfertas } from "./use-ofertas";

type Textos = Diccionario["ofertas"];

function Contenido({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const [pagina, setPagina] = useState(0);
  const ofertas = useMisOfertas(pagina);
  const nueva = (
    <Link href={ruta("/anfitrion/ofertas/nueva")} className={botonVariantes()}>
      <Icono nombre="nuevaSalida" aria-hidden className="size-4" />
      {textos.mias.nueva}
    </Link>
  );

  return (
    <>
      <TituloPagina titulo={textos.mias.titulo} subtitulo={textos.mias.subtitulo} accion={nueva} />
      {ofertas.isPending ? (
        <RejillaCargando />
      ) : ofertas.isError ? (
        <ErrorCarga mensaje={mensajeDeError(ofertas.error, comun.errorGenerico)} reintentar={() => ofertas.refetch()} textoReintentar={comun.reintentar} />
      ) : ofertas.data.content.length === 0 ? (
        <Vacio titulo={textos.mias.vacio} texto={textos.mias.vacioAyuda} accion={nueva} />
      ) : (
        <>
          <Rejilla>
            {ofertas.data.content.map((o) => (
              <TarjetaOferta key={o.id} oferta={o} href={ruta(`/anfitrion/ofertas/${o.id}`)} textos={textos.tarjeta} />
            ))}
          </Rejilla>
          <Paginacion pagina={pagina} totalPaginas={ofertas.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
        </>
      )}
    </>
  );
}

export function MisOfertas({ textos }: { textos: Textos }) {
  return (
    <Protegido rol="ANFITRION">
      <Contenido textos={textos} />
    </Protegido>
  );
}

export function NuevaOferta({ textos, children }: { textos: Textos; children: React.ReactNode }) {
  return (
    <Protegido rol="ANFITRION">
      <div className="mx-auto max-w-3xl">
        <TituloPagina titulo={textos.formulario.tituloNueva} subtitulo={textos.formulario.subtituloNueva} />
        {children}
      </div>
    </Protegido>
  );
}
