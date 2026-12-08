"use client";

import { useRef, type ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const lista = cva("flex overflow-x-auto [scrollbar-width:none]", {
  variants: {
    variante: {
      // Subrayadas, alineadas a la izquierda: bandejas y listados.
      linea: "mb-6 gap-1 border-b border-linea",
      // Como en un perfil de Instagram: centradas, con ícono y la marca arriba, sobre la línea que separa la cabecera.
      perfil: "border-t border-linea sm:justify-center sm:gap-14",
    },
  },
  defaultVariants: { variante: "linea" },
});

const pestana = cva("inline-flex min-h-11 shrink-0 items-center justify-center gap-2 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lago-500", {
  variants: {
    variante: {
      linea: "-mb-px border-b-2 px-4",
      // En el celular las tres comparten el ancho: letra un poco menor para que quepan desde 360 px.
      perfil: "-mt-px flex-1 gap-1.5 border-t-2 px-1 py-3 text-[0.8125rem] font-medium sm:flex-none sm:gap-2 sm:px-2 sm:text-sm",
    },
    activa: { true: "text-tinta", false: "border-transparent text-tinta-suave hover:text-tinta" },
  },
  compoundVariants: [
    { variante: "linea", activa: true, className: "border-lago-500 font-medium" },
    { variante: "perfil", activa: true, className: "border-tinta" },
  ],
});

type Opcion<T extends string> = { valor: T; texto: string; icono?: ReactNode };

/** Pestañas accesibles (role="tablist"): flechas izquierda/derecha para moverse. */
export function Pestanas<T extends string>({
  opciones,
  valor,
  alCambiar,
  etiqueta,
  idPanel,
  variante = "linea",
  className,
}: {
  opciones: Opcion<T>[];
  valor: T;
  alCambiar: (v: T) => void;
  etiqueta: string;
  idPanel: string;
  variante?: "linea" | "perfil";
  className?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const alTeclear = (e: React.KeyboardEvent, i: number) => {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    const siguiente = (i + delta + opciones.length) % opciones.length;
    alCambiar(opciones[siguiente].valor);
    refs.current[siguiente]?.focus();
  };
  return (
    <div role="tablist" aria-label={etiqueta} className={cn(lista({ variante }), className)}>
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
            className={pestana({ variante, activa })}
          >
            {o.icono}
            {o.texto}
          </button>
        );
      })}
    </div>
  );
}
