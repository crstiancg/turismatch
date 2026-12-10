"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type SyntheticEvent } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Ellipsis, Pencil, Share, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { Boton } from "@/components/ui/boton";
import { AreaTexto } from "@/components/ui/campo";
import { Desplegable } from "@/components/ui/desplegable";
import { MenuEmergente, OpcionMenu } from "@/components/ui/menu-emergente";
import { Icono } from "@/components/ui/iconos";
import { opcionesDeLugar } from "@/features/lugares/opciones-lugar";
import { useLugaresDelMapa } from "@/features/lugares/use-lugares";
import { BotonReportar } from "@/features/moderacion/boton-reportar";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { compartirEnlace } from "@/lib/compartir";
import { fecha, interpolar, relativo } from "@/lib/formato";
import { useMedia } from "@/lib/use-media";
import { useProporcion } from "@/lib/proporcion";
import { enCelular } from "@/lib/tamano-foto";
import { cn } from "@/lib/utils";
import { CarruselFotos, type TextosCarrusel } from "./carrusel-fotos";
import { MAXIMO_TEXTO, useEditarPublicacion, useEliminarPublicacion, type Publicacion } from "./use-publicaciones";

export type TextosPublicaciones = Diccionario["publicaciones"];

type Props = {
  lista: readonly Publicacion[];
  abierta: Publicacion;
  esPropio: boolean;
  hayMas: boolean;
  cargarMas: () => void;
  alIr: (id: string) => void;
  alCerrar: () => void;
  /** Ya borrada en el servidor: quien abrió el visor decide qué mostrar después. */
  alEliminar: (id: string) => void;
  textos: TextosPublicaciones;
  textosReportes: Diccionario["reportes"];
};

const sinSuscripcion = () => () => {};

/**
 * El visor de publicaciones, como Instagram: en escritorio, la foto a la izquierda y el texto a la derecha, con
 * flechas (y ← →) para pasar a la anterior o la siguiente; en el celular, a pantalla completa y una debajo de otra
 * desde la elegida. Es un `<dialog>` nativo: atrapa el foco y Esc lo cierra.
 */
export function VisorPublicaciones(props: Props) {
  const enCliente = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  const escritorio = useMedia("(min-width: 48rem)");
  if (!enCliente) return null;
  return escritorio ? <VisorEscritorio {...props} /> : <VisorCelular {...props} />;
}

/**
 * Abre el `<dialog>` al montarse y avisa si se cierra con Esc. Mientras está abierto, la página de atrás no se
 * desplaza. `alAbrir` corre ya con el diálogo visible (antes, nada adentro se puede medir ni desplazar).
 * React propaga `onClose` por su árbol: el cierre de un diálogo de adentro (el de reportar) no cierra el visor.
 */
function useDialogo(alCerrar: () => void, alAbrir?: (d: HTMLDialogElement) => void) {
  const abrir = useRef(alAbrir);
  // Ref con limpieza (React 19): corre al montarse el diálogo, ya con su contenido adentro.
  const montar = useCallback((d: HTMLDialogElement | null) => {
    if (!d) return;
    if (!d.open) {
      d.showModal();
      abrir.current?.(d);
    }
    document.documentElement.classList.add("overflow-hidden");
    return () => document.documentElement.classList.remove("overflow-hidden");
  }, []);
  const alCerrarDialogo = (e: SyntheticEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) alCerrar();
  };
  return [montar, alCerrarDialogo] as const;
}

function VisorEscritorio({ lista, abierta, esPropio, hayMas, cargarMas, alIr, alCerrar, alEliminar, textos, textosReportes }: Props) {
  const comun = useComun();
  const [montarDialogo, alCerrarDialogo] = useDialogo(alCerrar);
  const indice = lista.findIndex((p) => p.id === abierta.id);
  const anterior = indice > 0 ? lista[indice - 1] : undefined;
  const siguiente = indice >= 0 && indice < lista.length - 1 ? lista[indice + 1] : undefined;
  const [proporcion, alCargar] = useProporcion(abierta.fotos[0]?.url);

  // Pedir la página siguiente al llegar a la última cargada: la flecha sigue funcionando.
  useEffect(() => {
    if (!siguiente && hayMas && indice >= 0) cargarMas();
  }, [siguiente, hayMas, indice, cargarMas]);

  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowLeft" && anterior) alIr(anterior.id);
      if (e.key === "ArrowRight" && siguiente) alIr(siguiente.id);
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [anterior, siguiente, alIr]);

  return (
    <dialog
      ref={montarDialogo}
      onClose={alCerrarDialogo}
      aria-label={textos.titulo}
      className="m-0 size-full max-h-none max-w-none bg-transparent p-0 text-tinta backdrop:bg-black/75"
    >
      {/* Tocar fuera de la publicación la cierra. */}
      <div className="flex size-full items-center justify-center px-20 py-8" onClick={(e) => e.target === e.currentTarget && alCerrar()}>
        <article className="flex h-[min(90vh,54rem)] max-w-full animate-aparecer overflow-hidden rounded-2xl bg-fondo shadow-2xl">
          <div className="relative h-full max-w-[calc(100vw-10rem-24rem)] min-w-0 bg-black" style={{ aspectRatio: proporcion }}>
            <CarruselFotos
              key={abierta.id}
              fotos={abierta.fotos}
              alt={textoAlternativo(abierta, textos)}
              sizes="(min-width: 1600px) 1100px, 70vw"
              textos={textosCarrusel(comun)}
              prioridad
              alCargarPrimera={alCargar}
            />
          </div>
          <div className="flex w-[24rem] shrink-0 flex-col border-l border-linea">
            <ContenidoPublicacion key={abierta.id} publicacion={abierta} esPropio={esPropio} textos={textos} textosReportes={textosReportes} alEliminar={() => alEliminar(abierta.id)} />
          </div>
        </article>
      </div>

      <button type="button" onClick={alCerrar} aria-label={comun.cerrar} className="absolute top-4 right-4 rounded-full p-2 text-white/90 transition-colors hover:bg-white/10 hover:text-white">
        <X aria-hidden className="size-7" />
      </button>
      {anterior && <FlechaVisor lado="izquierda" etiqueta={textos.anterior} alPulsar={() => alIr(anterior.id)} />}
      {siguiente && <FlechaVisor lado="derecha" etiqueta={textos.siguiente} alPulsar={() => alIr(siguiente.id)} />}
    </dialog>
  );
}

function FlechaVisor({ lado, etiqueta, alPulsar }: { lado: "izquierda" | "derecha"; etiqueta: string; alPulsar: () => void }) {
  const Flecha = lado === "izquierda" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={alPulsar}
      aria-label={etiqueta}
      className={cn(
        "absolute top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-lg transition-transform duration-200 ease-resorte hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
        lado === "izquierda" ? "left-5" : "right-5",
      )}
    >
      <Flecha aria-hidden className="size-5" strokeWidth={2.5} />
    </button>
  );
}

function VisorCelular({ lista, abierta, esPropio, hayMas, cargarMas, alCerrar, alEliminar, textos, textosReportes }: Props) {
  const comun = useComun();
  // Abre en la elegida; las anteriores quedan arriba, como en el perfil de Instagram. Solo al abrir: después,
  // la persona se mueve libremente.
  const [montarDialogo, alCerrarDialogo] = useDialogo(alCerrar, (d) => d.querySelector(`#publicacion-${CSS.escape(abierta.id)}`)?.scrollIntoView({ block: "start" }));
  const publicaciones = lista.some((p) => p.id === abierta.id) ? lista : [abierta];

  return (
    <dialog ref={montarDialogo} onClose={alCerrarDialogo} aria-label={textos.titulo} className="m-0 size-full max-h-none max-w-none bg-fondo p-0 text-tinta">
      <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-linea bg-fondo/90 px-2 backdrop-blur-xl">
        <button type="button" onClick={alCerrar} aria-label={textos.volver} className="inline-flex size-11 items-center justify-center rounded-full active:scale-90">
          <ArrowLeft aria-hidden className="size-6" />
        </button>
        <h2 className="font-semibold">{textos.titulo}</h2>
      </header>
      <div className="flex flex-col">
        {publicaciones.map((p) => (
          <PublicacionApilada
            key={p.id}
            publicacion={p}
            esPropio={esPropio}
            textos={textos}
            textosReportes={textosReportes}
            textosCarrusel={textosCarrusel(comun)}
            prioridad={p.id === abierta.id}
            alEliminar={() => alEliminar(p.id)}
          />
        ))}
        {hayMas && publicaciones === lista && (
          <div className="flex justify-center py-6">
            <Boton variante="secundario" onClick={cargarMas}>
              {textos.verMas}
            </Boton>
          </div>
        )}
      </div>
    </dialog>
  );
}

function PublicacionApilada({
  publicacion,
  esPropio,
  textos,
  textosReportes,
  textosCarrusel,
  prioridad,
  alEliminar,
}: {
  publicacion: Publicacion;
  esPropio: boolean;
  textos: TextosPublicaciones;
  textosReportes: Diccionario["reportes"];
  textosCarrusel: TextosCarrusel;
  /** La que se abrió: su foto se pide antes que las demás (Chrome carga por adelantado las de alrededor). */
  prioridad: boolean;
  alEliminar: () => void;
}) {
  const [proporcion, alCargar] = useProporcion(publicacion.fotos[0]?.url);
  return (
    <article id={`publicacion-${publicacion.id}`} className="scroll-mt-14 border-b border-linea pb-2">
      <ContenidoPublicacion
        publicacion={publicacion}
        esPropio={esPropio}
        textos={textos}
        textosReportes={textosReportes}
        alEliminar={alEliminar}
        foto={
          <div className="relative w-full bg-superficie transition-[aspect-ratio] duration-500 ease-salida" style={{ aspectRatio: proporcion }}>
            <CarruselFotos fotos={publicacion.fotos} alt={textoAlternativo(publicacion, textos)} sizes={enCelular(100)} ajuste="cover" textos={textosCarrusel} prioridad={prioridad} alCargarPrimera={alCargar} />
          </div>
        }
      />
    </article>
  );
}

function textosCarrusel(comun: ReturnType<typeof useComun>): TextosCarrusel {
  return { anterior: comun.fotoAnterior, siguiente: comun.fotoSiguiente, fotoDe: comun.fotoPosicion };
}

/** Lo que oye un lector de pantalla: el comienzo del texto, o quién y dónde. */
export function textoAlternativo(p: Publicacion, textos: TextosPublicaciones): string {
  const texto = p.texto?.split("\n")[0]?.trim();
  if (texto) return texto.length > 120 ? `${texto.slice(0, 119)}…` : texto;
  return p.lugar ? interpolar(textos.fotoDeEn, { nombre: p.anfitrion.nombre, lugar: p.lugar.nombre }) : interpolar(textos.fotoDe, { nombre: p.anfitrion.nombre });
}

/** "hace 3 horas" para lo reciente; la fecha, para lo de hace más de una semana. */
function cuando(iso: string, idioma: ReturnType<typeof useIdioma>): string {
  return Date.now() - new Date(iso).getTime() < 7 * 24 * 3_600_000 ? relativo(iso, idioma) : fecha(iso, idioma);
}

/**
 * La publicación sin la foto (o con ella en medio, en el celular): quién, dónde, el texto, cuándo y las acciones.
 * Su autor puede editar el texto y el lugar, o eliminarla; los demás pueden compartirla o reportarla.
 */
function ContenidoPublicacion({
  publicacion: p,
  esPropio,
  textos,
  textosReportes,
  alEliminar,
  foto,
}: {
  publicacion: Publicacion;
  esPropio: boolean;
  textos: TextosPublicaciones;
  textosReportes: Diccionario["reportes"];
  alEliminar: () => void;
  foto?: ReactNode;
}) {
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const [modo, setModo] = useState<"ver" | "editar" | "eliminar">("ver");
  const eliminar = useEliminarPublicacion();
  const enCelular = !!foto;

  const compartir = () =>
    compartirEnlace({
      url: `${window.location.origin}${ruta(`/anfitriones/${p.anfitrion.id}`)}?p=${p.id}`,
      titulo: p.anfitrion.nombre,
      alCopiar: () => toast.success(textos.enlaceCopiado),
    });

  const confirmarEliminacion = () =>
    eliminar.mutate(p.id, {
      onSuccess: () => {
        toast.success(textos.eliminada);
        alEliminar();
      },
      onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)),
    });

  const cabecera = (
    <header className="flex items-center gap-3 px-4 py-3">
      <Avatar nombre={p.anfitrion.nombre} fotoUrl={p.anfitrion.fotoUrl} tamano="sm" className="ring-1 ring-linea ring-offset-2 ring-offset-fondo" />
      <div className="min-w-0 flex-1 leading-tight">
        <Link href={ruta(`/anfitriones/${p.anfitrion.id}`)} className="block truncate text-sm font-semibold hover:underline">
          {p.anfitrion.nombre}
        </Link>
        {p.lugar && (
          <Link href={ruta(`/lugares/${p.lugar.slug}`)} className="mt-0.5 flex items-center gap-1 truncate text-xs text-tinta-suave hover:text-tinta">
            <Icono nombre="lugares" aria-hidden className="size-3 shrink-0" />
            {p.lugar.nombre}
          </Link>
        )}
      </div>
      {esPropio ? (
        <MenuEmergente
          etiqueta={textos.opciones}
          disparador={(props) => (
            <button type="button" {...props} aria-label={textos.opciones} className="inline-flex size-9 items-center justify-center rounded-full text-tinta hover:bg-superficie">
              <Ellipsis aria-hidden className="size-5" />
            </button>
          )}
        >
          <OpcionMenu onClick={() => setModo("editar")}>
            <Pencil aria-hidden className="size-4" />
            {textos.editar}
          </OpcionMenu>
          <OpcionMenu peligro onClick={() => setModo("eliminar")}>
            <Trash2 aria-hidden className="size-4" />
            {textos.eliminar}
          </OpcionMenu>
        </MenuEmergente>
      ) : (
        <BotonReportar tipo="PUBLICACION" objetivoId={p.id} textos={textosReportes} compacto />
      )}
    </header>
  );

  const acciones = (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <time dateTime={p.creadaEn} title={fecha(p.creadaEn, idioma)} className="text-xs text-tinta-suave">
        {cuando(p.creadaEn, idioma)}
      </time>
      <button type="button" onClick={() => void compartir()} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-superficie">
        <Share aria-hidden className="size-4" />
        {textos.compartir}
      </button>
    </div>
  );

  const cuerpo =
    modo === "editar" ? (
      <FormularioEdicion publicacion={p} textos={textos} alTerminar={() => setModo("ver")} />
    ) : modo === "eliminar" ? (
      <div role="group" aria-labelledby={`eliminar-${p.id}`} className="m-4 flex flex-col gap-3 rounded-2xl bg-superficie p-4">
        <p id={`eliminar-${p.id}`} className="font-semibold">
          {textos.confirmarEliminar}
        </p>
        <p className="text-sm text-tinta-suave">{textos.confirmarEliminarAyuda}</p>
        <div className="flex justify-end gap-2">
          <Boton variante="secundario" tamano="sm" onClick={() => setModo("ver")} autoFocus>
            {comun.cancelar}
          </Boton>
          <Boton variante="peligro" tamano="sm" cargando={eliminar.isPending} onClick={confirmarEliminacion}>
            {textos.eliminar}
          </Boton>
        </div>
      </div>
    ) : p.texto ? (
      <p className="px-4 pb-1 text-[0.95rem] leading-relaxed whitespace-pre-line text-pretty break-words">{p.texto}</p>
    ) : null;

  if (enCelular) {
    return (
      <>
        {cabecera}
        {foto}
        {acciones}
        {cuerpo}
      </>
    );
  }
  return (
    <>
      <div className="border-b border-linea">{cabecera}</div>
      <div className="min-h-0 flex-1 overflow-y-auto py-3">{cuerpo}</div>
      <div className="border-t border-linea">{acciones}</div>
    </>
  );
}

function FormularioEdicion({ publicacion, textos, alTerminar }: { publicacion: Publicacion; textos: TextosPublicaciones; alTerminar: () => void }) {
  const comun = useComun();
  const lugares = useLugaresDelMapa();
  const editar = useEditarPublicacion();
  const [texto, setTexto] = useState(publicacion.texto ?? "");
  const [lugarId, setLugarId] = useState(publicacion.lugar?.id ?? "");

  const guardar = () =>
    editar.mutate(
      { id: publicacion.id, texto: texto.trim() || undefined, lugarId: lugarId || undefined },
      {
        onSuccess: () => {
          toast.success(textos.actualizada);
          alTerminar();
        },
        onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)),
      },
    );

  return (
    <div className="flex flex-col gap-3 px-4">
      <label htmlFor={`editar-texto-${publicacion.id}`} className="sr-only">
        {textos.formulario.texto}
      </label>
      <AreaTexto id={`editar-texto-${publicacion.id}`} value={texto} maxLength={MAXIMO_TEXTO} rows={6} onChange={(e) => setTexto(e.target.value)} autoFocus />
      <p className="-mt-1 text-right text-xs text-tinta-suave tabular-nums">
        {texto.length}/{MAXIMO_TEXTO}
      </p>
      <label htmlFor={`editar-lugar-${publicacion.id}`} className="text-sm font-medium">
        {textos.formulario.lugar}
      </label>
      <Desplegable
        id={`editar-lugar-${publicacion.id}`}
        valor={lugarId}
        alCambiar={setLugarId}
        opciones={opcionesDeLugar(lugares.data, { vacio: textos.formulario.sinLugar })}
        placeholder={textos.formulario.sinLugar}
        etiqueta={textos.formulario.lugar}
        buscar={textos.formulario.buscarLugar}
        sinResultados={textos.formulario.sinLugares}
      />
      <div className="mt-1 flex justify-end gap-2">
        <Boton variante="secundario" tamano="sm" onClick={alTerminar}>
          {comun.cancelar}
        </Boton>
        <Boton tamano="sm" cargando={editar.isPending} onClick={guardar}>
          {textos.guardar}
        </Boton>
      </div>
    </div>
  );
}
