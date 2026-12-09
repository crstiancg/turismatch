"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo } from "@/components/ui/campo";
import { Chip } from "@/components/ui/chip";
import { Dialogo } from "@/components/ui/dialogo";
import { lanzarFestejo } from "@/components/ui/festejo";
import { Cargando, ErrorCarga } from "@/components/ui/estados";
import { Icono } from "@/components/ui/iconos";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { compartirEnlace } from "@/lib/compartir";
import { fechaHora, interpolar } from "@/lib/formato";
import { MAXIMO_IMAGEN_BYTES, TIPOS_IMAGEN, reducirImagen } from "@/lib/imagen";
import { useParametro } from "@/lib/use-parametro";
import { cn } from "@/lib/utils";
import { FormularioOferta } from "./formulario-oferta";
import { useAccionesOferta, useOferta } from "./use-ofertas";

type Textos = Diccionario["ofertas"];

function Fotos({ oferta, textos }: { oferta: Esquemas["OfertaDetalle"]; textos: Textos["gestionar"] }) {
  const comun = useComun();
  const { agregarFoto, quitarFoto } = useAccionesOferta();
  const archivo = useRef<HTMLInputElement>(null);
  const alElegir = async (f: File | undefined) => {
    if (!f) return;
    const foto = await reducirImagen(f);
    if (foto.size > MAXIMO_IMAGEN_BYTES) return void toast.error(textos.fotoMuyGrande);
    agregarFoto.mutate({ id: oferta.id, foto }, { onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) });
  };
  return (
    <section aria-labelledby="oferta-fotos" className="rounded-3xl border border-linea p-6">
      <h2 id="oferta-fotos" className="text-lg font-semibold">
        {textos.fotos}
      </h2>
      <p className="mt-1 mb-4 text-sm text-tinta-suave">{textos.fotosAyuda}</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {oferta.fotos.map((f) => (
          <li key={f.id} className="group relative aspect-square overflow-hidden rounded-2xl">
            <Image src={f.url} alt="" fill sizes="200px" className="object-cover" />
            <button
              type="button"
              onClick={() => quitarFoto.mutate({ id: oferta.id, fotoId: f.id })}
              aria-label={textos.quitarFoto}
              className="absolute top-2 right-2 rounded-full bg-fondo/85 p-2 text-error backdrop-blur"
            >
              <Trash2 aria-hidden className="size-4" />
            </button>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => archivo.current?.click()} className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-linea text-sm text-tinta-suave hover:border-lago-500" disabled={agregarFoto.isPending}>
            <Icono nombre="nuevaFoto" aria-hidden className="size-6" />
            {agregarFoto.isPending ? comun.cargando : textos.agregarFoto}
          </button>
          <input ref={archivo} type="file" accept={TIPOS_IMAGEN} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void alElegir(e.target.files?.[0])} />
        </li>
      </ul>
    </section>
  );
}

/** El aviso grande después de publicar: ya está en Explorar, y lo siguiente es compartirla. */
function Festejo({ oferta, textos, alCerrar }: { oferta: Esquemas["OfertaDetalle"]; textos: Textos["gestionar"]["festejo"]; alCerrar: () => void }) {
  const ruta = useRuta();
  const aviso = useRef<HTMLElement>(null);
  const lanzado = useRef(false);
  // Una sola vez al aparecer (el modo estricto de React corre los efectos dos veces en desarrollo).
  useEffect(() => {
    if (lanzado.current) return;
    lanzado.current = true;
    lanzarFestejo(aviso.current);
  }, []);
  const compartir = () =>
    compartirEnlace({ url: `${window.location.origin}${ruta(`/ofertas/${oferta.id}`)}`, titulo: oferta.titulo, alCopiar: () => toast.success(textos.enlaceCopiado) });
  return (
    <section ref={aviso} role="status" className="relative animate-subir overflow-hidden rounded-3xl bg-violeta-500 p-6 text-white sm:p-8 dark:bg-inti-400 dark:text-chicha-950">
      <button type="button" onClick={alCerrar} aria-label={textos.cerrar} className="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-full hover:bg-white/15 dark:hover:bg-black/10">
        <X aria-hidden className="size-5" />
      </button>
      <p className="pr-10 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{textos.titulo}</p>
      <p className="mt-2 max-w-prose text-pretty opacity-90">{textos.texto}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Boton onClick={() => void compartir()} className="bg-white text-chicha-950 hover:bg-white/90 dark:bg-chicha-950 dark:text-white dark:hover:bg-chicha-950/90">
          {textos.compartir}
        </Boton>
        <Link href={ruta(`/ofertas/${oferta.id}`)} className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-current">
          {textos.ver}
        </Link>
      </div>
    </section>
  );
}

function Contenido({ textos }: { textos: Textos }) {
  const id = useParametro("id");
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const oferta = useOferta(id);
  const { publicar, cancelar } = useAccionesOferta();
  const [cancelando, setCancelando] = useState(false);
  const [motivo, setMotivo] = useState("");
  // Recién publicada en esta visita: la etiqueta salta a "Publicada" y aparece el aviso con los papelitos.
  const [recien, setRecien] = useState(false);
  const publicada = oferta.data?.estado === "PUBLICADA";

  if (oferta.isPending) return <Cargando texto={comun.cargando} />;
  if (oferta.isError) return <ErrorCarga mensaje={mensajeDeError(oferta.error, comun.errorGenerico)} reintentar={() => oferta.refetch()} textoReintentar={comun.reintentar} />;
  const o = oferta.data;
  const g = textos.gestionar;
  const reservados = o.cuposTotales - o.cuposDisponibles;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Chip key={o.estado} tono={o.estado === "PUBLICADA" ? "exito" : o.estado === "CANCELADA" ? "error" : "neutro"} className={cn(recien && publicada && "animate-pop")}>
            {g.estados[o.estado]}
          </Chip>
          {o.finalizada && <Chip>{g.finalizada}</Chip>}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{o.titulo}</h1>
        <p className="text-tinta-suave">
          {o.lugar.nombre} · {fechaHora(o.inicio, o.lugar.zonaHoraria, idioma)} · {interpolar(g.reservados, { n: reservados, total: o.cuposTotales })}
        </p>
        <div className="flex flex-wrap gap-2">
          {o.estado === "BORRADOR" && (
            <Boton cargando={publicar.isPending} onClick={() => publicar.mutate(o.id, { onSuccess: () => setRecien(true), onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) })}>
              {g.publicar}
            </Boton>
          )}
          {o.estado !== "CANCELADA" && !o.finalizada && (
            <Boton variante="secundario" onClick={() => setCancelando(true)}>
              {g.cancelar}
            </Boton>
          )}
          <Link href={ruta(`/ofertas/${o.id}`)} className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-lago-600 hover:underline dark:text-lago-100">
            {g.verComoViajero}
          </Link>
          {reservados > 0 && (
            <Link href={ruta("/anfitrion/solicitudes")} className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-lago-600 hover:underline dark:text-lago-100">
              {g.verSolicitudes}
            </Link>
          )}
        </div>
        {o.estado === "CANCELADA" && o.motivoCancelacion && <p className="text-sm text-error">{interpolar(g.motivoCancelacion, { motivo: o.motivoCancelacion })}</p>}
      </header>

      {recien && publicada && <Festejo oferta={o} textos={g.festejo} alCerrar={() => setRecien(false)} />}

      {o.estado !== "CANCELADA" && <Fotos oferta={o} textos={g} />}

      {o.estado !== "CANCELADA" && !o.finalizada && (
        <section aria-labelledby="oferta-editar">
          <h2 id="oferta-editar" className="mb-6 text-lg font-semibold">
            {g.editar}
          </h2>
          <FormularioOferta oferta={o} textos={textos.formulario} />
        </section>
      )}

      <Dialogo abierto={cancelando} alCerrar={() => setCancelando(false)} titulo={g.cancelarTitulo} textoCerrar={comun.cerrar}>
        <div className="flex flex-col gap-4">
          <p className="text-pretty text-tinta-suave">{reservados > 0 ? interpolar(g.cancelarAvisoReservas, { n: reservados }) : g.cancelarAviso}</p>
          <Campo id="motivo-cancelar" etiqueta={g.motivo} ayuda={g.motivoAyuda}>
            <AreaTexto id="motivo-cancelar" maxLength={500} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          </Campo>
          <div className="flex justify-end gap-2">
            <Boton variante="secundario" onClick={() => setCancelando(false)}>
              {comun.volver}
            </Boton>
            <Boton
              variante="peligro"
              disabled={!motivo.trim()}
              cargando={cancelar.isPending}
              onClick={() =>
                cancelar.mutate(
                  { id: o.id, motivo: motivo.trim() },
                  {
                    onSuccess: () => {
                      setCancelando(false);
                      toast.success(g.cancelada);
                    },
                    onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)),
                  },
                )
              }
            >
              {g.confirmarCancelar}
            </Boton>
          </div>
        </div>
      </Dialogo>
    </div>
  );
}

export function GestionarOferta({ textos }: { textos: Textos }) {
  return (
    <Protegido rol="ANFITRION">
      <Contenido textos={textos} />
    </Protegido>
  );
}
