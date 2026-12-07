"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, SendHorizontal } from "lucide-react";
import { toast } from "sonner";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { Boton } from "@/components/ui/boton";
import { ErrorCarga, Esqueleto } from "@/components/ui/estados";
import { BotonReportar } from "@/features/moderacion/boton-reportar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { hora, momento } from "@/lib/formato";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { agruparMensajes } from "./agrupar-mensajes";
import { useEnviarMensaje, useMarcarLeida, useMensajes } from "./use-chat";

type Textos = Diccionario["chat"];
type ConversacionResumen = Esquemas["ConversacionResumen"];

/**
 * Una conversación: cabecera, mensajes y caja para escribir. `acciones` va a la derecha de la cabecera
 * (en el panel flotante: abrir en pantalla completa y cerrar); `alVolver` muestra la flecha para volver a la bandeja
 * (en la página, solo en el celular), con `otrosNoLeidos` al lado: lo que te espera en las demás conversaciones.
 * Los fondos son transparentes sobre `tinta` para verse igual sobre la página o sobre un panel elevado.
 */
export function Conversacion({ c, alVolver, otrosNoLeidos = 0, acciones, compacta = false, enfocar = false, textos, textosReportes }: { c: ConversacionResumen; alVolver?: () => void; otrosNoLeidos?: number; acciones?: ReactNode; compacta?: boolean; enfocar?: boolean; textos: Textos; textosReportes: Diccionario["reportes"] }) {
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const yo = useSesion((s) => s.cuenta?.id);
  const mensajes = useMensajes(c.id);
  const enviar = useEnviarMensaje(c.id);
  const { mutate: marcarLeida } = useMarcarLeida();
  const [texto, setTexto] = useState("");
  const fondo = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const idCampo = useId();
  const campo = useRef<HTMLTextAreaElement>(null);

  // En el panel flotante, al abrir una conversación se puede escribir de inmediato.
  useEffect(() => {
    if (enfocar) campo.current?.focus();
  }, [enfocar]);

  // De más antiguo a más nuevo para mostrar.
  const lista = useMemo(() => (mensajes.data ? mensajes.data.pages.flat().toReversed() : []), [mensajes.data]);
  const ultimoId = lista.at(-1)?.id;

  // Al abrir y con cada mensaje nuevo: bajar al final y marcar como leída.
  useLayoutEffect(() => {
    fondo.current?.scrollIntoView({ block: "end" });
  }, [ultimoId]);
  // Una sola vez por mensaje nuevo: dos marcas a la vez chocan en el servidor (409 por bloqueo optimista),
  // y eso pasaba al reabrir un chat con los mensajes ya en caché (React monta dos veces en desarrollo).
  const marcado = useRef<string | null>(null);
  useEffect(() => {
    if (!ultimoId || marcado.current === ultimoId) return;
    marcado.current = ultimoId;
    marcarLeida(c.id);
  }, [ultimoId, c.id, marcarLeida]);

  const alEnviar = () => {
    const t = texto.trim();
    if (!t) return;
    enviar.mutate(t, { onSuccess: () => setTexto(""), onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) });
  };

  const perfil = c.soyAnfitrion ? null : ruta(`/anfitriones/${c.otraPersona.id}`);

  const grupos = agruparMensajes(lista, yo);
  const ultimoEsMio = grupos.at(-1)?.mio ?? false;

  return (
    <section aria-label={c.otraPersona.nombre} className="flex h-full min-h-0 flex-col">
      <header className={cn("flex shrink-0 items-center border-b border-linea", compacta ? "h-12 gap-2 pr-1.5 pl-2.5" : "gap-3 px-4 py-3")}>
        {alVolver && (
          <button
            type="button"
            onClick={alVolver}
            aria-label={otrosNoLeidos > 0 ? `${textos.volver} (${otrosNoLeidos} ${textos.noLeidos.toLowerCase()})` : textos.volver}
            title={textos.volver}
            className={cn("-ml-1 inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-0.5 rounded-full px-1 text-lago-500 hover:bg-tinta/5 dark:text-lago-400", !compacta && "md:hidden")}
          >
            <ArrowLeft aria-hidden className="size-[1.125rem]" />
            {otrosNoLeidos > 0 && (
              <span aria-hidden className="min-w-5 rounded-full bg-acento-500 px-1.5 text-center text-[0.7rem] leading-5 font-semibold text-white tabular-nums">
                {otrosNoLeidos > 99 ? "99+" : otrosNoLeidos}
              </span>
            )}
          </button>
        )}
        <Avatar nombre={c.otraPersona.nombre} fotoUrl={c.otraPersona.fotoUrl} tamano="sm" />
        <div className="min-w-0 flex-1 leading-tight">
          {perfil ? (
            <Link href={perfil} className={cn("block truncate font-semibold hover:underline", compacta && "text-[0.95rem]")}>
              {c.otraPersona.nombre}
            </Link>
          ) : (
            <p className={cn("truncate font-semibold", compacta && "text-[0.95rem]")}>{c.otraPersona.nombre}</p>
          )}
          <p className="truncate text-xs text-tinta-suave">{c.ofertaTitulo}</p>
        </div>
        {acciones}
      </header>

      <div ref={caja} className={cn("flex-1 overflow-y-auto [scrollbar-width:thin]", compacta ? "px-2.5 pt-2 pb-3" : "px-4 py-4")} aria-live="polite" aria-relevant="additions">
        {mensajes.hasNextPage && (
          <div className="mb-2 flex justify-center">
            <Boton variante="fantasma" tamano="sm" cargando={mensajes.isFetchingNextPage} onClick={() => mensajes.fetchNextPage()}>
              {textos.anteriores}
            </Boton>
          </div>
        )}
        {mensajes.isPending ? (
          <Esqueleto className="h-32" />
        ) : mensajes.isError ? (
          <ErrorCarga mensaje={mensajeDeError(mensajes.error, comun.errorGenerico)} reintentar={() => mensajes.refetch()} textoReintentar={comun.reintentar} />
        ) : lista.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <Avatar nombre={c.otraPersona.nombre} fotoUrl={c.otraPersona.fotoUrl} tamano="ml" />
            <p className="font-semibold">{c.otraPersona.nombre}</p>
            <p className="text-sm text-pretty text-tinta-suave">{textos.empiezaLaConversacion}</p>
          </div>
        ) : (
          // Como en Messenger: fecha y hora centradas entre bloques, rachas con esquinas unidas
          // y el avatar del otro solo junto a su último mensaje de cada racha.
          <ol className="flex flex-col">
            {grupos.map(({ m, mio, separador, primero, ultimo }) => (
              <li key={m.id} className={cn(separador ? "" : primero ? "mt-3" : "mt-0.5")}>
                {separador && <p className="mt-3 mb-3 text-center text-[0.72rem] font-medium text-tinta-suave first:mt-1">{momento(separador, idioma)}</p>}
                <div className={cn("group flex items-end gap-2", mio ? "justify-end" : "justify-start")}>
                  {!mio && (
                    <span aria-hidden className="flex w-6 shrink-0">
                      {ultimo && <Avatar nombre={c.otraPersona.nombre} fotoUrl={c.otraPersona.fotoUrl} tamano="xs" />}
                    </span>
                  )}
                  <p
                    title={momento(m.enviadoEn, idioma)}
                    className={cn(
                      "max-w-[75%] rounded-[1.15rem] px-3 py-[0.45rem] leading-snug whitespace-pre-wrap text-pretty break-words",
                      compacta ? "text-[0.9rem]" : "text-[0.95rem]",
                      mio ? "bg-lago-500 text-white" : "bg-tinta/[0.08]",
                      mio ? [!primero && "rounded-tr-md", !ultimo && "rounded-br-md"] : [!primero && "rounded-tl-md", !ultimo && "rounded-bl-md"],
                    )}
                  >
                    {m.texto}
                    <span className="sr-only"> · {hora(m.enviadoEn, idioma)}</span>
                  </p>
                  {!mio && (
                    <span className="opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                      <BotonReportar tipo="MENSAJE" objetivoId={m.id} textos={textosReportes} compacto />
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
        {ultimoEsMio && <p className="mt-1 text-right text-[0.7rem] text-tinta-suave">{textos.enviado}</p>}
        <div ref={fondo} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          alEnviar();
        }}
        className={cn("flex shrink-0 items-end gap-1.5", compacta ? "px-2.5 pt-1 pb-2.5" : "border-t border-linea p-3")}
      >
        <label htmlFor={idCampo} className="sr-only">
          {textos.escribe}
        </label>
        <textarea
          id={idCampo}
          ref={campo}
          rows={1}
          maxLength={2000}
          value={texto}
          placeholder={textos.escribe}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            // Enter envía; Mayús+Enter hace salto de línea.
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              alEnviar();
            }
          }}
          className={cn(
            "max-h-32 flex-1 resize-none rounded-[1.25rem] bg-tinta/[0.07] px-3.5 outline-none placeholder:text-tinta-suave focus-visible:outline-2 focus-visible:outline-lago-500/50",
            compacta ? "min-h-9 py-[0.45rem] text-[0.9rem]" : "min-h-10 py-2",
          )}
        />
        <button
          type="submit"
          aria-label={textos.enviar}
          disabled={!texto.trim() || enviar.isPending}
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full text-lago-500 hover:bg-tinta/5 focus-visible:outline-2 focus-visible:outline-lago-500 disabled:text-tinta-suave/40 disabled:hover:bg-transparent",
            compacta ? "size-9" : "size-10",
          )}
        >
          <SendHorizontal aria-hidden className="size-5" />
        </button>
      </form>
    </section>
  );
}
