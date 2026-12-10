"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useRegiones } from "@/features/lugares/use-lugares";
import type { Diccionario } from "@/i18n/diccionarios";
import { interpolar } from "@/lib/formato";
import { useMovimientoReducido } from "@/lib/movimiento";
import { cn } from "@/lib/utils";
import { useEnlaceApp, useEnlaceSerAnfitrion } from "./acciones-portada";
import { FOTOS } from "./fotos";
import { MapaPeru } from "./mapa-peru";
import { ANCHO, Creditos, TITULO_SECCION } from "./partes";
import { REGIONES, type Region } from "./regiones";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["portada"]["regiones"];
type TextoRegion = Textos["lista"][keyof Textos["lista"]];

/** Cada cuánto pasa a la siguiente región; la barrita del botón elegido dura lo mismo (`animate-progreso`). */
const DURACION_MS = 7000;

/**
 * Tamaño del nombre de la región: el de siempre (hasta 8.5rem) para los nombres cortos y más chico para los largos
 * («Amazonas», «Arequipa»), para que entre en su columna sin montarse sobre el mapa ni meterse bajo las fotos.
 * Cada letra ocupa como mucho 0.72 em con esta fuente y este ancho; `cqi` es el ancho de la columna del nombre.
 */
function tamanoNombre(nombre: string) {
  return `min(clamp(3.6rem, 13vw, 8.5rem), calc(100cqi / ${(nombre.length * 0.72).toFixed(2)}))`;
}

/**
 * El momento más vivo de la portada: un selector de regiones donde toda la sección se tiñe del color de la elegida,
 * su nombre entra en grande, las fotos cambian y el punto del mapa late. Avanza solo, como las historias, hasta que la
 * persona elige una; se detiene al pasar el puntero o el foco, y con el botón de pausa (WCAG 2.2.2).
 */
export function RegionesPortada({ textos }: { textos: Textos }) {
  const [indice, setIndice] = useState(0);
  const [automatico, setAutomatico] = useState(true);
  const [encima, setEncima] = useState(false);
  const reducido = useMovimientoReducido();
  const avanza = automatico && !reducido;
  const corriendo = avanza && !encima;

  useEffect(() => {
    if (!corriendo) return;
    const t = window.setTimeout(() => setIndice((i) => (i + 1) % REGIONES.length), DURACION_MS);
    return () => window.clearTimeout(t);
  }, [corriendo, indice]);

  const region = REGIONES[indice];
  const texto = textos.lista[region.clave];

  return (
    <section
      id="regiones"
      aria-labelledby="regiones-titulo"
      onPointerEnter={() => setEncima(true)}
      onPointerLeave={() => setEncima(false)}
      onFocus={() => setEncima(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setEncima(false);
      }}
      className={cn("relative scroll-mt-16 overflow-hidden pt-28 pb-20 transition-colors duration-700 ease-salida sm:pt-36 sm:pb-28", region.fondo, region.tinta)}
    >
      <div className={cn(ANCHO, "flex flex-col gap-10")}>
        <div data-revelar className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <h2 id="regiones-titulo" className={TITULO_SECCION}>
            {textos.titulo}
          </h2>
          <p className="max-w-md text-lg text-pretty opacity-80 sm:text-xl lg:pb-2">{textos.texto}</p>
        </div>

        <div className="flex items-center gap-2">
          <div role="group" aria-label={textos.etiqueta} className="-ml-5 flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 pl-5 [scrollbar-width:none] sm:ml-0 sm:flex-wrap sm:pl-0">
            {REGIONES.map((r, i) => {
              const elegida = i === indice;
              return (
                <button
                  key={r.clave}
                  type="button"
                  aria-pressed={elegida}
                  onClick={() => {
                    setIndice(i);
                    setAutomatico(false);
                  }}
                  className={cn(
                    "relative min-h-11 shrink-0 overflow-hidden rounded-full px-5 text-sm font-bold whitespace-nowrap transition-[background-color,color,scale] duration-300 ease-resorte active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current sm:text-base",
                    elegida ? "bg-chicha-950 text-white" : "bg-black/10 hover:bg-black/20",
                  )}
                >
                  {textos.lista[r.clave].nombre}
                  {elegida && corriendo && (
                    <span key={indice} aria-hidden className="absolute inset-x-4 bottom-1.5 h-[3px] origin-left animate-progreso rounded-full bg-inti-400" />
                  )}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setAutomatico((a) => !a)}
            aria-label={avanza ? textos.pausar : textos.reanudar}
            title={avanza ? textos.pausar : textos.reanudar}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-black/10 transition-colors hover:bg-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            {avanza ? <Pause aria-hidden className="size-4" fill="currentColor" /> : <Play aria-hidden className="size-4" fill="currentColor" />}
          </button>
        </div>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16">
          <DetalleRegion key={region.clave} region={region} texto={texto} textos={textos} />
          <CollageRegion key={`fotos-${region.clave}`} region={region} etiquetaFotos={textos.fotos} />
        </div>
      </div>
    </section>
  );
}

function DetalleRegion({ region, texto, textos }: { region: Region; texto: TextoRegion; textos: Textos }) {
  const serAnfitrion = useEnlaceSerAnfitrion();
  const verLugares = useEnlaceApp("/lugares");
  const catalogo = useRegiones();
  // Ya hay lugares de esta región en el catálogo: se invita a verlos. Si no, a ser de sus primeros anfitriones.
  const disponible = catalogo.data?.some((r) => r.slug === region.slug);

  return (
    <div className="relative flex flex-col gap-7">
      <div className="flex items-end justify-between gap-4">
        <div className="@container flex min-w-0 flex-1 flex-col gap-3">
          <p className="animate-subir text-lg font-semibold opacity-85 sm:text-xl">{texto.lema}</p>
          <h3 style={{ fontSize: tamanoNombre(texto.nombre) }} className="animate-subir leading-[0.82] font-black whitespace-nowrap tracking-[-0.055em] font-stretch-[125%] [animation-delay:60ms]">
            {texto.nombre}
          </h3>
        </div>
        <MapaPeru actual={region.clave} className="hidden w-24 shrink-0 animate-subir [animation-delay:200ms] sm:block lg:w-28" />
      </div>
      <p className="max-w-lg animate-subir text-lg text-pretty [animation-delay:120ms] sm:text-xl">{texto.texto}</p>

      <dl className="grid animate-subir gap-6 border-t border-current/20 pt-6 [animation-delay:180ms] sm:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-3">
          <dt className="text-sm font-bold opacity-70">{textos.imperdibles}</dt>
          <dd className="flex flex-wrap gap-2">
            {texto.imperdibles.map((l) => (
              <span key={l} className="rounded-full bg-white/85 px-3 py-1.5 text-sm font-semibold text-chicha-950">
                {l}
              </span>
            ))}
          </dd>
        </div>
        <div className="flex flex-col gap-3">
          <dt className="text-sm font-bold opacity-70">{textos.sabores}</dt>
          <dd className="text-base font-medium text-pretty">{texto.sabores}</dd>
        </div>
      </dl>

      <div className="flex animate-subir flex-wrap items-center gap-x-5 gap-y-3 [animation-delay:240ms]">
        {disponible ? (
          <>
            <Link href={verLugares} className="inline-flex min-h-12 items-center rounded-full bg-chicha-950 px-6 font-semibold text-white transition-[scale] duration-200 ease-resorte hover:scale-[1.03] active:scale-95">
              {textos.verLugares}
            </Link>
            <span className="text-sm font-semibold opacity-80">{textos.disponible}</span>
          </>
        ) : (
          <>
            <span className="rounded-full border-2 border-current px-3 py-1 text-sm font-bold">{textos.pronto}</span>
            <p className="text-sm font-medium opacity-85">{interpolar(textos.prontoTexto, { region: texto.nombre })}</p>
            <Link href={serAnfitrion} className="text-sm font-bold underline decoration-2 underline-offset-4 hover:decoration-4">
              {textos.serAnfitrion}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Las fotos de la región: la grande con el marco trapezoidal de las puertas incas, una redonda como un sol y, si hay,
 * una tercera inclinada. Cada una entra con su propio retraso.
 */
function CollageRegion({ region, etiquetaFotos }: { region: Region; etiquetaFotos: string }) {
  const fotos = region.fotos.map((f) => FOTOS[f]);
  const [principal, redonda, tercera] = fotos;
  return (
    <figure className="flex flex-col gap-4">
      <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[11/12]">
        <div className="absolute inset-y-0 left-0 w-[82%] animate-subir overflow-hidden bg-black/10 [clip-path:polygon(10%_0,90%_0,100%_100%,0_100%)]">
          <Image src={principal.imagen} alt="" fill placeholder="blur" sizes={`(min-width: 1024px) 520px, ${enCelular(82)}`} className="object-cover" />
        </div>
        <div className={cn("absolute right-0 bottom-[6%] aspect-square w-[44%] animate-subir overflow-hidden rounded-full ring-[10px] [animation-delay:150ms]", region.anillo)}>
          <Image src={redonda.imagen} alt="" fill placeholder="blur" sizes={`(min-width: 1024px) 280px, ${enCelular(44)}`} className="object-cover" />
        </div>
        {tercera && (
          <div className={cn("absolute top-[4%] right-[3%] aspect-[3/4] w-[30%] rotate-6 animate-subir overflow-hidden rounded-[1.5rem] ring-[8px] [animation-delay:300ms]", region.anillo)}>
            <Image src={tercera.imagen} alt="" fill placeholder="blur" sizes={`(min-width: 1024px) 200px, ${enCelular(30)}`} className="object-cover" />
          </div>
        )}
      </div>
      <figcaption>
        <Creditos fotos={fotos} etiqueta={etiquetaFotos} />
      </figcaption>
    </figure>
  );
}

