"use client";

import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CalendarX,
  Heart,
  MessageCircle,
  PartyPopper,
  ShieldAlert,
  Sparkles,
  Star,
  UserMinus,
  UserPlus,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { useIdioma, useRuta } from "@/components/app/contexto";
import type { Diccionario } from "@/i18n/diccionarios";
import { momento, relativo } from "@/lib/formato";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { destinoDeAviso, partesDeAviso, type Aviso, type TipoAviso } from "./avisos";
import { useMarcarAvisos } from "./use-avisos";

/**
 * Cada tipo de aviso con su ícono y su color de la marca, como stickers: se reconoce de qué va sin leerlo.
 * Lo bueno en colores vivos (aceptado, verificado), lo que pide atención en naranja o rosado.
 */
const ESTILO: Record<TipoAviso, { icono: LucideIcon; tono: string }> = {
  BIENVENIDA: { icono: Sparkles, tono: "bg-inti-500 text-chicha-950" },
  VERIFICACION_APROBADA: { icono: BadgeCheck, tono: "bg-lago-500 text-white" },
  VERIFICACION_RECHAZADA: { icono: ShieldAlert, tono: "bg-acento-500 text-white" },
  SOLICITUD_RECIBIDA: { icono: UserPlus, tono: "bg-violeta-500 text-white" },
  SOLICITUD_ACEPTADA: { icono: PartyPopper, tono: "bg-musgo-400 text-chicha-950" },
  SOLICITUD_RECHAZADA: { icono: XCircle, tono: "bg-chicha-200 text-chicha-900" },
  SOLICITUD_CANCELADA_POR_VIAJERO: { icono: UserMinus, tono: "bg-naranja-500 text-white" },
  SOLICITUD_CANCELADA_POR_OFERTA: { icono: CalendarX, tono: "bg-naranja-500 text-white" },
  SOLICITUD_COMPLETADA: { icono: Star, tono: "bg-inti-500 text-chicha-950" },
  MENSAJE_NUEVO: { icono: MessageCircle, tono: "bg-turquesa-400 text-chicha-950" },
  RESENA_RECIBIDA: { icono: Heart, tono: "bg-acento-500 text-white" },
};

/** Un aviso: su sticker, el texto con la salida resaltada y hace cuánto. Al tocarlo se marca como leído y lleva a lo que avisa. */
export function FilaAviso({ aviso: a, textos, compacta = false }: { aviso: Aviso; textos: Diccionario["avisos"]; compacta?: boolean }) {
  const idioma = useIdioma();
  const ruta = useRuta();
  const router = useRouter();
  const cuentaId = useSesion((s) => s.cuenta?.id ?? "");
  const marcar = useMarcarAvisos();
  const { icono: Icono, tono } = ESTILO[a.tipo];
  const { antes, resaltado, despues } = partesDeAviso(a, textos.tipos);

  const abrir = () => {
    if (!a.leida) marcar.una.mutate(a.id);
    router.push(ruta(destinoDeAviso(a, cuentaId)));
  };

  return (
    <button
      type="button"
      onClick={abrir}
      className={cn(
        "group flex w-full items-start gap-3.5 rounded-2xl text-left transition-colors duration-200 hover:bg-superficie focus-visible:outline-2 focus-visible:outline-lago-500",
        compacta ? "px-3 py-3" : "px-4 py-3.5",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex shrink-0 -rotate-3 items-center justify-center rounded-2xl transition-transform duration-300 ease-resorte group-hover:rotate-0",
          compacta ? "size-11" : "size-12",
          tono,
          a.leida && "opacity-80",
        )}
      >
        <Icono className={compacta ? "size-5" : "size-[1.375rem]"} strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-pretty", compacta ? "text-[0.95rem] leading-snug" : "leading-snug", a.leida ? "text-tinta-suave" : "text-tinta")}>
          {antes}
          {resaltado && <strong className="font-bold text-tinta">{resaltado}</strong>}
          {despues}
        </span>
        <time
          dateTime={a.creadaEn}
          title={momento(a.creadaEn, idioma)}
          className={cn("mt-1 block text-sm", a.leida ? "text-tinta-suave" : "font-semibold text-lago-600 dark:text-lago-400")}
        >
          {relativo(a.creadaEn, idioma)}
        </time>
      </span>
      {!a.leida && (
        <span className="mt-2 size-2.5 shrink-0 rounded-full bg-lago-500">
          <span className="sr-only">{textos.noLeido}</span>
        </span>
      )}
    </button>
  );
}
