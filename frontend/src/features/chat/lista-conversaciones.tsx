"use client";

import { useIdioma } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { hora } from "@/lib/formato";
import { cn } from "@/lib/utils";

type Textos = Diccionario["chat"];
type Conversacion = Esquemas["ConversacionResumen"];

/** Las conversaciones, la más reciente arriba. La usan la página de mensajes y el panel flotante. */
export function ListaConversaciones({ conversaciones, activa, alAbrir, textos }: { conversaciones: Conversacion[]; activa: string | null; alAbrir: (id: string) => void; textos: Textos }) {
  const idioma = useIdioma();
  return (
    <ul className="flex flex-col">
      {conversaciones.map((c) => (
        <li key={c.id}>
          <button
            type="button"
            onClick={() => alAbrir(c.id)}
            aria-current={c.id === activa ? "true" : undefined}
            className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-tinta/5", c.id === activa && "bg-tinta/[0.07]")}
          >
            <Avatar nombre={c.otraPersona.nombre} fotoUrl={c.otraPersona.fotoUrl} />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className={cn("truncate", c.noLeidos > 0 && "font-semibold")}>{c.otraPersona.nombre}</span>
                {c.ultimoMensaje && <span className="shrink-0 text-xs text-tinta-suave">{hora(c.ultimoMensaje.enviadoEn, idioma)}</span>}
              </span>
              <span className="block truncate text-xs text-tinta-suave">{c.ofertaTitulo}</span>
              <span className="flex items-center justify-between gap-2">
                <span className={cn("truncate text-sm", c.noLeidos > 0 ? "text-tinta" : "text-tinta-suave")}>{c.ultimoMensaje?.texto ?? textos.sinMensajes}</span>
                {c.noLeidos > 0 && (
                  <span className="min-w-5 shrink-0 rounded-full bg-lago-500 px-1.5 text-center text-xs leading-5 font-semibold text-white">
                    <span className="sr-only">{textos.noLeidos}: </span>
                    {c.noLeidos}
                  </span>
                )}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
