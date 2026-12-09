import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Controles grandes y cómodos para el dedo, como los de la bienvenida. */
export const CONTROL_GRANDE = "min-h-14 rounded-2xl px-4 text-lg";

/** Pastilla para elegir una o varias opciones (tipo de documento, idiomas). */
export const PASTILLA =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-5 font-bold transition-[background-color,color,scale] duration-200 ease-resorte select-none active:scale-95 bg-superficie text-tinta not-has-checked:hover:bg-white/10 has-checked:bg-white has-checked:text-chicha-950 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-inti-400";

/** Mensaje de error de un bloque del paso (no de un campo suelto). */
export function ErrorPaso({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="font-semibold text-inti-400">
      {children}
    </p>
  );
}

/** Cuenta caracteres mientras falten para el mínimo; luego desaparece. */
export function Contador({ texto, largo, minimo, plantilla }: { texto?: ReactNode; largo: number; minimo: number; plantilla: (n: number) => string }) {
  return (
    <span className={cn("text-sm tabular-nums", largo >= minimo ? "text-musgo-400" : "text-tinta-suave")} aria-hidden>
      {largo < minimo ? plantilla(largo) : texto}
    </span>
  );
}
