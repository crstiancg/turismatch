"use client";

import Link from "next/link";
import { useRuta } from "@/components/app/contexto";
import { useBuscarOfertas } from "@/features/ofertas/use-ofertas";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { useEnlaceApp } from "./acciones-portada";
import { ANCHO, Seccion } from "./partes";
import { SalidaDestacada, SalidaFila } from "./salidas-portada";

type Textos = Diccionario["portada"]["experiencias"];

/** Rejilla tipo bento: en escritorio la destacada ocupa las dos filas de la izquierda y las otras dos se reparten la derecha. */
const REJILLA = "mt-10 grid gap-5 lg:min-h-[36rem] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto]";

/**
 * Las tres próximas salidas, de verdad, sobre el fondo teñido: la prueba de que hay gente organizando cosas ahora.
 * La más próxima va en grande y las dos siguientes en filas a su lado (en el celular, debajo).
 */
export function ProximasExperiencias({ textos, textosTarjeta }: { textos: Textos; textosTarjeta: Diccionario["ofertas"]["tarjeta"] }) {
  const ruta = useRuta();
  const verTodas = useEnlaceApp("/ofertas");
  // El mismo filtro que el celular de "Cómo funciona": una sola petición para los dos.
  const ofertas = useBuscarOfertas({ pagina: 0, tamano: 3 });
  const [primera, ...siguientes] = ofertas.data?.content ?? [];
  const lista = ofertas.data?.content ?? [];

  return (
    <Seccion
      id="experiencias"
      className="bg-fondo-marca"
      titulo={textos.titulo}
      texto={textos.texto}
      accion={
        <Link
          href={verTodas}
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
      ) : ofertas.isPending ? (
        <Esqueleto />
      ) : (
        <div className={cn(ANCHO, REJILLA)}>
          {primera && (
            <div data-revelar className="lg:row-span-2">
              <SalidaDestacada salida={primera} href={ruta(`/ofertas/${primera.id}`)} textos={textosTarjeta} />
            </div>
          )}
          {siguientes.map((o) => (
            <div key={o.id} data-revelar>
              <SalidaFila salida={o} href={ruta(`/ofertas/${o.id}`)} textos={textosTarjeta} />
            </div>
          ))}
        </div>
      )}
    </Seccion>
  );
}

function Esqueleto() {
  return (
    <div aria-hidden className={cn(ANCHO, REJILLA)}>
      <div className="flex flex-col gap-5 lg:row-span-2">
        <div className="aspect-[4/3] animate-pulse rounded-[2rem] bg-superficie lg:aspect-auto lg:flex-1" />
        <div className="h-9 w-4/5 animate-pulse rounded-xl bg-superficie" />
      </div>
      {[0, 1].map((i) => (
        <div key={i} className="flex min-h-48 gap-5">
          <div className="w-[40%] animate-pulse rounded-[1.75rem] bg-superficie sm:w-[44%]" />
          <div className="flex flex-1 flex-col justify-center gap-3">
            <div className="h-4 w-1/3 animate-pulse rounded bg-superficie" />
            <div className="h-6 w-4/5 animate-pulse rounded bg-superficie" />
          </div>
        </div>
      ))}
    </div>
  );
}
