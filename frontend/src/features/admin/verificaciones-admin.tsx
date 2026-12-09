"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useComun, useIdioma } from "@/components/app/contexto";
import { useNombresIdiomas } from "@/components/app/elegir-idiomas";
import { Avatar } from "@/components/ui/avatar";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo } from "@/components/ui/campo";
import { Chip } from "@/components/ui/chip";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { Pestanas } from "@/components/ui/pestanas";
import { ChipsCategorias } from "@/features/categorias/chips-categorias";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { fechaCalendario, interpolar, momento } from "@/lib/formato";
import { REGIONES_PERU } from "@/lib/origen";
import { useAccionesVerificacion, useDocumento, useVerificaciones, type EstadoVerificacion } from "./use-admin";

type Textos = Diccionario["admin"]["verificaciones"];

/** Documento privado: se pide solo al pulsar "Ver" (cada vista queda en la auditoría). */
function Documento({ id, tipo, etiqueta, textos }: { id: string; tipo: "dni" | "selfie"; etiqueta: string; textos: Textos }) {
  const [ver, setVer] = useState(false);
  const doc = useDocumento(id, tipo, ver);
  const url = useMemo(() => (doc.data ? URL.createObjectURL(doc.data) : null), [doc.data]);
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  return (
    <figure className="flex flex-col gap-2">
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-linea bg-black/[0.03] dark:bg-white/5">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob privado descargado con el token; no pasa por el optimizador
          <img src={url} alt={etiqueta} className="size-full object-contain" />
        ) : doc.isError ? (
          <span className="px-4 text-center text-sm text-tinta-suave">{textos.documentoNoDisponible}</span>
        ) : (
          <Boton variante="secundario" tamano="sm" cargando={doc.isFetching} onClick={() => setVer(true)}>
            {textos.ver}
          </Boton>
        )}
      </div>
      <figcaption className="text-sm text-tinta-suave">{etiqueta}</figcaption>
    </figure>
  );
}

/** Lo que llenó en "Cuéntanos de ti", para cotejarlo con las fotos del documento. */
function DatosPersonales({ datos: d, textos }: { datos?: Esquemas["DatosSolicitante"]; textos: Textos }) {
  const idioma = useIdioma();
  if (!d) return <p className="text-sm text-tinta-suave">{textos.sinDatos}</p>;
  const region = REGIONES_PERU.find((r) => r.slug === d.region)?.nombre ?? d.region;
  const filas: [string, string][] = [
    [textos.nombreCompleto, `${d.nombres} ${d.apellidos}`],
    [textos.documento, `${textos.tipos[d.tipoDocumento]} ${d.numeroDocumento}`],
    [textos.nacimiento, `${fechaCalendario(d.fechaNacimiento, idioma)} (${interpolar(textos.edad, { n: d.edad })})`],
    [textos.celular, d.celular],
    [textos.viveEn, `${d.ciudad}, ${region}`],
  ];
  return (
    <section aria-label={textos.datos} className="rounded-2xl bg-black/[0.03] p-4 dark:bg-white/5">
      <h3 className="mb-3 text-sm font-semibold">{textos.datos}</h3>
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="text-tinta-suave">{etiqueta}</dt>
            <dd className="font-medium break-words">{valor}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Tarjeta({ v, textos }: { v: Esquemas["VerificacionAdmin"]; textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const nombresIdiomas = useNombresIdiomas();
  const { aprobar, rechazar } = useAccionesVerificacion();
  const [observacion, setObservacion] = useState("");
  const [rechazando, setRechazando] = useState(false);
  const alError = (e: unknown) => toast.error(mensajeDeError(e, comun.errorGenerico));

  return (
    <li className="flex flex-col gap-5 rounded-3xl border border-linea p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Avatar nombre={v.persona.nombre} fotoUrl={v.persona.fotoUrl} />
        <div className="flex-1">
          <p className="font-semibold">{v.persona.nombre}</p>
          <p className="text-sm text-tinta-suave">
            {v.email} · {momento(v.enviadaEn, idioma)}
          </p>
        </div>
        {v.estado !== "PENDIENTE" && <Chip tono={v.estado === "APROBADA" ? "exito" : "error"}>{textos.estados[v.estado]}</Chip>}
      </div>
      {v.documentosDisponibles ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Documento id={v.id} tipo="dni" etiqueta={textos.dni} textos={textos} />
          <Documento id={v.id} tipo="selfie" etiqueta={textos.selfie} textos={textos} />
        </div>
      ) : (
        <p className="text-sm text-tinta-suave">{textos.documentosBorrados}</p>
      )}
      <DatosPersonales datos={v.datos} textos={textos} />
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        {v.categorias.length > 0 && (
          <div className="sm:col-span-2">
            <dt className="mb-2 font-medium">{textos.categorias}</dt>
            <dd>
              <ChipsCategorias codigos={v.categorias} etiqueta={textos.categorias} />
            </dd>
          </div>
        )}
        <div>
          <dt className="font-medium">{textos.motivo}</dt>
          <dd className="mt-1 whitespace-pre-line text-pretty text-tinta-suave">{v.motivo}</dd>
        </div>
        <div>
          <dt className="font-medium">{textos.presentacion}</dt>
          <dd className="mt-1 whitespace-pre-line text-pretty text-tinta-suave">{v.presentacion}</dd>
        </div>
        <div>
          <dt className="font-medium">{textos.idiomas}</dt>
          <dd className="mt-1 text-tinta-suave">{nombresIdiomas(v.idiomas)}</dd>
        </div>
        {v.observacion && (
          <div>
            <dt className="font-medium">{textos.observacion}</dt>
            <dd className="mt-1 text-tinta-suave">{v.observacion}</dd>
          </div>
        )}
      </dl>
      {v.estado === "PENDIENTE" &&
        (rechazando ? (
          <div className="flex flex-col gap-3">
            <Campo id={`obs-${v.id}`} etiqueta={textos.observacion} ayuda={textos.observacionAyuda}>
              <AreaTexto id={`obs-${v.id}`} maxLength={500} value={observacion} onChange={(e) => setObservacion(e.target.value)} className="min-h-20" />
            </Campo>
            <div className="flex gap-2">
              <Boton variante="peligro" disabled={!observacion.trim()} cargando={rechazar.isPending} onClick={() => rechazar.mutate({ id: v.id, observacion: observacion.trim() }, { onSuccess: () => toast.success(textos.rechazada), onError: alError })}>
                {textos.confirmarRechazo}
              </Boton>
              <Boton variante="secundario" onClick={() => setRechazando(false)}>
                {comun.cancelar}
              </Boton>
            </div>
          </div>
        ) : (
          <div className="flex gap-2">
            <Boton cargando={aprobar.isPending} onClick={() => aprobar.mutate(v.id, { onSuccess: () => toast.success(textos.aprobada), onError: alError })}>
              {textos.aprobar}
            </Boton>
            <Boton variante="secundario" onClick={() => setRechazando(true)}>
              {textos.rechazar}
            </Boton>
          </div>
        ))}
    </li>
  );
}

export function VerificacionesAdmin({ textos }: { textos: Textos }) {
  const comun = useComun();
  const [estado, setEstado] = useState<EstadoVerificacion>("PENDIENTE");
  const [pagina, setPagina] = useState(0);
  const lista = useVerificaciones(estado, pagina);

  return (
    <>
      <Pestanas
        etiqueta={textos.titulo}
        idPanel="panel-verificaciones"
        valor={estado}
        alCambiar={(e) => {
          setEstado(e);
          setPagina(0);
        }}
        opciones={(["PENDIENTE", "APROBADA", "RECHAZADA"] as const).map((e) => ({ valor: e, texto: textos.pestanas[e] }))}
      />
      <div id="panel-verificaciones" role="tabpanel">
        {lista.isPending ? (
          <Esqueleto className="h-64" />
        ) : lista.isError ? (
          <ErrorCarga mensaje={mensajeDeError(lista.error, comun.errorGenerico)} reintentar={() => lista.refetch()} textoReintentar={comun.reintentar} />
        ) : lista.data.content.length === 0 ? (
          <Vacio titulo={estado === "PENDIENTE" ? textos.vacioPendientes : textos.vacio} />
        ) : (
          <>
            <ul className="flex flex-col gap-6">
              {lista.data.content.map((v) => (
                <Tarjeta key={v.id} v={v} textos={textos} />
              ))}
            </ul>
            <Paginacion pagina={pagina} totalPaginas={lista.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
          </>
        )}
      </div>
    </>
  );
}
