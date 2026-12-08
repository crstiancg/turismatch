"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Estrellas({ valor, etiqueta, className }: { valor: number; etiqueta: string; className?: string }) {
  return (
    <span role="img" aria-label={etiqueta} className={cn("inline-flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden className={cn("size-4", n <= Math.round(valor) ? "fill-inti-500 text-inti-500" : "text-tinta opacity-25")} />
      ))}
    </span>
  );
}

/** Elegir de 1 a 5: grupo de radios accesible (flechas del teclado incluidas). */
export function ElegirEstrellas({ valor, alCambiar, leyenda, etiquetaDe }: { valor: number; alCambiar: (n: number) => void; leyenda: string; etiquetaDe: (n: number) => string }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{leyenda}</legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer rounded-lg p-1 transition-transform duration-200 ease-resorte hover:scale-115 active:scale-90 has-focus-visible:outline-2 has-focus-visible:outline-lago-500">
            <input type="radio" name="estrellas" value={n} checked={valor === n} onChange={() => alCambiar(n)} className="sr-only" />
            <span className="sr-only">{etiquetaDe(n)}</span>
            <Star aria-hidden className={cn("size-8", n <= valor ? "fill-inti-500 text-inti-500" : "text-tinta opacity-25")} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
