"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CheckCheck, ChevronDown, ChevronUp, Maximize2, PanelRightClose } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { useSesion } from "@/lib/sesion/almacen";
import { useMedia } from "@/lib/use-media";
import { usePreferencia } from "@/lib/use-preferencia";
import { cn } from "@/lib/utils";
import { AvisosAgrupados, SinAvisos } from "./avisos-agrupados";
import { useAvisos, useAvisosNoLeidos, useMarcarAvisos } from "./use-avisos";

type Textos = Diccionario["avisos"];

/** Desde aquí hay sitio para una columna a la derecha sin apretar el contenido (barra izquierda + 22rem). */
const PANTALLA_ANCHA = "(min-width: 100rem)";

const botonIcono =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-tinta-suave hover:bg-tinta/5 hover:text-tinta focus-visible:outline-2 focus-visible:outline-lago-500";

/**
 * Los avisos siempre a mano en escritorio, en el lugar que tenían los mensajes mientras el chat está apagado
 * (`CHAT_ACTIVO` en `lib/funciones.ts`):
 * - Pantalla ancha: columna fija a la derecha, de arriba abajo. Se puede ocultar (se recuerda) y queda una barra abajo.
 * - Escritorio más angosto: barra abajo a la derecha que se abre en una ventana.
 * En el celular no aparece (los avisos están en la campana de la cabecera), ni dentro de /avisos.
 */
export function AvisosAcoplados({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const camino = usePathname();
  const conSesion = useSesion((s) => s.estado === "autenticado");
  const ancha = useMedia(PANTALLA_ANCHA);
  const [lateralOculto, setLateralOculto] = usePreferencia("turismomach.avisos-lateral-oculto");
  const [abierta, setAbierta] = useState(false);
  const noLeidos = useAvisosNoLeidos();
  const barra = useRef<HTMLButtonElement>(null);
  const devolverFoco = useRef(false);
  const modo = ancha && !lateralOculto ? "lateral" : abierta ? "ventana" : "barra";

  // Al ocultar, el foco vuelve a la barra.
  useEffect(() => {
    if (modo === "barra" && devolverFoco.current) {
      devolverFoco.current = false;
      barra.current?.focus();
    }
  }, [modo]);

  if (!conSesion || camino.startsWith(ruta("/avisos"))) return null;

  const ocultar = () => {
    devolverFoco.current = true;
    if (modo === "lateral") setLateralOculto(true);
    else setAbierta(false);
  };

  if (modo === "lateral") {
    return (
      <aside aria-label={textos.titulo} className="sticky top-0 hidden h-dvh w-[22rem] shrink-0 flex-col border-l border-linea pt-6 lg:flex">
        <PanelAvisos
          textos={textos}
          lateral
          ocultar={
            <button type="button" onClick={ocultar} aria-label={textos.flotante.ocultar} title={textos.flotante.ocultar} className={botonIcono}>
              <PanelRightClose aria-hidden className="size-[1.125rem]" />
            </button>
          }
        />
      </aside>
    );
  }

  return (
    <section
      aria-label={textos.titulo}
      onKeyDown={(e) => e.key === "Escape" && modo === "ventana" && ocultar()}
      className={cn(
        "fixed right-6 bottom-0 z-30 hidden w-[22rem] flex-col overflow-hidden rounded-t-2xl border border-b-0 border-linea bg-fondo lg:flex",
        "shadow-[0_8px_40px_-8px_rgb(0_0_0/0.18)] dark:border-white/10 dark:bg-superficie dark:shadow-[0_8px_40px_-8px_rgb(0_0_0/0.8)]",
        modo === "ventana" && "max-h-[min(36rem,calc(100dvh-4rem))]",
      )}
    >
      {modo === "barra" ? (
        <button
          ref={barra}
          type="button"
          onClick={() => (ancha ? setLateralOculto(false) : setAbierta(true))}
          aria-expanded={false}
          aria-label={textos.flotante.abrir}
          className="flex h-12 w-full items-center gap-2.5 px-4 text-left hover:bg-tinta/[0.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lago-500"
        >
          <Bell aria-hidden className="size-5" strokeWidth={1.8} />
          <span className="flex-1 text-[0.95rem] font-semibold">{textos.titulo}</span>
          <Contador n={noLeidos.data ?? 0} etiqueta={textos.noLeido} />
          <ChevronUp aria-hidden className="size-[1.125rem] text-tinta-suave" />
        </button>
      ) : (
        <PanelAvisos
          textos={textos}
          ocultar={
            <button type="button" onClick={ocultar} aria-label={textos.flotante.ocultar} title={textos.flotante.ocultar} className={botonIcono}>
              <ChevronDown aria-hidden className="size-[1.125rem]" />
            </button>
          }
        />
      )}
    </section>
  );
}

function Contador({ n, etiqueta }: { n: number; etiqueta: string }) {
  if (n <= 0) return null;
  return (
    <span className="min-w-5 rounded-full bg-acento-500 px-1.5 text-center text-[0.7rem] leading-5 font-semibold text-white tabular-nums">
      <span className="sr-only">{etiqueta}: </span>
      {n > 99 ? "99+" : n}
    </span>
  );
}

/** Cabecera (marcar todo, ver todos, ocultar) y la lista de los últimos avisos, con su carga, error y vacío. */
function PanelAvisos({ textos, lateral = false, ocultar }: { textos: Textos; lateral?: boolean; ocultar: ReactNode }) {
  const comun = useComun();
  const ruta = useRuta();
  const avisos = useAvisos(0);
  const marcar = useMarcarAvisos();
  const noLeidos = avisos.data?.content.filter((a) => !a.leida).length ?? 0;
  const hayNoLeidos = noLeidos > 0;

  return (
    <>
      <header className={cn("flex shrink-0 items-center gap-1", lateral ? "h-10 px-5" : "h-14 border-b border-linea pr-3 pl-4")}>
        <h2 className={cn("flex flex-1 items-center gap-2 font-extrabold tracking-tight", lateral ? "text-xl" : "text-base")}>
          {textos.titulo}
          <Contador n={noLeidos} etiqueta={textos.noLeido} />
        </h2>
        {hayNoLeidos && (
          <button
            type="button"
            onClick={() => marcar.todas.mutate()}
            disabled={marcar.todas.isPending}
            aria-label={textos.marcarTodos}
            title={textos.marcarTodos}
            className={cn(botonIcono, "disabled:opacity-50")}
          >
            <CheckCheck aria-hidden className="size-[1.125rem]" />
          </button>
        )}
        <Link href={ruta("/avisos")} aria-label={textos.flotante.verTodos} title={textos.flotante.verTodos} className={botonIcono}>
          <Maximize2 aria-hidden className="size-4" />
        </Link>
        {ocultar}
      </header>
      <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", lateral ? "mt-4" : "")}>
        {avisos.isPending ? (
          <div aria-hidden className="flex flex-col gap-5 px-5 py-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3.5">
                <span className="size-11 shrink-0 animate-pulse rounded-2xl bg-superficie" />
                <span className="flex flex-1 flex-col gap-2 pt-1">
                  <span className="h-3.5 animate-pulse rounded-full bg-superficie" />
                  <span className="h-3.5 w-2/3 animate-pulse rounded-full bg-superficie" />
                </span>
              </div>
            ))}
          </div>
        ) : avisos.isError ? (
          <div className="flex flex-col items-start gap-2 px-5 py-4 text-sm">
            <p className="text-tinta-suave">{mensajeDeError(avisos.error, comun.errorGenerico)}</p>
            <button type="button" onClick={() => avisos.refetch()} className="font-medium text-lago-600 hover:underline dark:text-lago-400">
              {comun.reintentar}
            </button>
          </div>
        ) : avisos.data.content.length === 0 ? (
          <SinAvisos textos={textos} className="px-6 py-10" />
        ) : (
          <div className={lateral ? "px-2 pb-6" : "px-1 py-2"}>
            <AvisosAgrupados avisos={avisos.data.content} textos={textos} compacta />
          </div>
        )}
      </div>
    </>
  );
}
