"use client";

import Image from "next/image";
import Link from "next/link";
import { Mountain } from "lucide-react";
import { useIdioma, useRuta } from "@/components/app/contexto";
import { useLugaresDelMapa } from "@/features/lugares/use-lugares";
import type { Esquemas } from "@/lib/api/cliente";
import { altitud } from "@/lib/formato";

type Lugar = Esquemas["LugarTarjeta"];

function Miniatura({ lugar, tamano }: { lugar: Lugar; tamano: number }) {
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-lg bg-superficie" style={{ width: tamano, height: tamano }}>
      {lugar.fotoUrl ? (
        <Image src={lugar.fotoUrl} alt="" fill sizes={`${tamano}px`} className="object-cover" />
      ) : (
        <Mountain aria-hidden className="absolute inset-0 m-auto size-5 text-tinta-suave" />
      )}
    </span>
  );
}

/**
 * Los lugares con su altitud, el dato que distingue a Puno (y a esta app de una red de fotos).
 * Escritorio: lista en la columna derecha del inicio.
 */
export function ListaLugares({ titulo, verTodos }: { titulo: string; verTodos: string }) {
  const idioma = useIdioma();
  const ruta = useRuta();
  const { data, isPending } = useLugaresDelMapa();
  if (!isPending && !data?.length) return null;

  return (
    <section aria-labelledby="inicio-lugares">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="inicio-lugares" className="text-sm font-semibold">
          {titulo}
        </h2>
        <Link href={ruta("/lugares")} className="text-xs text-tinta-suave hover:text-tinta hover:underline">
          {verTodos}
        </Link>
      </div>
      <ul className="flex flex-col">
        {isPending
          ? Array.from({ length: 5 }, (_, i) => (
              <li key={i} aria-hidden className="flex items-center gap-3 py-2">
                <div className="size-10 animate-pulse rounded-lg bg-linea" />
                <div className="h-3 w-32 animate-pulse rounded bg-linea" />
              </li>
            ))
          : data.slice(0, 6).map((l) => (
              <li key={l.id}>
                <Link href={ruta(`/lugares/${l.slug}`)} className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-tinta/[0.04]">
                  <Miniatura lugar={l} tamano={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{l.nombre}</span>
                    <span className="block truncate text-xs text-tinta-suave">{l.ciudad}</span>
                  </span>
                  {l.altitudM != null && <span className="shrink-0 font-mono text-xs text-tinta-suave">{altitud(l.altitudM, idioma)}</span>}
                </Link>
              </li>
            ))}
      </ul>
    </section>
  );
}

/** Celular y tableta: los mismos lugares como fichas en una tira que se desliza. */
export function TiraLugares({ etiqueta }: { etiqueta: string }) {
  const idioma = useIdioma();
  const ruta = useRuta();
  const { data, isPending } = useLugaresDelMapa();

  if (isPending) {
    return (
      <div aria-hidden className="flex gap-2 overflow-hidden px-4 sm:px-0 lg:hidden">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-14 w-44 shrink-0 animate-pulse rounded-xl bg-superficie" />
        ))}
      </div>
    );
  }
  if (!data?.length) return null;

  return (
    <nav aria-label={etiqueta} className="lg:hidden">
      <ul className="flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {data.map((l) => (
          <li key={l.id} className="snap-start">
            <Link href={ruta(`/lugares/${l.slug}`)} className="flex w-48 items-center gap-2.5 rounded-xl border border-linea p-1.5 pr-3 hover:bg-tinta/[0.04]">
              <Miniatura lugar={l} tamano={44} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{l.nombre}</span>
                {l.altitudM != null && <span className="block font-mono text-[0.7rem] text-tinta-suave">{altitud(l.altitudM, idioma)}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
