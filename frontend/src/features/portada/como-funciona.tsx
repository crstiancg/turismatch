"use client";

import { useState } from "react";
import { Icono } from "@/components/ui/iconos";
import { BadgeCheck, Heart } from "lucide-react";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { ANCHO, NumeroPaso, TITULO_SECCION } from "./partes";
import { Telefono } from "./telefono";

type Textos = Diccionario["portada"]["comoFunciona"];

/** El color de cada paso: el número, la línea del paso abierto y el sticker que acompaña al celular. */
const COLORES = [
  { numero: "bg-acento-500 text-white", linea: "bg-acento-500" },
  { numero: "bg-inti-500 text-chicha-950", linea: "bg-inti-500" },
  { numero: "bg-lago-500 text-white", linea: "bg-lago-500" },
] as const;

/**
 * Los tres pasos sobre el fondo teñido de la marca, y a su lado un celular con la app de verdad (lugares, salidas y
 * anfitriones reales) rodeado de stickers que flotan. Elegir un paso cambia lo que muestra el celular.
 */
export function ComoFunciona({ textos }: { textos: Textos }) {
  const [paso, setPaso] = useState(0);
  return (
    <section id="como-funciona" aria-labelledby="como-funciona-titulo" className="scroll-mt-16 overflow-x-clip bg-fondo-marca py-20 sm:py-28">
      <div className={cn(ANCHO, "grid items-center gap-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-24")}>
        <div className="flex flex-col gap-10">
          <div data-revelar className="flex flex-col gap-5">
            <h2 id="como-funciona-titulo" className={cn(TITULO_SECCION, "max-w-2xl")}>
              {textos.titulo}
            </h2>
            <p className="max-w-xl text-lg text-pretty text-tinta-suave sm:text-xl">{textos.texto}</p>
          </div>
          <ol className="flex flex-col gap-3">
            {textos.pasos.map((p, i) => {
              const activo = paso === i;
              return (
                <li key={p.titulo}>
                  <button
                    type="button"
                    aria-pressed={activo}
                    aria-controls="telefono-portada"
                    onClick={() => setPaso(i)}
                    className={cn(
                      "group relative flex w-full gap-5 overflow-hidden rounded-[1.75rem] p-5 text-left transition-[background-color,scale] duration-300 ease-resorte active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chicha-500 sm:p-6",
                      activo ? "bg-fondo" : "hover:bg-fondo/60",
                    )}
                  >
                    <NumeroPaso n={i + 1} className={cn("transition-[scale] duration-300 ease-resorte", COLORES[i].numero, activo && "scale-110")} />
                    <span className="flex min-w-0 flex-col pt-2">
                      <span className={cn("text-xl font-bold tracking-tight transition-colors sm:text-2xl", !activo && "text-tinta-suave group-hover:text-tinta")}>{p.titulo}</span>
                      <span className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-salida", activo ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                        <span className="overflow-hidden">
                          <span className="block max-w-lg pt-2 text-pretty text-tinta-suave sm:text-lg">{p.texto}</span>
                        </span>
                      </span>
                    </span>
                    {activo && <span aria-hidden className={cn("absolute inset-y-5 left-0 w-1.5 animate-subir rounded-r-full", COLORES[i].linea)} />}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="relative mx-auto">
          <Stickers paso={paso} />
          <Telefono id="telefono-portada" paso={paso} textos={textos.telefono} />
        </div>
      </div>
    </section>
  );
}

/** Lo que flota alrededor del celular: un corazón, el visto de verificado y el punto de encuentro. Decorativo. */
function Stickers({ paso }: { paso: number }) {
  const base = "absolute z-10 flex items-center justify-center rounded-full shadow-[0_18px_40px_-16px_rgb(22_9_38/0.45)] transition-[scale] duration-500 ease-resorte";
  return (
    <div aria-hidden>
      <span className={cn(base, "-top-4 -left-8 size-16 animate-flotar bg-acento-500 text-white", paso === 0 && "scale-115")}>
        <Heart className="size-7" fill="currentColor" strokeWidth={0} />
      </span>
      <span className={cn(base, "top-1/3 -right-10 size-14 animate-flotar bg-inti-500 text-chicha-950 [animation-delay:-2s]", paso === 1 && "scale-115")}>
        <BadgeCheck className="size-7" strokeWidth={2.25} />
      </span>
      <span className={cn(base, "bottom-20 -left-12 size-[4.5rem] animate-flotar bg-lago-500 text-white [animation-delay:-4s]", paso === 2 && "scale-115")}>
        <Icono nombre="lugares" className="size-8" strokeWidth={2.25} />
      </span>
    </div>
  );
}
