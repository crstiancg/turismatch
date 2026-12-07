"use client";

import Link from "next/link";
import { Maximize2, Minus, X } from "lucide-react";
import { useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { interpolar } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { Conversacion } from "./conversacion";
import { botonIconoChat } from "./panel-mensajes";

type Textos = Diccionario["chat"];

/**
 * Una conversación en su propia ventanita abajo, dentro del espacio de la columna de mensajes (plegada mientras tanto),
 * como los chats de Messenger y LinkedIn: se minimiza a su cabecera o se cierra.
 */
export function VentanaChat({
  c,
  minimizada,
  alMinimizar,
  alRestaurar,
  alCerrar,
  alVolver,
  otrosNoLeidos,
  textos,
  textosReportes,
}: {
  c: Esquemas["ConversacionResumen"];
  minimizada: boolean;
  alMinimizar: () => void;
  alRestaurar: () => void;
  alCerrar: () => void;
  /** Mostrar la bandeja para ir a otra conversación. */
  alVolver: () => void;
  otrosNoLeidos: number;
  textos: Textos;
  textosReportes: Diccionario["reportes"];
}) {
  const ruta = useRuta();
  const t = textos.flotante;
  const cerrar = (
    <button type="button" onClick={alCerrar} aria-label={t.cerrar} title={t.cerrar} className={botonIconoChat}>
      <X aria-hidden className="size-[1.125rem]" />
    </button>
  );

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape") alCerrar();
      }}
      className={cn(
        "fixed right-2 bottom-0 z-30 hidden w-[21rem] flex-col overflow-hidden rounded-t-xl border border-b-0 border-linea bg-fondo lg:flex",
        "shadow-[0_8px_40px_-8px_rgb(0_0_0/0.22)] dark:border-white/10 dark:bg-superficie dark:shadow-[0_8px_40px_-8px_rgb(0_0_0/0.8)]",
        !minimizada && "h-[min(29rem,calc(100dvh-5rem))]",
      )}
    >
      {minimizada ? (
        <div className="flex h-12 items-center gap-1 pr-1.5">
          <button
            type="button"
            onClick={alRestaurar}
            aria-label={interpolar(t.restaurar, { nombre: c.otraPersona.nombre })}
            className="flex h-full min-w-0 flex-1 items-center gap-2 pl-2.5 text-left hover:bg-tinta/[0.03]"
          >
            <Avatar nombre={c.otraPersona.nombre} fotoUrl={c.otraPersona.fotoUrl} tamano="sm" />
            <span className="truncate text-[0.95rem] font-semibold">{c.otraPersona.nombre}</span>
            {c.noLeidos > 0 && <span aria-hidden className="size-2 shrink-0 rounded-full bg-lago-500" />}
          </button>
          {cerrar}
        </div>
      ) : (
        <Conversacion
          key={c.id}
          c={c}
          compacta
          enfocar
          alVolver={alVolver}
          otrosNoLeidos={otrosNoLeidos}
          textos={textos}
          textosReportes={textosReportes}
          acciones={
            <span className="flex shrink-0 items-center">
              <Link href={`${ruta("/mensajes")}?c=${c.id}`} aria-label={t.pantallaCompleta} title={t.pantallaCompleta} className={botonIconoChat}>
                <Maximize2 aria-hidden className="size-4" />
              </Link>
              <button type="button" onClick={alMinimizar} aria-label={t.minimizar} title={t.minimizar} className={botonIconoChat}>
                <Minus aria-hidden className="size-[1.125rem]" />
              </button>
              {cerrar}
            </span>
          }
        />
      )}
    </div>
  );
}
