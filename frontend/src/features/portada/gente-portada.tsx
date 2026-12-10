"use client";

import Image from "next/image";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { useNombresIdiomas } from "@/components/app/elegir-idiomas";
import { Chakana } from "@/components/app/marca";
import { useAnfitriones } from "@/features/anfitriones/use-anfitriones";
import { useNombresCategorias } from "@/features/categorias/use-categorias";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { iniciales, interpolar } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { useEnlaceApp, useEnlaceSerAnfitrion } from "./acciones-portada";
import { COLORES_PERSONA } from "./colores";
import { ANCHO, Seccion } from "./partes";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["portada"]["gente"];
type Anfitrion = Esquemas["AnfitrionTarjeta"];

const MAXIMO = 7;

/**
 * Los anfitriones verificados, en grande y con su cara: la gente es lo que distingue a turismomach. Datos reales del
 * catálogo; quien aún no tiene foto sale en un bloque de color con sus iniciales, como un afiche. La última casilla
 * invita a sumarse como anfitrión.
 */
export function GentePortada({ textos }: { textos: Textos }) {
  const anfitriones = useAnfitriones(undefined);
  const lista = (anfitriones.data?.content ?? []).slice(0, MAXIMO);

  return (
    <Seccion id="gente" titulo={textos.titulo} texto={textos.texto}>
      {anfitriones.isError ? (
        <p className={cn(ANCHO, "mt-10 text-tinta-suave")}>{textos.error}</p>
      ) : (
        <ul className={cn(ANCHO, "mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4")}>
          {anfitriones.isPending
            ? Array.from({ length: MAXIMO + 1 }, (_, i) => (
                <li key={i} aria-hidden className="flex flex-col gap-3">
                  <div className="aspect-[4/5] animate-pulse rounded-[1.75rem] bg-superficie" />
                  <div className="h-5 w-2/3 animate-pulse rounded bg-superficie" />
                  <div className="h-4 w-full animate-pulse rounded bg-superficie" />
                </li>
              ))
            : lista.map((a, i) => <Persona key={a.id} anfitrion={a} color={COLORES_PERSONA[i % COLORES_PERSONA.length]} textos={textos} />)}
          {anfitriones.isSuccess && <TuTurno textos={textos} />}
        </ul>
      )}
      {anfitriones.isSuccess && lista.length === 0 && <p className={cn(ANCHO, "mt-6 text-tinta-suave")}>{textos.vacio}</p>}
    </Seccion>
  );
}

function Persona({ anfitrion: a, color, textos }: { anfitrion: Anfitrion; color: string; textos: Textos }) {
  const href = useEnlaceApp(`/anfitriones/${a.id}`);
  const nombresIdiomas = useNombresIdiomas();
  const categorias = useNombresCategorias();
  const nombre = a.nombre.split(/\s+/).slice(0, 2).join(" ");
  return (
    <li data-revelar>
      <Link
        href={href}
        aria-label={interpolar(textos.verPerfil, { nombre: a.nombre })}
        className="group flex flex-col gap-3.5 rounded-[1.75rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chicha-500"
      >
        <div
          className={cn(
            "relative aspect-[4/5] overflow-hidden rounded-[1.75rem] transition-[translate,rotate] duration-500 ease-resorte group-hover:-translate-y-1.5 group-hover:-rotate-1",
            color,
          )}
        >
          {a.fotoUrl ? (
            <Image src={a.fotoUrl} alt="" fill sizes={`(min-width: 1024px) 300px, ${enCelular(50)}`} className="object-cover transition-[scale] duration-700 ease-salida group-hover:scale-105" />
          ) : (
            <span aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <span className="text-[clamp(3.5rem,12vw,6rem)] leading-none font-black tracking-[-0.06em] font-stretch-[125%]">{iniciales(a.nombre)}</span>
              <Chakana className="size-7 text-current opacity-60 transition-[rotate] duration-700 ease-resorte group-hover:rotate-90 dark:text-current" />
            </span>
          )}
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white py-1 pr-2.5 pl-1.5 text-xs font-bold text-chicha-950">
            <BadgeCheck aria-hidden className="size-4 text-lago-500" strokeWidth={2.25} />
            {textos.verificado}
          </span>
        </div>
        <div className="flex flex-col gap-1.5 px-1">
          <p className="text-lg leading-tight font-bold tracking-tight">{nombre}</p>
          <p className="line-clamp-2 text-sm text-pretty text-tinta-suave">{a.presentacion}</p>
          <p className="flex flex-wrap gap-1.5 pt-1">
            {categorias(a.categorias).slice(0, 2).map((e) => (
              <span key={e} className="rounded-full bg-fondo-marca px-2.5 py-1 text-xs font-semibold text-chicha-700 dark:text-chicha-200">
                {e}
              </span>
            ))}
          </p>
          <p className="text-xs text-tinta-suave">{nombresIdiomas(a.idiomas)}</p>
        </div>
      </Link>
    </li>
  );
}

function TuTurno({ textos }: { textos: Textos }) {
  const href = useEnlaceSerAnfitrion();
  return (
    <li data-revelar>
      <Link
        href={href}
        className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-chicha-900 p-5 text-white transition-[translate] duration-500 ease-resorte hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chicha-500 sm:p-6"
      >
        <Chakana className="size-10 animate-girar text-inti-400 dark:text-inti-400" />
        <span className="flex flex-col gap-2">
          <span className="text-[clamp(2.2rem,6vw,3.25rem)] leading-[0.9] font-black tracking-[-0.05em] font-stretch-[122%]">{textos.tuTurno.titulo}</span>
          <span className="text-sm text-pretty text-white/75 sm:text-base">{textos.tuTurno.texto}</span>
          <span className="mt-2 inline-flex min-h-10 items-center self-start rounded-full bg-inti-500 px-4 text-sm font-bold text-chicha-950 transition-colors group-hover:bg-inti-400">
            {textos.tuTurno.boton}
          </span>
        </span>
      </Link>
    </li>
  );
}
