"use client";

import type { MouseEvent } from "react";
import { Icono, type NombreIcono } from "@/components/ui/iconos";
import type { Diccionario } from "@/i18n/diccionarios";
import { interpolar } from "@/lib/formato";
import { TEMAS, cambiarTema, useTema, type Tema } from "@/lib/tema";
import { cn } from "@/lib/utils";

type Textos = Pick<Diccionario["nav"], "tema" | "temaSistema" | "temaClaro" | "temaOscuro" | "cambiarTema">;

const ICONO: Record<Tema, NombreIcono> = { sistema: "auto", claro: "sol", oscuro: "luna" };

function nombre(tema: Tema, textos: Textos) {
  return tema === "claro" ? textos.temaClaro : tema === "oscuro" ? textos.temaOscuro : textos.temaSistema;
}

/** El centro del botón tocado: desde ahí crece el círculo que revela el nuevo tema. */
function centro(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Píldora con los tres temas y un indicador que se desliza al elegido (barra lateral ancha). */
export function SelectorTema({ textos, className }: { textos: Textos; className?: string }) {
  const tema = useTema();
  const indice = TEMAS.indexOf(tema);
  return (
    <div role="radiogroup" aria-label={textos.tema} className={cn("relative grid grid-cols-3 rounded-full bg-superficie p-1", className)}>
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-fondo shadow-sm ring-1 ring-linea transition-transform duration-300 ease-resorte"
        style={{ transform: `translateX(${indice * 100}%)` }}
      />
      {TEMAS.map((t) => (
        <button
          key={t}
          type="button"
          role="radio"
          aria-checked={tema === t}
          aria-label={nombre(t, textos)}
          title={nombre(t, textos)}
          onClick={(e) => tema !== t && cambiarTema(t, centro(e))}
          className={cn(
            "relative inline-flex h-8 items-center justify-center rounded-full text-tinta-suave transition-colors hover:text-tinta focus-visible:outline-2 focus-visible:outline-lago-500",
            tema === t && "text-tinta",
          )}
        >
          <Icono nombre={ICONO[t]} activo={tema === t} className="size-[1.1rem]" />
        </button>
      ))}
    </div>
  );
}

/** Un botón que pasa al siguiente tema (automático → claro → oscuro): barra angosta y celular. */
export function BotonTema({ textos, className }: { textos: Textos; className?: string }) {
  const tema = useTema();
  const siguiente = TEMAS[(TEMAS.indexOf(tema) + 1) % TEMAS.length];
  const etiqueta = interpolar(textos.cambiarTema, { tema: nombre(tema, textos) });
  return (
    <button
      type="button"
      onClick={(e) => cambiarTema(siguiente, centro(e))}
      aria-label={etiqueta}
      title={etiqueta}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full text-tinta transition-transform duration-200 ease-resorte hover:bg-superficie active:scale-90 focus-visible:outline-2 focus-visible:outline-lago-500",
        className,
      )}
    >
      <Icono key={tema} nombre={ICONO[tema]} className="animate-pop" />
    </button>
  );
}
