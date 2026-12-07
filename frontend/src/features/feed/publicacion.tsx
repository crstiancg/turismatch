"use client";

import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { useIdioma, useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { botonVariantes } from "@/components/ui/boton";
import { FotoLugar } from "@/features/lugares/tarjeta-lugar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { duracion, fechaHora, interpolar, partesFecha } from "@/lib/formato";

export type TextosPublicacion = Diccionario["feed"]["publicacion"];

/**
 * Una experiencia contada como un plan con fecha, no como una foto más: el bloque de fecha manda,
 * luego el título (serif) y con quién vas; la foto, horizontal, y los datos prácticos en monoespaciada.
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
  const f = partesFecha(oferta.inicio, oferta.lugar.zonaHoraria, idioma);

  return (
    <article className="flex flex-col gap-4 border-b border-linea px-4 pb-10 sm:px-0">
      <header className="flex gap-4">
        <Link
          href={href}
          aria-label={fechaHora(oferta.inicio, oferta.lugar.zonaHoraria, idioma)}
          className="flex w-14 shrink-0 flex-col items-center border-r border-linea pr-4 leading-none"
        >
          <span className="font-mono text-[0.7rem] text-tinta-suave">{f.diaSemana}</span>
          <span className="mt-1 font-serif text-[2.6rem] leading-none tabular-nums">{f.dia}</span>
          <span className="mt-1 font-mono text-[0.7rem] text-tinta-suave">{f.mes}</span>
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={href}>
            <h2 className="font-serif text-[1.65rem] leading-[1.1] text-balance hover:underline hover:decoration-1 hover:underline-offset-4">{oferta.titulo}</h2>
          </Link>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-tinta-suave">
            <span>{textos.con}</span>
            <Link href={ruta(`/anfitriones/${oferta.anfitrion.id}`)} className="inline-flex min-w-0 items-center gap-1.5 font-medium text-tinta hover:underline">
              <Avatar nombre={oferta.anfitrion.nombre} fotoUrl={oferta.anfitrion.fotoUrl} tamano="xs" />
              <span className="truncate">{oferta.anfitrion.nombre}</span>
              <Verificado etiqueta={textos.verificado} />
            </Link>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-tinta-suave">
            <Link href={ruta(`/lugares/${oferta.lugar.slug}`)} className="inline-flex items-center gap-1 hover:text-tinta">
              <MapPin aria-hidden className="size-3.5" />
              {oferta.lugar.nombre}
            </Link>
            {valoracion && valoracion.total > 0 && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1 text-tinta" title={interpolar(textos.resenas, { n: valoracion.total })}>
                  <Star aria-hidden className="size-3.5 fill-current" />
                  {valoracion.promedio.toFixed(1)}
                </span>
              </>
            )}
          </p>
        </div>
      </header>

      <Link href={href} className="relative -mx-4 block aspect-[3/2] overflow-hidden bg-superficie sm:mx-0 sm:rounded-2xl">
        <FotoLugar url={oferta.fotoUrl ?? oferta.lugar.fotoUrl} alt={oferta.titulo} sizes="(min-width: 640px) 560px, 100vw" prioridad={prioridad} />
        {agotada && <span className="absolute top-3 right-3 rounded-full bg-fondo px-3 py-1 text-xs font-semibold text-tinta">{textos.agotada}</span>}
      </Link>

      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="flex flex-wrap gap-x-3 font-mono text-xs text-tinta-suave">
            <span>{f.hora}</span>
            <span>{duracion(oferta.duracionMin)}</span>
            <span className={agotada ? "" : "text-tinta"}>
              {agotada ? textos.agotada : interpolar(oferta.cuposDisponibles === 1 ? textos.unCupo : textos.cupos, { n: oferta.cuposDisponibles })}
            </span>
          </p>
          <p className="mt-1 text-sm text-tinta-suave">{van > 0 ? interpolar(van === 1 ? textos.vaUno : textos.van, { n: van }) : textos.seElPrimero}</p>
        </div>
        <Link href={href} className={botonVariantes({ tamano: "sm", variante: agotada ? "secundario" : "primario" })}>
          {agotada ? textos.verDetalle : textos.quieroIr}
        </Link>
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
    <div aria-hidden className="flex flex-col gap-4 border-b border-linea px-4 pb-10 sm:px-0">
      <div className="flex gap-4">
        <div className="h-16 w-14 animate-pulse rounded-lg bg-linea" />
        <div className="flex flex-1 flex-col gap-2 pt-1">
          <div className="h-6 w-3/4 animate-pulse rounded bg-linea" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-linea" />
        </div>
      </div>
      <div className="-mx-4 aspect-[3/2] animate-pulse bg-superficie sm:mx-0 sm:rounded-2xl" />
    </div>
  );
}
