"use client";

import { useState } from "react";
import { useComun, useIdioma } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { Estrellas } from "@/components/ui/estrellas";
import { Paginacion } from "@/components/ui/paginacion";
import { BotonReportar } from "@/features/moderacion/boton-reportar";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { fecha, interpolar } from "@/lib/formato";
import { useResenasDe, useResumenResenas } from "./use-resenas";

type Textos = Diccionario["resenas"];

export function ResumenEstrellas({ anfitrionId, textos }: { anfitrionId: string; textos: Textos }) {
  const resumen = useResumenResenas(anfitrionId);
  if (!resumen.data) return null;
  if (resumen.data.total === 0) return <span className="text-sm text-tinta-suave">{textos.nuevo}</span>;
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <Estrellas valor={resumen.data.promedio} etiqueta={interpolar(textos.promedio, { n: resumen.data.promedio })} />
      <span className="font-medium">{resumen.data.promedio.toFixed(1)}</span>
      <span className="text-tinta-suave">{interpolar(resumen.data.total === 1 ? textos.unaResena : textos.nResenas, { n: resumen.data.total })}</span>
    </span>
  );
}

export function ListaResenas({ anfitrionId, textos, textosReportes }: { anfitrionId: string; textos: Textos; textosReportes: Diccionario["reportes"] }) {
  const comun = useComun();
  const idioma = useIdioma();
  const [pagina, setPagina] = useState(0);
  const resenas = useResenasDe(anfitrionId, pagina);

  if (resenas.isPending) return <Esqueleto className="h-32" />;
  if (resenas.isError) return <ErrorCarga mensaje={mensajeDeError(resenas.error, comun.errorGenerico)} reintentar={() => resenas.refetch()} textoReintentar={comun.reintentar} />;
  if (resenas.data.content.length === 0) return <Vacio titulo={textos.sinResenas} texto={textos.sinResenasAyuda} />;

  return (
    <>
      <ul className="flex flex-col divide-y divide-linea">
        {resenas.data.content.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 py-6 first:pt-0">
            <div className="flex items-center gap-3">
              <Avatar nombre={r.autor.nombre} fotoUrl={r.autor.fotoUrl} tamano="sm" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{r.autor.nombre}</p>
                <p className="text-xs text-tinta-suave">
                  {r.ofertaTitulo} · {fecha(r.creadaEn, idioma)}
                </p>
              </div>
              <BotonReportar tipo="RESENA" objetivoId={r.id} textos={textosReportes} compacto />
            </div>
            <Estrellas valor={r.estrellas} etiqueta={interpolar(textos.estrellas, { n: r.estrellas })} />
            {r.texto && <p className="leading-relaxed text-pretty">{r.texto}</p>}
          </li>
        ))}
      </ul>
      <Paginacion pagina={pagina} totalPaginas={resenas.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
    </>
  );
}
