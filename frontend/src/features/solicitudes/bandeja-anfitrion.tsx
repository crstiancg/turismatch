"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { Avatar } from "@/components/ui/avatar";
import { Boton } from "@/components/ui/boton";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { Pestanas } from "@/components/ui/pestanas";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { fechaHora, interpolar } from "@/lib/formato";
import { DialogoMotivo } from "./dialogo-motivo";
import { ChipEstado } from "./estado-solicitud";
import { useAccionesSolicitud, useSolicitudesRecibidas, type EstadoSolicitud } from "./use-solicitudes";
import { CHAT_ACTIVO } from "@/lib/funciones";

type Textos = Diccionario["solicitudes"];
type Pestana = "pendientes" | "confirmadas" | "historial";

const ESTADOS: Record<Pestana, EstadoSolicitud[]> = {
  pendientes: ["PENDIENTE"],
  confirmadas: ["ACEPTADA"],
  historial: ["COMPLETADA", "RECHAZADA", "CANCELADA"],
};

function Fila({ s, textos }: { s: Esquemas["SolicitudVista"]; textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const { aceptar, rechazar, completar } = useAccionesSolicitud();
  const [rechazando, setRechazando] = useState(false);
  const alError = (e: unknown) => toast.error(mensajeDeError(e, comun.errorGenerico));
  const b = textos.bandeja;

  return (
    <li className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start">
      <Avatar nombre={s.viajero.nombre} fotoUrl={s.viajero.fotoUrl} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold">{s.viajero.nombre}</p>
          <ChipEstado estado={s.estado} textos={textos.estados} />
        </div>
        <p className="mt-1 text-sm text-tinta-suave">
          <Link href={ruta(`/anfitrion/ofertas/${s.oferta.id}`)} className="hover:underline">
            {s.oferta.titulo}
          </Link>{" "}
          · {fechaHora(s.oferta.inicio, s.oferta.zonaHoraria, idioma)}
        </p>
        <p className="mt-1 text-sm">{interpolar(s.personas === 1 ? b.unaPersona : b.personas, { n: s.personas })}</p>
        {s.mensaje && <p className="mt-3 rounded-2xl bg-black/[0.03] px-4 py-3 text-pretty dark:bg-white/5">“{s.mensaje}”</p>}
        {s.motivo && <p className="mt-2 text-sm text-tinta-suave">{interpolar(textos.motivo, { motivo: s.motivo })}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
        {s.estado === "PENDIENTE" && (
          <>
            <Boton cargando={aceptar.isPending} onClick={() => aceptar.mutate({ id: s.id }, { onSuccess: () => toast.success(b.aceptada), onError: alError })}>
              {b.aceptar}
            </Boton>
            <Boton variante="secundario" onClick={() => setRechazando(true)}>
              {b.rechazar}
            </Boton>
          </>
        )}
        {s.estado === "ACEPTADA" && (
          <>
            {CHAT_ACTIVO && (
              <Link href={ruta("/mensajes")} className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-medium text-lago-600 hover:bg-lago-50 dark:text-lago-100 dark:hover:bg-white/5">
                {b.escribir}
              </Link>
            )}
            <Boton variante="secundario" cargando={completar.isPending} onClick={() => completar.mutate({ id: s.id }, { onSuccess: () => toast.success(b.completada), onError: alError })}>
              {b.completar}
            </Boton>
          </>
        )}
      </div>
      <DialogoMotivo
        abierto={rechazando}
        alCerrar={() => setRechazando(false)}
        titulo={b.rechazarTitulo}
        texto={b.rechazarTexto}
        etiqueta={b.motivoOpcional}
        confirmar={b.rechazar}
        cargando={rechazar.isPending}
        alConfirmar={(motivo) => rechazar.mutate({ id: s.id, motivo }, { onSuccess: () => setRechazando(false), onError: alError })}
      />
    </li>
  );
}

function Contenido({ textos }: { textos: Textos }) {
  const comun = useComun();
  const [pestana, setPestana] = useState<Pestana>("pendientes");
  const [pagina, setPagina] = useState(0);
  const lista = useSolicitudesRecibidas(ESTADOS[pestana], pagina);
  const b = textos.bandeja;

  return (
    <>
      <TituloPagina titulo={b.titulo} subtitulo={b.subtitulo} />
      <Pestanas
        etiqueta={b.titulo}
        idPanel="panel-solicitudes"
        valor={pestana}
        alCambiar={(p) => {
          setPestana(p);
          setPagina(0);
        }}
        opciones={[
          { valor: "pendientes", texto: b.pendientes },
          { valor: "confirmadas", texto: b.confirmadas },
          { valor: "historial", texto: b.historial },
        ]}
      />
      <div id="panel-solicitudes" role="tabpanel">
        {lista.isPending ? (
          <Esqueleto className="h-40" />
        ) : lista.isError ? (
          <ErrorCarga mensaje={mensajeDeError(lista.error, comun.errorGenerico)} reintentar={() => lista.refetch()} textoReintentar={comun.reintentar} />
        ) : lista.data.content.length === 0 ? (
          <Vacio titulo={b.vacio[pestana]} />
        ) : (
          <>
            <ul className="flex flex-col divide-y divide-linea border-y border-linea">
              {lista.data.content.map((s) => (
                <Fila key={s.id} s={s} textos={textos} />
              ))}
            </ul>
            <Paginacion pagina={pagina} totalPaginas={lista.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
          </>
        )}
      </div>
    </>
  );
}

export function BandejaAnfitrion({ textos }: { textos: Textos }) {
  return (
    <Protegido rol="ANFITRION">
      <Contenido textos={textos} />
    </Protegido>
  );
}
