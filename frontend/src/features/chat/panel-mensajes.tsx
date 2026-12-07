"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Maximize2, Search } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import { ErrorCarga, Esqueleto } from "@/components/ui/estados";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { cn } from "@/lib/utils";
import { Conversacion } from "./conversacion";
import { ListaConversaciones } from "./lista-conversaciones";
import { useBandeja } from "./use-chat";
import { useMensajesNoLeidos } from "./use-no-leidos";

type Textos = Diccionario["chat"];

export const botonIcono =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-tinta-suave hover:bg-tinta/5 hover:text-tinta focus-visible:outline-2 focus-visible:outline-lago-500";

/** Los botones de la cabecera de un chat van en el color de acción, como en Messenger. */
export const botonIconoChat =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-lago-500 hover:bg-tinta/5 focus-visible:outline-2 focus-visible:outline-lago-500 dark:text-lago-400";

export function NoLeidos({ n, etiqueta }: { n: number; etiqueta: string }) {
  if (n <= 0) return null;
  return (
    <span className="min-w-5 rounded-full bg-acento-500 px-1.5 text-center text-[0.7rem] leading-5 font-semibold text-white tabular-nums">
      <span className="sr-only">{etiqueta}: </span>
      {n > 99 ? "99+" : n}
    </span>
  );
}

// Sin mayúsculas ni tildes: "maria" encuentra a "María".
const normalizar = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/**
 * Lo de adentro de la mensajería acoplada: cabecera, buscador y bandeja, o la conversación elegida.
 * - `lateral`: columna fija a la derecha en pantallas anchas; solo la bandeja (la conversación va en `VentanaChat`).
 * - `flotante`: ventana abajo a la derecha; al abrir una conversación, esta ocupa la ventana.
 * `acciones` son los botones propios de cada variante (minimizar).
 * `plegable` (solo en la columna, con un chat abierto): la cabecera y el buscador quedan siempre arriba
 * y la lista se despliega desde ahí; `espacioAbajo` deja sitio para la ventana del chat.
 */
export function PanelMensajes({
  variante,
  activaId,
  alElegir,
  acciones,
  plegable,
  textos,
  textosReportes,
}: {
  variante: "lateral" | "flotante";
  activaId: string | null;
  alElegir: (id: string | null) => void;
  acciones: ReactNode;
  plegable?: { abierta: boolean; alCambiar: (abierta: boolean) => void; espacioAbajo: string };
  textos: Textos;
  textosReportes: Diccionario["reportes"];
}) {
  const comun = useComun();
  const ruta = useRuta();
  const bandeja = useBandeja();
  const noLeidos = useMensajesNoLeidos();
  const [busqueda, setBusqueda] = useState("");
  const lateral = variante === "lateral";

  const conversaciones = bandeja.data?.content ?? [];
  const activa = conversaciones.find((c) => c.id === activaId) ?? null;
  const q = normalizar(busqueda.trim());
  const filtradas = q ? conversaciones.filter((c) => normalizar(`${c.otraPersona.nombre} ${c.ofertaTitulo}`).includes(q)) : conversaciones;

  const listaVisible = !plegable || plegable.abierta;
  const cabecera = (
    <header className={cn("flex shrink-0 items-center gap-2", lateral ? "h-10 px-5" : "h-14 border-b border-linea pr-3 pl-4")}>
      <h2 className={cn("flex-1 font-semibold", lateral ? "text-lg tracking-tight" : "text-[0.95rem]")}>{textos.titulo}</h2>
      <NoLeidos n={noLeidos.data ?? 0} etiqueta={textos.noLeidos} />
      {plegable && (
        <button
          type="button"
          onClick={() => plegable.alCambiar(!plegable.abierta)}
          aria-expanded={plegable.abierta}
          aria-controls="lista-mensajes"
          aria-label={plegable.abierta ? textos.flotante.ocultarLista : textos.flotante.mostrarLista}
          title={plegable.abierta ? textos.flotante.ocultarLista : textos.flotante.mostrarLista}
          className={botonIcono}
        >
          {plegable.abierta ? <ChevronUp aria-hidden className="size-[1.125rem]" /> : <ChevronDown aria-hidden className="size-[1.125rem]" />}
        </button>
      )}
      <Link href={ruta("/mensajes")} aria-label={textos.flotante.verTodos} title={textos.flotante.verTodos} className={botonIcono}>
        <Maximize2 aria-hidden className="size-4" />
      </Link>
      {acciones}
    </header>
  );

  // En la columna, la conversación se abre aparte (VentanaChat); en la ventana flotante, en su lugar.
  if (activa && !lateral) {
    return (
      <Conversacion
        key={activa.id}
        c={activa}
        compacta
        enfocar
        alVolver={() => alElegir(null)}
        otrosNoLeidos={Math.max(0, (noLeidos.data ?? 0) - activa.noLeidos)}
        textos={textos}
        textosReportes={textosReportes}
        acciones={
          <span className="flex shrink-0 items-center">
            <Link href={`${ruta("/mensajes")}?c=${activa.id}`} aria-label={textos.flotante.pantallaCompleta} title={textos.flotante.pantallaCompleta} className={botonIconoChat}>
              <Maximize2 aria-hidden className="size-4" />
            </Link>
            {acciones}
          </span>
        }
      />
    );
  }

  return (
    <>
      {cabecera}
      <div className={cn("shrink-0", lateral ? "px-4 pt-4 pb-2" : "px-3 pt-3 pb-1")}>
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-tinta-suave" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              plegable?.alCambiar(true);
            }}
            onFocus={() => plegable?.alCambiar(true)}
            placeholder={textos.flotante.buscar}
            aria-label={textos.flotante.buscar}
            className="h-9 w-full rounded-full bg-tinta/[0.06] pr-3 pl-9 text-sm outline-none placeholder:text-tinta-suave focus-visible:outline-2 focus-visible:outline-lago-500/50"
          />
        </div>
      </div>
      <div id="lista-mensajes" hidden={!listaVisible} className={cn("min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]", lateral ? "px-2 pb-4" : "p-1.5", plegable?.espacioAbajo)}>
        {bandeja.isPending ? (
          <div className="flex flex-col gap-1.5 p-1.5">
            <Esqueleto className="h-16" />
            <Esqueleto className="h-16" />
            <Esqueleto className="h-16" />
          </div>
        ) : bandeja.isError ? (
          <ErrorCarga mensaje={mensajeDeError(bandeja.error, comun.errorGenerico)} reintentar={() => bandeja.refetch()} textoReintentar={comun.reintentar} />
        ) : conversaciones.length === 0 ? (
          <div className="flex flex-col gap-2 px-3 py-8 text-sm">
            <p className="font-semibold">{textos.vacio}</p>
            <p className="text-pretty text-tinta-suave">{textos.vacioAyuda}</p>
            <Link href={ruta("/ofertas")} className="mt-1 font-medium text-lago-600 hover:underline dark:text-lago-400">
              {textos.explorar}
            </Link>
          </div>
        ) : filtradas.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-tinta-suave">{textos.flotante.sinResultados}</p>
        ) : (
          <ListaConversaciones conversaciones={filtradas} activa={lateral ? activaId : null} alAbrir={alElegir} textos={textos} />
        )}
      </div>
    </>
  );
}
