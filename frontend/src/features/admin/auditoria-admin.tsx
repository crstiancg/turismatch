"use client";

import { useState } from "react";
import { useComun, useIdioma } from "@/components/app/contexto";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { momento, textoDe } from "@/lib/formato";
import { useAuditoria } from "./use-admin";

type Textos = Diccionario["admin"]["auditoria"];

export function AuditoriaAdmin({ textos, sistema }: { textos: Textos; sistema: string }) {
  const comun = useComun();
  const idioma = useIdioma();
  const [pagina, setPagina] = useState(0);
  const lista = useAuditoria(pagina);

  if (lista.isPending) return <Esqueleto className="h-96" />;
  if (lista.isError) return <ErrorCarga mensaje={mensajeDeError(lista.error, comun.errorGenerico)} reintentar={() => lista.refetch()} textoReintentar={comun.reintentar} />;
  if (lista.data.content.length === 0) return <Vacio titulo={textos.vacio} />;

  return (
    <>
      <div className="overflow-x-auto rounded-3xl border border-linea">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{textos.titulo}</caption>
          <thead className="border-b border-linea text-tinta-suave">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">{textos.fecha}</th>
              <th scope="col" className="px-5 py-3 font-medium">{textos.quien}</th>
              <th scope="col" className="px-5 py-3 font-medium">{textos.accion}</th>
              <th scope="col" className="px-5 py-3 font-medium">{textos.detalle}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linea">
            {lista.data.content.map((a) => (
              <tr key={a.id}>
                <td className="px-5 py-3 whitespace-nowrap text-tinta-suave">{momento(a.fecha, idioma)}</td>
                <td className="px-5 py-3 whitespace-nowrap">{a.actor?.nombre ?? sistema}</td>
                <td className="px-5 py-3">{textoDe(a.accion, textos.acciones)}</td>
                <td className="max-w-md px-5 py-3 text-tinta-suave">
                  {a.detalle ?? "—"}
                  <span className="block text-xs">
                    {a.objetivoTipo} · <code className="font-mono">{a.objetivoId.slice(0, 8)}</code>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Paginacion pagina={pagina} totalPaginas={lista.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
    </>
  );
}
