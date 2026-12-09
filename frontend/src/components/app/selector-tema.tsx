"use client";

import type { MouseEvent } from "react";
import { Check } from "lucide-react";
import { Icono, type NombreIcono } from "@/components/ui/iconos";
import type { Diccionario } from "@/i18n/diccionarios";
import { TEMAS, cambiarTema, useTema, type Tema } from "@/lib/tema";
import { cn } from "@/lib/utils";

type Textos = Pick<Diccionario["nav"], "tema" | "temaSistema" | "temaClaro" | "temaOscuro">;

const ICONO: Record<Tema, NombreIcono> = { sistema: "auto", claro: "sol", oscuro: "luna" };

function nombre(tema: Tema, textos: Textos) {
  return tema === "claro" ? textos.temaClaro : tema === "oscuro" ? textos.temaOscuro : textos.temaSistema;
}

/** El centro del botón tocado: desde ahí crece el círculo que revela el nuevo tema. */
function centro(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/**
 * Los tres temas como tarjetas con una vista previa de la app (Configuración → Apariencia). Colores fijos a propósito:
 * cada miniatura muestra su tema, sea cual sea el que está puesto.
 */
export function ElegirTema({ textos, descritoPor }: { textos: Textos; descritoPor?: string }) {
  const tema = useTema();
  return (
    <div role="radiogroup" aria-label={textos.tema} aria-describedby={descritoPor} className="grid grid-cols-3 gap-3 sm:gap-4">
      {TEMAS.map((t) => {
        const elegido = tema === t;
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={elegido}
            onClick={(e) => !elegido && cambiarTema(t, centro(e))}
            className="group flex flex-col gap-2.5 rounded-3xl text-left focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-lago-500"
          >
            <span
              className={cn(
                "relative block aspect-[4/3] overflow-hidden rounded-2xl ring-offset-fondo transition-[box-shadow,scale] duration-300 ease-resorte group-active:scale-95",
                elegido ? "ring-3 ring-lago-500 ring-offset-3" : "ring-1 ring-linea group-hover:ring-2 group-hover:ring-tinta-suave",
              )}
            >
              <Miniatura oscura={t === "oscuro"} />
              {/* Automático: claro y oscuro partidos en diagonal. */}
              {t === "sistema" && (
                <span className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]">
                  <Miniatura oscura />
                </span>
              )}
              {elegido && (
                <span className="absolute right-1.5 bottom-1.5 flex size-6 animate-pop items-center justify-center rounded-full bg-lago-500 text-white ring-2 ring-white">
                  <Check aria-hidden className="size-3.5" strokeWidth={3} />
                </span>
              )}
            </span>
            <span className={cn("flex items-center gap-1.5 px-1 text-sm", elegido ? "font-bold" : "font-medium text-tinta-suave")}>
              <Icono nombre={ICONO[t]} activo={elegido} className="size-[1.1rem]" />
              {nombre(t, textos)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** La app en chiquito: barra, una foto con su sticker y dos líneas de texto. */
function Miniatura({ oscura = false }: { oscura?: boolean }) {
  const linea = oscura ? "bg-white/20" : "bg-chicha-950/12";
  return (
    <span aria-hidden className={cn("absolute inset-0 flex flex-col gap-[7%] p-[9%]", oscura ? "bg-chicha-950" : "bg-white")}>
      <span className="flex items-center gap-[6%]">
        <span className="size-2.5 shrink-0 rounded-[3px] bg-lago-500" />
        <span className={cn("h-1.5 w-1/3 rounded-full", linea)} />
        <span className={cn("ml-auto size-2.5 rounded-full", linea)} />
      </span>
      <span className="relative flex-1 rounded-lg bg-lago-500">
        <span className="absolute top-[14%] left-[8%] h-2 w-[30%] -rotate-6 rounded-[3px] bg-inti-500" />
      </span>
      <span className={cn("h-1.5 w-4/5 rounded-full", linea)} />
      <span className={cn("h-1.5 w-1/2 rounded-full", linea)} />
    </span>
  );
}
