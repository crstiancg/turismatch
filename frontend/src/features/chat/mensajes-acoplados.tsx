"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  MessageCircle,
  PanelRightClose,
} from "lucide-react";
import { useRuta } from "@/components/app/contexto";
import type { Diccionario } from "@/i18n/diccionarios";
import { tienePermiso, useSesion } from "@/lib/sesion/almacen";
import { useMedia } from "@/lib/use-media";
import { usePreferencia } from "@/lib/use-preferencia";
import { NoLeidos, PanelMensajes, botonIcono } from "./panel-mensajes";
import { useBandeja } from "./use-chat";
import { useMensajesNoLeidos } from "./use-no-leidos";
import { VentanaChat } from "./ventana-chat";

type Textos = Diccionario["chat"];

/** Desde aquí hay sitio para una columna de mensajes sin apretar el contenido (barra izquierda + 22rem). */
const PANTALLA_ANCHA = "(min-width: 100rem)";

/**
 * Mensajes siempre a mano en escritorio, como en LinkedIn:
 * - Pantalla ancha: **columna fija a la derecha**, de arriba abajo, en el espacio libre; no tapa nada.
 *   Al abrir una conversación, la columna se pliega: arriba quedan "Mensajes" y el buscador para desplegar
 *   la lista, y abajo, en su espacio, la ventanita del chat (`VentanaChat`) como en Messenger.
 *   Se puede ocultar (se recuerda) y queda la barra de abajo para volver a mostrarla.
 * - Escritorio más angosto: barra abajo a la derecha que se abre en **una** ventana.
 * En el celular, los mensajes son una pantalla, y dentro de /mensajes no se muestra.
 * Vive en el marco de la app, así que sigue igual al navegar.
 */
export function MensajesAcoplados({
  textos,
  textosReportes,
}: {
  textos: Textos;
  textosReportes: Diccionario["reportes"];
}) {
  const ruta = useRuta();
  const camino = usePathname();
  const cuenta = useSesion((s) =>
    s.estado === "autenticado" ? s.cuenta : null,
  );
  const puede = tienePermiso(cuenta, "chat:usar");
  const ancha = useMedia(PANTALLA_ANCHA);
  const [lateralOculto, setLateralOculto] = usePreferencia(
    "turismomach.mensajes-lateral-oculto",
  );
  const [abierta, setAbierta] = useState(false);
  const [activaId, setActivaId] = useState<string | null>(null);
  const [minimizada, setMinimizada] = useState(false);
  const [listaAbierta, setListaAbierta] = useState(false);
  const noLeidos = useMensajesNoLeidos();
  const barra = useRef<HTMLButtonElement>(null);
  const devolverFoco = useRef(false);

  const modo =
    ancha && !lateralOculto ? "lateral" : abierta ? "ventana" : "barra";
  // Misma consulta que usa la bandeja (caché compartida): de aquí sale la conversación de la ventana de chat.
  const bandeja = useBandeja(puede && modo === "lateral" && activaId !== null);

  // Al minimizar, el foco vuelve a la barra.
  useEffect(() => {
    if (modo === "barra" && devolverFoco.current) {
      devolverFoco.current = false;
      barra.current?.focus();
    }
  }, [modo]);

  if (!cuenta || !puede || camino.startsWith(ruta("/mensajes"))) return null;

  const minimizar = () => {
    devolverFoco.current = true;
    if (modo === "lateral") setLateralOculto(true);
    else setAbierta(false);
  };
  const alEscape = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && modo === "ventana") minimizar();
  };
  const props = { activaId, alElegir: setActivaId, textos, textosReportes };
  const elegir = (id: string | null) => {
    setActivaId(id);
    setMinimizada(false);
    setListaAbierta(false);
  };

  if (modo === "lateral") {
    const activa = bandeja.data?.content.find((c) => c.id === activaId) ?? null;
    return (
      <>
        <aside
          aria-label={textos.titulo}
          className="sticky top-0 hidden h-dvh w-[22rem] shrink-0 flex-col border-l border-linea pt-6 lg:flex"
        >
          <PanelMensajes
            variante="lateral"
            {...props}
            alElegir={elegir}
            // Con un chat abierto, la columna se pliega: arriba quedan "Mensajes" y el buscador
            // (para desplegar la lista) y abajo, en su espacio, la ventana del chat.
            plegable={
              activa
                ? {
                    abierta: listaAbierta,
                    alCambiar: setListaAbierta,
                    espacioAbajo: minimizada ? "pb-16" : "pb-[min(30rem,calc(100dvh-4rem))]",
                  }
                : undefined
            }
            acciones={
              <button
                type="button"
                onClick={minimizar}
                aria-label={textos.flotante.ocultar}
                title={textos.flotante.ocultar}
                className={botonIcono}
              >
                <PanelRightClose aria-hidden className="size-[1.125rem]" />
              </button>
            }
          />
        </aside>
        {activa && (
          <VentanaChat
            c={activa}
            minimizada={minimizada}
            alMinimizar={() => setMinimizada(true)}
            alRestaurar={() => setMinimizada(false)}
            alCerrar={() => setActivaId(null)}
            alVolver={() => setListaAbierta(true)}
            otrosNoLeidos={Math.max(0, (noLeidos.data ?? 0) - activa.noLeidos)}
            textos={textos}
            textosReportes={textosReportes}
          />
        )}
      </>
    );
  }

  return (
    <section
      aria-label={textos.titulo}
      onKeyDown={alEscape}
      className={
        "fixed right-6 bottom-0 z-30 hidden w-[22rem] flex-col overflow-hidden rounded-t-2xl border border-b-0 border-linea bg-fondo lg:flex " +
        "shadow-[0_8px_40px_-8px_rgb(0_0_0/0.18)] dark:border-white/10 dark:bg-superficie dark:shadow-[0_8px_40px_-8px_rgb(0_0_0/0.8)] " +
        // La conversación ocupa su alto; la bandeja crece según cuántas haya (sin un hueco vacío).
        (modo === "ventana"
          ? activaId
            ? "h-[min(36rem,calc(100dvh-4rem))]"
            : "max-h-[min(36rem,calc(100dvh-4rem))]"
          : "")
      }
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
          <MessageCircle aria-hidden className="size-5" strokeWidth={1.8} />
          <span className="flex-1 text-[0.95rem] font-semibold">
            {textos.titulo}
          </span>
          <NoLeidos n={noLeidos.data ?? 0} etiqueta={textos.noLeidos} />
          <ChevronUp aria-hidden className="size-[1.125rem] text-tinta-suave" />
        </button>
      ) : (
        <PanelMensajes
          variante="flotante"
          {...props}
          acciones={
            <button
              type="button"
              onClick={minimizar}
              aria-label={textos.flotante.ocultar}
              title={textos.flotante.ocultar}
              className={botonIcono}
            >
              <ChevronDown aria-hidden className="size-[1.125rem]" />
            </button>
          }
        />
      )}
    </section>
  );
}
