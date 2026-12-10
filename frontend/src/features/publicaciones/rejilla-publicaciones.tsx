"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { useComun, useRuta } from "@/components/app/contexto";
import { Boton, botonVariantes } from "@/components/ui/boton";
import { ErrorCarga, Esqueleto, VacioConIcono } from "@/components/ui/estados";
import { FotoSuave } from "@/components/ui/foto-suave";
import { Icono } from "@/components/ui/iconos";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { recordarProporcion } from "@/lib/proporcion";
import { cambiarParametro, conParametro } from "@/lib/url";
import { cn } from "@/lib/utils";
import { usePublicacion, usePublicacionesDe, type Publicacion } from "./use-publicaciones";
import { textoAlternativo, VisorPublicaciones, type TextosPublicaciones } from "./visor-publicacion";
import { enCelular } from "@/lib/tamano-foto";

type Props = {
  anfitrion: { id: string; nombre: string };
  esPropio: boolean;
  textos: TextosPublicaciones;
  textosReportes: Diccionario["reportes"];
};

/**
 * Las publicaciones del perfil en tres columnas, como en Instagram. La que está abierta vive en la URL (`?p=<id>`):
 * el enlace se puede compartir, y "atrás" cierra el visor en vez de salir del perfil.
 */
export function RejillaPublicaciones({ anfitrion, esPropio, textos, textosReportes }: Props) {
  const comun = useComun();
  const publicaciones = usePublicacionesDe(anfitrion.id);
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = publicaciones;
  const visor = useVisorEnUrl();
  // Las que su autor borró desde el visor: no se buscan de nuevo mientras la URL termina de cambiar.
  const [eliminadas, setEliminadas] = useState<ReadonlySet<string>>(() => new Set());

  const lista = publicaciones.data?.pages.flatMap((p) => p.content) ?? [];
  const enLista = visor.abierta ? lista.find((p) => p.id === visor.abierta) : undefined;
  // Un enlace directo a una publicación que todavía no está entre las cargadas: se pide sola.
  const buscarSuelta = !!visor.abierta && !publicaciones.isPending && !enLista && !eliminadas.has(visor.abierta);
  const suelta = usePublicacion(buscarSuelta ? visor.abierta : null);
  const sueltaAjena = !!suelta.data && suelta.data.anfitrion.id !== anfitrion.id;
  const abierta = enLista ?? (buscarSuelta && !sueltaAjena ? suelta.data : undefined);

  const { cerrar } = visor;
  useEffect(() => {
    if (!buscarSuelta || !(suelta.isError || sueltaAjena)) return;
    toast.error(textos.noDisponible);
    cerrar();
  }, [buscarSuelta, suelta.isError, sueltaAjena, cerrar, textos.noDisponible]);

  // Sin `cancelRefetch`, pedirla dos veces seguidas descartaría la primera respuesta.
  const cargarMas = useCallback(() => void fetchNextPage({ cancelRefetch: false }), [fetchNextPage]);
  const centinela = useAlAparecer(cargarMas, !!hasNextPage && !isFetchingNextPage);

  if (publicaciones.isPending) {
    return (
      <ul aria-busy className="-mx-4 grid grid-cols-3 gap-0.5 sm:mx-0 sm:gap-1">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i}>
            <Esqueleto className="aspect-square rounded-none" />
          </li>
        ))}
      </ul>
    );
  }
  if (publicaciones.isError) {
    return <ErrorCarga mensaje={mensajeDeError(publicaciones.error, comun.errorGenerico)} reintentar={() => publicaciones.refetch()} textoReintentar={comun.reintentar} />;
  }

  return (
    <>
      {lista.length === 0 ? (
        <SinPublicaciones esPropio={esPropio} nombre={anfitrion.nombre} textos={textos} />
      ) : (
        <ul className="-mx-4 grid grid-cols-3 gap-0.5 sm:mx-0 sm:gap-1 sm:overflow-hidden sm:rounded-xl">
          {lista.map((p, i) => (
            <Mosaico key={p.id} publicacion={p} href={visor.enlace(p.id)} alAbrir={() => visor.abrir(p.id)} textos={textos} prioridad={i < 3} />
          ))}
        </ul>
      )}

      {hasNextPage && (
        <div ref={centinela} className="flex justify-center pt-8">
          <Boton variante="secundario" cargando={isFetchingNextPage} onClick={cargarMas}>
            {textos.verMas}
          </Boton>
        </div>
      )}

      {abierta && (
        <VisorPublicaciones
          lista={lista}
          abierta={abierta}
          esPropio={esPropio}
          hayMas={!!hasNextPage}
          cargarMas={cargarMas}
          alIr={visor.ir}
          alCerrar={visor.cerrar}
          alEliminar={(id) => {
            setEliminadas((antes) => new Set(antes).add(id));
            visor.cerrar();
          }}
          textos={textos}
          textosReportes={textosReportes}
        />
      )}
    </>
  );
}

/**
 * Abrir empuja una entrada al historial (así "atrás" cierra); pasar a otra la reemplaza. Cerrar vuelve atrás si
 * fuimos nosotros quienes la empujamos, o quita el parámetro si se llegó con el enlace. Cerrar dos veces seguidas
 * (la X y el Esc a la vez) no retrocede dos páginas.
 */
function useVisorEnUrl() {
  const parametros = useSearchParams();
  const abierta = parametros.get("p");
  const camino = usePathname();
  const empujada = useRef(false);
  const cerrando = useRef(false);

  useEffect(() => {
    cerrando.current = false;
    if (!abierta) empujada.current = false;
  }, [abierta]);

  const cerrar = useCallback(() => {
    if (cerrando.current) return;
    cerrando.current = true;
    if (empujada.current) {
      empujada.current = false;
      window.history.back();
    } else {
      cambiarParametro("p", null);
    }
  }, []);

  return {
    abierta,
    enlace: (id: string) => conParametro(camino, parametros.toString(), "p", id),
    abrir: (id: string) => {
      cambiarParametro("p", id, { nuevaEntrada: true });
      empujada.current = true;
    },
    ir: useCallback((id: string) => cambiarParametro("p", id), []),
    cerrar,
  };
}

/**
 * Llama a `accion` cuando el elemento entra en pantalla, con margen para que la página siguiente ya esté al llegar.
 * Mientras siga a la vista, vuelve a llamarla cada vez que `activo` se reactiva (al terminar cada carga).
 */
function useAlAparecer(accion: () => void, activo: boolean) {
  const nodo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = nodo.current;
    if (!el || !activo) return;
    const observador = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) accion();
    }, { rootMargin: "600px 0px" });
    observador.observe(el);
    return () => observador.disconnect();
  }, [accion, activo]);
  return nodo;
}

function Mosaico({ publicacion: p, href, alAbrir, textos, prioridad }: { publicacion: Publicacion; href: string; alAbrir: () => void; textos: TextosPublicaciones; prioridad: boolean }) {
  const portada = p.fotos[0];
  const varias = p.fotos.length > 1;
  // Clic normal: abre el visor aquí. Con Ctrl, Cmd o la rueda, el navegador abre el enlace en otra pestaña.
  const alPulsar = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    alAbrir();
  };
  return (
    <li>
      <a
        href={href}
        onClick={alPulsar}
        className="group relative block aspect-square overflow-hidden bg-superficie focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-lago-500"
      >
        {portada && (
          <FotoSuave
            src={portada.url}
            alt={varias ? `${textoAlternativo(p, textos)} (${interpolar(textos.variasFotos, { n: p.fotos.length })})` : textoAlternativo(p, textos)}
            fill
            sizes={`(min-width: 960px) 300px, ${enCelular(33)}`}
            priority={prioridad}
            className="object-cover transition-[scale] duration-700 ease-salida group-hover:scale-[1.04]"
            onLoad={(e) => recordarProporcion(portada.url, e)}
          />
        )}
        {varias && <IconoVarias className="absolute top-2 right-2 size-5 text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.5)] sm:top-2.5 sm:right-2.5" />}
        {/* Al pasar el mouse: se oscurece un poco y dice dónde fue, como los "me gusta" de Instagram. */}
        <span aria-hidden className="pointer-events-none absolute inset-0 hidden items-end bg-black/0 p-3 transition-colors duration-300 group-hover:bg-black/30 sm:flex">
          {p.lugar && (
            <span className="flex min-w-0 translate-y-1 items-center gap-1 text-sm font-semibold text-white opacity-0 transition-[opacity,translate] duration-300 ease-salida group-hover:translate-y-0 group-hover:opacity-100">
              <Icono nombre="lugares" className="size-4 shrink-0" strokeWidth={2.25} />
              <span className="truncate">{p.lugar.nombre}</span>
            </span>
          )}
        </span>
      </a>
    </li>
  );
}

/** Dos cuadros superpuestos: la marca de "esta publicación tiene varias fotos". */
function IconoVarias({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path d="M8.25 3.5h9a3.25 3.25 0 0 1 3.25 3.25v9" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      <rect x="3.5" y="7.5" width="13" height="13" rx="2.75" fill="currentColor" />
    </svg>
  );
}

function SinPublicaciones({ esPropio, nombre, textos }: { esPropio: boolean; nombre: string; textos: TextosPublicaciones }) {
  const ruta = useRuta();
  if (!esPropio) return <VacioConIcono icono={<Camera />} titulo={textos.vacio} texto={interpolar(textos.vacioAyuda, { nombre })} />;
  return (
    <VacioConIcono
      icono={<Icono nombre="nuevaFoto" />}
      titulo={textos.vacioPropio}
      texto={textos.vacioPropioAyuda}
      accion={
        <Link href={ruta("/anfitrion/publicaciones/nueva")} className={cn(botonVariantes(), "mt-2")}>
          {textos.nueva}
        </Link>
      }
    />
  );
}
