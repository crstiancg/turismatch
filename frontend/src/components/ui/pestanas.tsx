"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/** Pestañas accesibles (role="tablist"): flechas izquierda/derecha para moverse. */
export function Pestanas<T extends string>({ opciones, valor, alCambiar, etiqueta, idPanel }: { opciones: { valor: T; texto: string }[]; valor: T; alCambiar: (v: T) => void; etiqueta: string; idPanel: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const alTeclear = (e: React.KeyboardEvent, i: number) => {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    const siguiente = (i + delta + opciones.length) % opciones.length;
    alCambiar(opciones[siguiente].valor);
    refs.current[siguiente]?.focus();
  };
  return (
    <div role="tablist" aria-label={etiqueta} className="mb-6 flex gap-1 overflow-x-auto border-b border-linea">
      {opciones.map((o, i) => {
        const activa = o.valor === valor;
        return (
          <button
            key={o.valor}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            type="button"
            aria-selected={activa}
            aria-controls={idPanel}
            tabIndex={activa ? 0 : -1}
            onClick={() => alCambiar(o.valor)}
            onKeyDown={(e) => alTeclear(e, i)}
            className={cn("-mb-px min-h-11 shrink-0 border-b-2 px-4 text-sm", activa ? "border-lago-500 font-medium text-tinta" : "border-transparent text-tinta-suave hover:text-tinta")}
          >
            {o.texto}
          </button>
        );
      })}
    </div>
  );
}
