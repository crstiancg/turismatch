"use client";

import Link from "next/link";
import { CalendarDays, Clock, MapPin, Star, Users } from "lucide-react";
import { useIdioma, useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { botonVariantes } from "@/components/ui/boton";
import { FotoLugar } from "@/features/lugares/tarjeta-lugar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { duracion, fechaHora, interpolar, relativo } from "@/lib/formato";

export type TextosPublicacion = Diccionario["feed"]["publicacion"];

/**
 * Una experiencia contada como publicación: primero la persona, luego la foto del lugar y al final
 * lo práctico. La persona va arriba porque es lo que distingue a turismomach de un catálogo.
 */
export function Publicacion({
  oferta,
  valoracion,
  textos,
  prioridad = false,
}: {
  oferta: Esquemas["OfertaTarjeta"];
  valoracion?: Esquemas["ResumenResenas"];
  textos: TextosPublicacion;
  prioridad?: boolean;
}) {
  const idioma = useIdioma();
  const ruta = useRuta();
  const href = ruta(`/ofertas/${oferta.id}`);
  const van = oferta.cuposTotales - oferta.cuposDisponibles;
  const agotada = oferta.cuposDisponibles === 0;

  return (
    <article className="flex flex-col gap-3 border-b border-linea pb-8">
      <header className="flex items-center gap-3 px-4 sm:px-0">
        <Link href={ruta(`/anfitriones/${oferta.anfitrion.id}`)} className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500">
          <Avatar nombre={oferta.anfitrion.nombre} fotoUrl={oferta.anfitrion.fotoUrl} tamano="md" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-sm font-semibold">
            <Link href={ruta(`/anfitriones/${oferta.anfitrion.id}`)} className="truncate hover:underline">
              {oferta.anfitrion.nombre}
            </Link>
            <Verificado etiqueta={textos.verificado} />
          </p>
          <Link href={ruta(`/lugares/${oferta.lugar.slug}`)} className="flex items-center gap-1 truncate text-xs text-tinta-suave hover:text-tinta">
            <MapPin aria-hidden className="size-3 shrink-0" />
            {oferta.lugar.nombre}
          </Link>
        </div>
        {valoracion && valoracion.total > 0 ? (
          <span className="flex shrink-0 items-center gap-1 text-sm font-medium" title={interpolar(textos.resenas, { n: valoracion.total })}>
            <Star aria-hidden className="size-4 fill-tinta text-tinta" />
            {valoracion.promedio.toFixed(1)}
            <span className="font-normal text-tinta-suave">({valoracion.total})</span>
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-superficie px-2.5 py-0.5 text-xs font-medium text-tinta">{textos.nuevo}</span>
        )}
      </header>

      <Link href={href} className="relative block aspect-[4/5] overflow-hidden bg-superficie sm:rounded-2xl">
        <FotoLugar url={oferta.fotoUrl ?? oferta.lugar.fotoUrl} alt={oferta.titulo} sizes="(min-width: 640px) 560px, 100vw" prioridad={prioridad} />
        <span className="absolute top-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
          {relativo(oferta.inicio, idioma)}
        </span>
        {agotada && (
          <span className="absolute top-3 right-3 rounded-full bg-fondo px-3 py-1 text-xs font-semibold text-tinta">{textos.agotada}</span>
        )}
      </Link>

      <div className="flex flex-col gap-2.5 px-4 pt-1 sm:px-0">
        <Link href={href}>
          <h2 className="text-xl leading-snug font-semibold tracking-tight text-balance hover:underline">{oferta.titulo}</h2>
        </Link>

        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-tinta-suave">
          <li className="flex items-center gap-1.5">
            <CalendarDays aria-hidden className="size-4" />
            {fechaHora(oferta.inicio, oferta.lugar.zonaHoraria, idioma)}
          </li>
          <li className="flex items-center gap-1.5">
            <Clock aria-hidden className="size-4" />
            {duracion(oferta.duracionMin)}
          </li>
          <li className="flex items-center gap-1.5">
            <Users aria-hidden className="size-4" />
            {agotada
              ? textos.agotada
              : interpolar(oferta.cuposDisponibles === 1 ? textos.unCupo : textos.cupos, { n: oferta.cuposDisponibles })}
          </li>
        </ul>

        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-tinta-suave">{van > 0 ? interpolar(van === 1 ? textos.vaUno : textos.van, { n: van }) : textos.seElPrimero}</p>
          <Link href={href} className={botonVariantes({ tamano: "sm", variante: agotada ? "secundario" : "primario" })}>
            {agotada ? textos.verDetalle : textos.quieroIr}
          </Link>
        </div>
      </div>
    </article>
  );
}

function Verificado({ etiqueta }: { etiqueta: string }) {
  return (
    <svg role="img" aria-label={etiqueta} viewBox="0 0 16 16" className="size-4 shrink-0 text-lago-500">
      <title>{etiqueta}</title>
      <path d="M8 1 10 3h2v2l2 3-2 3v2h-2l-2 2-2-2H4v-2L2 8l2-3V3h2z" className="fill-current" />
      <path d="m5.5 8.2 1.7 1.7 3.3-3.6" className="fill-none stroke-white" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PublicacionCargando() {
  return (
    <div aria-hidden className="flex flex-col gap-3 border-b border-linea pb-8">
      <div className="flex items-center gap-3 px-4 sm:px-0">
        <div className="size-11 animate-pulse rounded-full bg-linea" />
        <div className="flex flex-col gap-1.5">
          <div className="h-3 w-32 animate-pulse rounded bg-linea" />
          <div className="h-2.5 w-20 animate-pulse rounded bg-linea" />
        </div>
      </div>
      <div className="aspect-[4/5] animate-pulse bg-superficie sm:rounded-2xl" />
      <div className="flex flex-col gap-2 px-4 pt-1 sm:px-0">
        <div className="h-4 w-3/4 animate-pulse rounded bg-linea" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-linea" />
      </div>
    </div>
  );
}
