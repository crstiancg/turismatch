"use client";

import { useState } from "react";
import { useComun } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { Boton } from "@/components/ui/boton";
import { ErrorCarga, Esqueleto } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { AvisosAgrupados, SinAvisos } from "./avisos-agrupados";
import { useAvisos, useMarcarAvisos } from "./use-avisos";

type Textos = Diccionario["avisos"];

function Contenido({ textos }: { textos: Textos }) {
  const comun = useComun();
  const [pagina, setPagina] = useState(0);
  const avisos = useAvisos(pagina);
  const marcar = useMarcarAvisos();

  const hayNoLeidos = avisos.data?.content.some((a) => !a.leida) ?? false;

  return (
    <div className="mx-auto max-w-2xl">
      <TituloPagina
        titulo={textos.titulo}
        accion={
          hayNoLeidos && (
            <Boton variante="fantasma" tamano="sm" cargando={marcar.todas.isPending} onClick={() => marcar.todas.mutate()}>
              {textos.marcarTodos}
            </Boton>
          )
        }
      />
      {avisos.isPending ? (
        <Esqueleto className="h-48" />
      ) : avisos.isError ? (
        <ErrorCarga mensaje={mensajeDeError(avisos.error, comun.errorGenerico)} reintentar={() => avisos.refetch()} textoReintentar={comun.reintentar} />
      ) : avisos.data.content.length === 0 ? (
        <SinAvisos textos={textos} className="py-16" />
      ) : (
        <>
          <div className="-mx-4">
            <AvisosAgrupados avisos={avisos.data.content} textos={textos} />
          </div>
          <Paginacion pagina={pagina} totalPaginas={avisos.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
        </>
      )}
    </div>
  );
}

export function ListaAvisos({ textos }: { textos: Textos }) {
  return (
    <Protegido>
      <Contenido textos={textos} />
    </Protegido>
  );
}
