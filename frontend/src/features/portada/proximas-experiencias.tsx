"use client";

import Link from "next/link";
import { useRuta } from "@/components/app/contexto";
import { TarjetaOferta } from "@/features/ofertas/tarjeta-oferta";
import { useBuscarOfertas } from "@/features/ofertas/use-ofertas";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { ANCHO, Seccion } from "./partes";

type Textos = Diccionario["portada"]["experiencias"];

/** Las tres próximas salidas, de verdad, sobre el fondo teñido: la prueba de que hay gente organizando cosas ahora. */
export function ProximasExperiencias({ textos, textosTarjeta }: { textos: Textos; textosTarjeta: Diccionario["ofertas"]["tarjeta"] }) {
  const ruta = useRuta();
  // El mismo filtro que el celular de "Cómo funciona": una sola petición para los dos.
  const ofertas = useBuscarOfertas({ pagina: 0, tamano: 3 });
  const lista = ofertas.data?.content ?? [];

  return (
    <Seccion
      id="experiencias"
      className="bg-fondo-marca"
      titulo={textos.titulo}
      texto={textos.texto}
      accion={
        <Link
          href={ruta("/ofertas")}
          className="inline-flex min-h-12 items-center self-start rounded-full bg-chicha-950 px-6 font-semibold text-white transition-[scale] duration-200 ease-resorte hover:scale-[1.03] active:scale-95 sm:self-auto dark:bg-white dark:text-chicha-950"
        >
          {textos.verTodas}
        </Link>
      }
    >
      {ofertas.isError ? (
        <p className={cn(ANCHO, "mt-10 text-tinta-suave")}>{textos.error}</p>
      ) : ofertas.isSuccess && lista.length === 0 ? (
        <p className={cn(ANCHO, "mt-10 text-tinta-suave")}>{textos.vacio}</p>
      ) : (
        // En el celular, una fila que se desliza con el dedo; en pantallas más anchas, una rejilla.
        <ul className={cn(ANCHO, "mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible lg:grid-cols-3")}>
          {ofertas.isPending
            ? [0, 1, 2].map((i) => (
                <li key={i} aria-hidden className="flex w-[82%] shrink-0 flex-col gap-3 sm:w-auto">
                  <div className="aspect-[4/3] animate-pulse rounded-3xl bg-superficie" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-superficie" />
                  <div className="h-5 w-4/5 animate-pulse rounded bg-superficie" />
                </li>
              ))
            : lista.map((o) => (
                <li key={o.id} data-revelar className="w-[82%] shrink-0 snap-start sm:w-auto">
                  <TarjetaOferta oferta={o} href={ruta(`/ofertas/${o.id}`)} textos={textosTarjeta} />
                </li>
              ))}
        </ul>
      )}
    </Seccion>
  );
}
