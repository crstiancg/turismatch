"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useIdioma } from "@/components/app/contexto";
import { Esqueleto } from "@/components/ui/estados";
import { FotoSuave } from "@/components/ui/foto-suave";
import { locale } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { enCelular } from "@/lib/tamano-foto";

/**
 * Salidas en rejilla de fotos, como las publicaciones de un perfil (mismas medidas: 3 columnas, cuadradas, pegadas y
 * de borde a borde en el celular). Se usa en el perfil de anfitrión y en el perfil propio.
 */
export function RejillaMosaicos({ children, cargando }: { children?: ReactNode; cargando?: boolean }) {
  return (
    <ul aria-busy={cargando || undefined} className="-mx-4 grid grid-cols-3 gap-0.5 sm:mx-0 sm:gap-1 sm:overflow-hidden sm:rounded-xl">
      {cargando
        ? Array.from({ length: 6 }, (_, i) => (
            <li key={i}>
              <Esqueleto className="aspect-square rounded-none" />
            </li>
          ))
        : children}
    </ul>
  );
}

/**
 * Una salida en la rejilla: la foto, la fecha en un sticker amarillo y el título en una pastilla (se lee también en el
 * celular, donde no hay "hover"). `insignia` va arriba a la derecha (cupos, pendiente…).
 */
export function MosaicoSalida({
  href,
  titulo,
  lugar,
  fotoUrl,
  inicio,
  zonaHoraria,
  insignia,
  detalle,
  apagada = false,
}: {
  href: string;
  titulo: string;
  lugar: string;
  fotoUrl?: string;
  inicio: string;
  zonaHoraria: string;
  insignia?: ReactNode;
  /** Se suma a la etiqueta accesible (p. ej. "pendiente" o "sin cupos"). */
  detalle?: string;
  apagada?: boolean;
}) {
  const idioma = useIdioma();
  const dia = new Intl.DateTimeFormat(locale(idioma), { weekday: "short", day: "numeric", month: "short", timeZone: zonaHoraria }).format(new Date(inicio));
  return (
    <li>
      <Link
        href={href}
        aria-label={[titulo, lugar, dia, detalle].filter(Boolean).join(", ")}
        className="group relative block aspect-square overflow-hidden bg-superficie focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-lago-500"
      >
        {fotoUrl && (
          <FotoSuave
            src={fotoUrl}
            alt=""
            fill
            sizes={`(min-width: 1024px) 18rem, ${enCelular(33)}`}
            className={cn("object-cover transition-[scale] duration-500 ease-salida group-hover:scale-105", apagada && "grayscale-[0.6]")}
          />
        )}
        <span aria-hidden className="absolute top-1.5 left-1.5 -rotate-3 rounded-lg bg-inti-500 px-1.5 py-0.5 text-[0.65rem] font-extrabold text-chicha-950 sm:top-2.5 sm:left-2.5 sm:px-2 sm:text-sm">
          {dia}
        </span>
        {insignia && (
          <span aria-hidden className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5">
            {insignia}
          </span>
        )}
        <span aria-hidden className="absolute inset-x-1.5 bottom-1.5 sm:inset-x-2.5 sm:bottom-2.5">
          <span className="line-clamp-2 w-fit rounded-xl bg-white px-2 py-1 text-[0.7rem] leading-tight font-bold text-chicha-950 sm:px-2.5 sm:text-sm">{titulo}</span>
        </span>
      </Link>
    </li>
  );
}

/** La pastilla oscura de la esquina (cupos, pendiente). En el celular solo el ícono y el número. */
export function InsigniaMosaico({ icono, corto, largo, tono = "oscuro" }: { icono: ReactNode; corto?: string; largo: string; tono?: "oscuro" | "acento" }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.7rem] font-bold text-white sm:text-xs [&_svg]:size-3", tono === "acento" ? "bg-acento-500" : "bg-chicha-950/85")}>
      {icono}
      {corto && <span className="sm:hidden">{corto}</span>}
      <span className="hidden sm:inline">{largo}</span>
    </span>
  );
}
