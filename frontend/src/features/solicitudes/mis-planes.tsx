"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { Avatar } from "@/components/ui/avatar";
import { Boton, botonVariantes } from "@/components/ui/boton";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { Pestanas } from "@/components/ui/pestanas";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { DialogoResena } from "@/features/resenas/dialogo-resena";
import { useMisResenas } from "@/features/resenas/use-resenas";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { duracion, fechaHora, interpolar } from "@/lib/formato";
import { DialogoMotivo } from "./dialogo-motivo";
import { ChipEstado } from "./estado-solicitud";
import { useAccionesSolicitud, useMisSolicitudes, type EstadoSolicitud } from "./use-solicitudes";
import { CHAT_ACTIVO } from "@/lib/funciones";

type Textos = Diccionario["solicitudes"];
type Pestana = "proximos" | "pasados";
const ESTADOS: Record<Pestana, EstadoSolicitud[]> = { proximos: ["PENDIENTE", "ACEPTADA"], pasados: ["COMPLETADA", "RECHAZADA", "CANCELADA"] };

function Plan({ s, resenada, textos, textosResenas }: { s: Esquemas["SolicitudVista"]; resenada: boolean; textos: Textos; textosResenas: Diccionario["resenas"] }) {
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const { cancelar } = useAccionesSolicitud();
  const [cancelando, setCancelando] = useState(false);
  const [resenando, setResenando] = useState(false);
  const p = textos.planes;

  return (
    <li className="flex flex-col gap-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <ChipEstado estado={s.estado} textos={textos.estados} />
          <h2 className="mt-2 text-lg font-semibold">
            <Link href={ruta(`/ofertas/${s.oferta.id}`)} className="hover:underline">
              {s.oferta.titulo}
            </Link>
          </h2>
          <p className="text-sm text-tinta-suave">
            {s.oferta.lugarNombre} · {fechaHora(s.oferta.inicio, s.oferta.zonaHoraria, idioma)} · {duracion(s.oferta.duracionMin)}
          </p>
        </div>
        <Link href={ruta(`/anfitriones/${s.anfitrion.id}`)} className="flex items-center gap-2 text-sm">
          <Avatar nombre={s.anfitrion.nombre} fotoUrl={s.anfitrion.fotoUrl} tamano="sm" />
          {s.anfitrion.nombre}
        </Link>
      </div>
      <p className="text-sm text-tinta-suave">{p.ayuda[s.estado]}</p>
      {s.motivo && <p className="text-sm">{interpolar(textos.motivo, { motivo: s.motivo })}</p>}
      <div className="flex flex-wrap gap-2">
        {CHAT_ACTIVO && s.estado === "ACEPTADA" && (
          <Link href={ruta("/mensajes")} className={botonVariantes()}>
            {p.escribir}
          </Link>
        )}
        {s.estado === "COMPLETADA" && !resenada && <Boton onClick={() => setResenando(true)}>{p.resenar}</Boton>}
        {s.estado === "COMPLETADA" && resenada && <span className="text-sm text-tinta-suave">{p.yaResenaste}</span>}
        {(s.estado === "PENDIENTE" || s.estado === "ACEPTADA") && (
          <Boton variante="secundario" onClick={() => setCancelando(true)}>
            {p.cancelar}
          </Boton>
        )}
      </div>
      <DialogoMotivo
        abierto={cancelando}
        alCerrar={() => setCancelando(false)}
        titulo={p.cancelarTitulo}
        texto={p.cancelarTexto}
        etiqueta={textos.bandeja.motivoOpcional}
        confirmar={p.cancelar}
        cargando={cancelar.isPending}
        alConfirmar={(motivo) =>
          cancelar.mutate({ id: s.id, motivo }, { onSuccess: () => setCancelando(false), onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) })
        }
      />
      {s.estado === "COMPLETADA" && (
        <DialogoResena solicitudId={s.id} anfitrion={s.anfitrion.nombre} abierto={resenando} alCerrar={() => setResenando(false)} textos={textosResenas} />
      )}
    </li>
  );
}

function Contenido({ textos, textosResenas }: { textos: Textos; textosResenas: Diccionario["resenas"] }) {
  const comun = useComun();
  const ruta = useRuta();
  const [pestana, setPestana] = useState<Pestana>("proximos");
  const [pagina, setPagina] = useState(0);
  const lista = useMisSolicitudes(ESTADOS[pestana], pagina);
  const resenas = useMisResenas();
  const resenadas = new Set((resenas.data ?? []).map((r) => r.solicitudId));
  const p = textos.planes;

  return (
    <>
      <TituloPagina titulo={p.titulo} subtitulo={p.subtitulo} />
      <Pestanas
        etiqueta={p.titulo}
        idPanel="panel-planes"
        valor={pestana}
        alCambiar={(v) => {
          setPestana(v);
          setPagina(0);
        }}
        opciones={[
          { valor: "proximos", texto: p.proximos },
          { valor: "pasados", texto: p.pasados },
        ]}
      />
      <div id="panel-planes" role="tabpanel">
        {lista.isPending ? (
          <Esqueleto className="h-40" />
        ) : lista.isError ? (
          <ErrorCarga mensaje={mensajeDeError(lista.error, comun.errorGenerico)} reintentar={() => lista.refetch()} textoReintentar={comun.reintentar} />
        ) : lista.data.content.length === 0 ? (
          <Vacio
            titulo={pestana === "proximos" ? p.vacioProximos : p.vacioPasados}
            texto={pestana === "proximos" ? p.vacioProximosAyuda : undefined}
            accion={
              pestana === "proximos" && (
                <Link href={ruta("/ofertas")} className={botonVariantes()}>
                  {p.explorar}
                </Link>
              )
            }
          />
        ) : (
          <>
            <ul className="flex flex-col divide-y divide-linea border-y border-linea">
              {lista.data.content.map((s) => (
                <Plan key={s.id} s={s} resenada={resenadas.has(s.id)} textos={textos} textosResenas={textosResenas} />
              ))}
            </ul>
            <Paginacion pagina={pagina} totalPaginas={lista.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
          </>
        )}
      </div>
    </>
  );
}

export function MisPlanes(props: { textos: Textos; textosResenas: Diccionario["resenas"] }) {
  return (
    <Protegido>
      <Contenido {...props} />
    </Protegido>
  );
}
