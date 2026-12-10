"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { useIdioma, useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { botonVariantes } from "@/components/ui/boton";
import { Icono } from "@/components/ui/iconos";
import { FotoLugar } from "@/features/lugares/tarjeta-lugar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { duracion, fechaHora, interpolar, relativo } from "@/lib/formato";
import { useProporcion } from "@/lib/proporcion";
import { enCelular } from "@/lib/tamano-foto";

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
  const foto = oferta.fotoUrl ?? oferta.lugar.fotoUrl;
  // La foto se muestra con su forma real (horizontal o vertical), acotada entre 4:5 y 1.91:1.
  const [proporcion, alCargarFoto] = useProporcion(foto);

  return (
    <article className="group/pub flex animate-aparecer flex-col gap-3.5 border-b border-linea pb-9">
      <header className="flex items-center gap-3 px-4 sm:px-0">
        <Link href={ruta(`/anfitriones/${oferta.anfitrion.id}`)} className="shrink-0 rounded-full ring-1 ring-linea ring-offset-2 ring-offset-fondo transition-transform duration-300 ease-resorte hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500">
          <Avatar nombre={oferta.anfitrion.nombre} fotoUrl={oferta.anfitrion.fotoUrl} tamano="md" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-[0.95rem] font-semibold tracking-tight">
            <Link href={ruta(`/anfitriones/${oferta.anfitrion.id}`)} className="truncate hover:underline">
              {oferta.anfitrion.nombre}
            </Link>
            <Verificado etiqueta={textos.verificado} />
          </p>
          <Link href={ruta(`/lugares/${oferta.lugar.slug}`)} className="flex items-center gap-1 truncate text-xs text-tinta-suave hover:text-tinta">
            <Icono nombre="lugares" aria-hidden className="size-3 shrink-0" />
            {oferta.lugar.nombre}
          </Link>
        </div>
        {valoracion && valoracion.total > 0 ? (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-superficie py-1 pr-2.5 pl-2 text-sm font-semibold tabular-nums" title={interpolar(textos.resenas, { n: valoracion.total })}>
            <Star aria-hidden className="size-4 fill-inti-500 text-inti-500" />
            {valoracion.promedio.toFixed(1)}
            <span className="font-normal text-tinta-suave">({valoracion.total})</span>
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-musgo-400 px-2.5 py-1 text-xs font-bold text-chicha-950">{textos.nuevo}</span>
        )}
      </header>

      <Link
        href={href}
        style={{ aspectRatio: proporcion }}
        className="relative block overflow-hidden bg-superficie transition-[aspect-ratio] duration-500 ease-salida sm:rounded-[1.75rem] [&_img]:group-hover/pub:scale-[1.035] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lago-500"
      >
        <FotoLugar url={foto} alt={oferta.titulo} sizes={`(min-width: 640px) 608px, ${enCelular(100)}`} prioridad={prioridad} alCargar={alCargarFoto} />
        {/* Cuándo es, como el sticker amarillo de la portada: se lee sobre cielo o lago sin oscurecer la foto. */}
        <span className="absolute top-3.5 left-3.5 inline-flex -rotate-2 items-center gap-1.5 rounded-xl bg-inti-500 py-1.5 pr-3 pl-2.5 text-xs font-extrabold text-chicha-950 shadow-[0_4px_0_rgb(22_9_38/0.3)] transition-transform duration-300 ease-resorte group-hover/pub:rotate-0 sm:text-sm">
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inset-0 animate-latido rounded-full bg-chicha-950/60" />
            <span className="relative size-2 rounded-full bg-chicha-950" />
          </span>
          {relativo(oferta.inicio, idioma)}
        </span>
        {agotada && (
          <span className="absolute top-3 right-3 rounded-full bg-fondo px-3 py-1 text-xs font-semibold text-tinta">{textos.agotada}</span>
        )}
      </Link>

      <div className="flex flex-col gap-2.5 px-4 pt-1 sm:px-0">
        <Link href={href}>
          <h2 className="text-[1.4rem] leading-tight font-bold tracking-[-0.02em] text-balance font-stretch-[105%] decoration-2 underline-offset-4 hover:underline">{oferta.titulo}</h2>
        </Link>

        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-tinta-suave [&_svg]:text-tinta">
          <li className="flex items-center gap-1.5">
            <Icono nombre="fecha" aria-hidden className="size-4" />
            {fechaHora(oferta.inicio, oferta.lugar.zonaHoraria, idioma)}
          </li>
          <li className="flex items-center gap-1.5">
            <Icono nombre="duracion" aria-hidden className="size-4" />
            {duracion(oferta.duracionMin)}
          </li>
          <li className="flex items-center gap-1.5">
            <Icono nombre="grupo" aria-hidden className="size-4" />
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

export function Verificado({ etiqueta }: { etiqueta: string }) {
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
    <div aria-hidden className="flex flex-col gap-3.5 border-b border-linea pb-9">
      <div className="flex items-center gap-3 px-4 sm:px-0">
        <div className="size-11 animate-pulse rounded-full bg-linea" />
        <div className="flex flex-col gap-1.5">
          <div className="h-3 w-32 animate-pulse rounded bg-linea" />
          <div className="h-2.5 w-20 animate-pulse rounded bg-linea" />
        </div>
      </div>
      <div className="aspect-[4/3] animate-pulse bg-superficie sm:rounded-[1.75rem]" />
      <div className="flex flex-col gap-2 px-4 pt-1 sm:px-0">
        <div className="h-4 w-3/4 animate-pulse rounded bg-linea" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-linea" />
      </div>
    </div>
  );
}
