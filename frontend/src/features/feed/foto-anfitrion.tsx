"use client";

import Link from "next/link";
import { useState } from "react";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { Icono } from "@/components/ui/iconos";
import { CarruselFotos } from "@/features/publicaciones/carrusel-fotos";
import type { Publicacion as PublicacionAnfitrion } from "@/features/publicaciones/use-publicaciones";
import type { Diccionario } from "@/i18n/diccionarios";
import { interpolar, relativo } from "@/lib/formato";
import { useProporcion } from "@/lib/proporcion";
import { cn } from "@/lib/utils";
import { Verificado } from "./publicacion";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["feed"]["fotoAnfitrion"];

/** Lo que oye un lector de pantalla: el comienzo del texto, o quién y dónde. */
function alternativo(p: PublicacionAnfitrion, t: Textos) {
  const texto = p.texto?.split("\n")[0]?.trim();
  if (texto) return texto.length > 120 ? `${texto.slice(0, 119)}…` : texto;
  return p.lugar ? interpolar(t.fotoDeEn, { nombre: p.anfitrion.nombre, lugar: p.lugar.nombre }) : interpolar(t.fotoDe, { nombre: p.anfitrion.nombre });
}

/**
 * Una publicación del perfil de un anfitrión en el inicio, como en Instagram: quién y dónde, las fotos (se deslizan)
 * y el texto, recortado con "más". Lleva a su perfil con la publicación abierta.
 */
export function FotoAnfitrion({ publicacion: p, textos: t, textoVerificado }: { publicacion: PublicacionAnfitrion; textos: Textos; textoVerificado: string }) {
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const [abierto, setAbierto] = useState(false);
  const [proporcion, alCargar] = useProporcion(p.fotos[0]?.url);
  const perfil = ruta(`/anfitriones/${p.anfitrion.id}`);
  const largo = (p.texto?.length ?? 0) > 140 || (p.texto?.split("\n").length ?? 0) > 2;

  return (
    <article className="flex animate-aparecer flex-col gap-3.5 border-b border-linea pb-9">
      <header className="flex items-center gap-3 px-4 sm:px-0">
        <Link href={perfil} className="shrink-0 rounded-full ring-1 ring-linea ring-offset-2 ring-offset-fondo transition-transform duration-300 ease-resorte hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500">
          <Avatar nombre={p.anfitrion.nombre} fotoUrl={p.anfitrion.fotoUrl} tamano="md" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-[0.95rem] font-semibold tracking-tight">
            <Link href={perfil} className="truncate hover:underline">
              {p.anfitrion.nombre}
            </Link>
            <Verificado etiqueta={textoVerificado} />
          </p>
          {p.lugar && (
            <Link href={ruta(`/lugares/${p.lugar.slug}`)} className="flex items-center gap-1 truncate text-xs text-tinta-suave hover:text-tinta">
              <Icono nombre="lugares" aria-hidden className="size-3 shrink-0" />
              {p.lugar.nombre}
            </Link>
          )}
        </div>
        <time dateTime={p.creadaEn} className="shrink-0 text-xs text-tinta-suave">
          {relativo(p.creadaEn, idioma)}
        </time>
      </header>

      <div style={{ aspectRatio: proporcion }} className="relative overflow-hidden bg-superficie transition-[aspect-ratio] duration-500 ease-salida sm:rounded-[1.75rem]">
        <CarruselFotos
          fotos={p.fotos}
          alt={alternativo(p, t)}
          sizes={`(min-width: 640px) 608px, ${enCelular(100)}`}
          ajuste="cover"
          textos={{ anterior: comun.fotoAnterior, siguiente: comun.fotoSiguiente, fotoDe: comun.fotoPosicion }}
          alCargarPrimera={alCargar}
        />
      </div>

      <div className="flex flex-col gap-2 px-4 sm:px-0">
        {p.texto && (
          <p className={cn("text-[0.95rem] leading-relaxed whitespace-pre-line text-pretty break-words", !abierto && "line-clamp-2")}>
            <Link href={perfil} className="mr-1.5 font-semibold hover:underline">
              {p.anfitrion.nombre.split(" ")[0]}
            </Link>
            {p.texto}
          </p>
        )}
        {p.texto && largo && !abierto && (
          <button type="button" onClick={() => setAbierto(true)} className="self-start text-sm font-medium text-tinta-suave hover:text-tinta">
            {t.mas}
          </button>
        )}
        <Link href={`${perfil}?p=${p.id}`} className="self-start text-sm font-semibold text-lago-600 hover:underline dark:text-lago-400">
          {interpolar(t.verPerfil, { nombre: p.anfitrion.nombre.split(" ")[0] })}
        </Link>
      </div>
    </article>
  );
}
