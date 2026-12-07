"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { Boton } from "@/components/ui/boton";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { momento } from "@/lib/formato";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { destinoDeAviso, textoDeAviso, type Aviso } from "./avisos";
import { useAvisos, useMarcarAvisos } from "./use-avisos";

type Textos = Diccionario["avisos"];

function Contenido({ textos }: { textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const router = useRouter();
  const cuentaId = useSesion((s) => s.cuenta?.id ?? "");
  const [pagina, setPagina] = useState(0);
  const avisos = useAvisos(pagina);
  const marcar = useMarcarAvisos();

  const abrir = (a: Aviso) => {
    if (!a.leida) marcar.una.mutate(a.id);
    router.push(ruta(destinoDeAviso(a, cuentaId)));
  };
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
        <Vacio titulo={textos.vacio} texto={textos.vacioAyuda} />
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-linea border-y border-linea">
            {avisos.data.content.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => abrir(a)} className={cn("flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-black/[0.03] dark:hover:bg-white/5", !a.leida && "bg-lago-50/60 dark:bg-lago-500/10")}>
                  <span aria-hidden className={cn("mt-2 size-2 shrink-0 rounded-full", a.leida ? "bg-transparent" : "bg-lago-500")} />
                  <span className="flex-1">
                    <span className={cn("block text-pretty", !a.leida && "font-medium")}>{textoDeAviso(a, textos.tipos)}</span>
                    <span className="mt-0.5 block text-sm text-tinta-suave">
                      {momento(a.creadaEn, idioma)}
                      {!a.leida && <span className="sr-only">, {textos.noLeido}</span>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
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
