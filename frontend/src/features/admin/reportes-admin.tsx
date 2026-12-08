"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { useComun, useIdioma } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo } from "@/components/ui/campo";
import { Chip } from "@/components/ui/chip";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { Pestanas } from "@/components/ui/pestanas";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar, momento } from "@/lib/formato";
import { useReportes, useResolverReporte, type AccionModeracion, type EstadoReporte } from "./use-admin";

type Textos = Diccionario["admin"]["reportes"];

function Reporte({ r, textos }: { r: Esquemas["ReporteAdmin"]; textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const resolver = useResolverReporte();
  const [accion, setAccion] = useState<AccionModeracion | null>(null);
  const [nota, setNota] = useState("");
  const graves = accion === "SUSPENDER_CUENTA" || accion === "CANCELAR_OFERTA";

  return (
    <li className="flex flex-col gap-4 rounded-3xl border border-linea p-6">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tono="acento">{textos.tipos[r.tipo]}</Chip>
        <Chip tono="error">{textos.motivos[r.motivo]}</Chip>
        {r.reportesDelMismo > 1 && <Chip>{interpolar(textos.mismoObjetivo, { n: r.reportesDelMismo })}</Chip>}
        <span className="ml-auto text-sm text-tinta-suave">{momento(r.creadoEn, idioma)}</span>
      </div>
      <div className="flex items-start gap-4">
        {r.fotoUrl && (
          // La foto del contenido (una publicación), para decidir sin salir del panel. Abre en grande en otra pestaña.
          <a href={r.fotoUrl} target="_blank" rel="noreferrer" className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-superficie focus-visible:outline-2 focus-visible:outline-lago-500 sm:size-28">
            <Image src={r.fotoUrl} alt={textos.foto} fill sizes="112px" className="object-cover" />
          </a>
        )}
        <blockquote className="min-w-0 flex-1 rounded-2xl bg-black/[0.03] px-4 py-3 whitespace-pre-line text-pretty dark:bg-white/5">{r.contenido ?? textos.contenidoNoDisponible}</blockquote>
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-tinta-suave">{textos.responsable}</dt>
          <dd className="mt-1 flex items-center gap-2 font-medium">
            {r.responsable ? (
              <>
                <Avatar nombre={r.responsable.nombre} fotoUrl={r.responsable.fotoUrl} tamano="sm" />
                {r.responsable.nombre}
              </>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div>
          <dt className="text-tinta-suave">{textos.reportante}</dt>
          <dd className="mt-1 flex items-center gap-2 font-medium">
            <Avatar nombre={r.reportante.nombre} fotoUrl={r.reportante.fotoUrl} tamano="sm" />
            {r.reportante.nombre}
          </dd>
        </div>
        {r.detalle && (
          <div className="sm:col-span-2">
            <dt className="text-tinta-suave">{textos.detalle}</dt>
            <dd className="mt-1 text-pretty">{r.detalle}</dd>
          </div>
        )}
      </dl>
      {r.estado === "PENDIENTE" ? (
        <div className="flex flex-col gap-4 border-t border-linea pt-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{textos.queHacer}</legend>
            <div className="flex flex-wrap gap-2">
              {r.accionesPosibles.map((a) => (
                <label key={a} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-linea px-4 text-sm has-checked:border-lago-500 has-checked:bg-lago-50 dark:has-checked:bg-lago-500/15">
                  <input type="radio" name={`accion-${r.id}`} checked={accion === a} onChange={() => setAccion(a)} className="accent-lago-500" />
                  {textos.acciones[a]}
                </label>
              ))}
            </div>
          </fieldset>
          {accion && (
            <Campo id={`nota-${r.id}`} etiqueta={textos.nota} ayuda={graves ? textos.notaVisible : textos.notaInterna}>
              <AreaTexto id={`nota-${r.id}`} maxLength={500} value={nota} onChange={(e) => setNota(e.target.value)} className="min-h-20" />
            </Campo>
          )}
          <Boton
            className="self-start"
            variante={graves ? "peligro" : "primario"}
            disabled={!accion}
            cargando={resolver.isPending}
            onClick={() =>
              accion &&
              resolver.mutate(
                { id: r.id, accion, nota: nota.trim() || undefined },
                { onSuccess: () => toast.success(textos.resuelto), onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) },
              )
            }
          >
            {textos.resolver}
          </Boton>
        </div>
      ) : (
        <p className="border-t border-linea pt-4 text-sm text-tinta-suave">
          {r.accion && textos.acciones[r.accion]}
          {r.notaAdmin && ` · ${r.notaAdmin}`}
          {r.resueltoEn && ` · ${momento(r.resueltoEn, idioma)}`}
        </p>
      )}
    </li>
  );
}

export function ReportesAdmin({ textos }: { textos: Textos }) {
  const comun = useComun();
  const [estado, setEstado] = useState<EstadoReporte>("PENDIENTE");
  const [pagina, setPagina] = useState(0);
  const lista = useReportes(estado, pagina);

  return (
    <>
      <Pestanas
        etiqueta={textos.titulo}
        idPanel="panel-reportes"
        valor={estado}
        alCambiar={(e) => {
          setEstado(e);
          setPagina(0);
        }}
        opciones={(["PENDIENTE", "RESUELTO", "DESCARTADO"] as const).map((e) => ({ valor: e, texto: textos.pestanas[e] }))}
      />
      <div id="panel-reportes" role="tabpanel">
        {lista.isPending ? (
          <Esqueleto className="h-64" />
        ) : lista.isError ? (
          <ErrorCarga mensaje={mensajeDeError(lista.error, comun.errorGenerico)} reintentar={() => lista.refetch()} textoReintentar={comun.reintentar} />
        ) : lista.data.content.length === 0 ? (
          <Vacio titulo={estado === "PENDIENTE" ? textos.vacioPendientes : textos.vacio} />
        ) : (
          <>
            <ul className="flex flex-col gap-6">
              {lista.data.content.map((r) => (
                <Reporte key={r.id} r={r} textos={textos} />
              ))}
            </ul>
            <Paginacion pagina={pagina} totalPaginas={lista.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
          </>
        )}
      </div>
    </>
  );
}
