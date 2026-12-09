"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  valor: string;
  alCambiar: (valor: string) => void;
  min: number;
  max: number;
  menos: string;
  mas: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

const claseBoton =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-superficie text-tinta transition-[background-color,scale] duration-150 ease-resorte hover:bg-chicha-100 active:scale-90 focus-visible:outline-2 focus-visible:outline-lago-500 disabled:opacity-30 dark:hover:bg-white/10";

/** Un número chico (cupos): − y + a los lados y el número grande al medio, que igual se puede escribir. */
export function ElegirNumero({ id, valor, alCambiar, min, max, menos, mas, ...aria }: Props) {
  const n = Number(valor) || 0;
  const poner = (nuevo: number) => alCambiar(String(Math.min(max, Math.max(min, nuevo))));
  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-label={menos} aria-controls={id} disabled={n <= min} onClick={() => poner(n - 1)} className={claseBoton}>
        <Minus aria-hidden className="size-5" strokeWidth={2.5} />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        {...aria}
        className={cn(
          "h-11 w-16 rounded-xl border border-transparent bg-transparent text-center text-2xl font-bold text-tinta [appearance:textfield] focus:border-lago-500 focus:outline-2 focus:outline-lago-500/30 aria-invalid:border-error",
          "[&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
        )}
      />
      <button type="button" aria-label={mas} aria-controls={id} disabled={n >= max} onClick={() => poner(n + 1)} className={claseBoton}>
        <Plus aria-hidden className="size-5" strokeWidth={2.5} />
      </button>
    </div>
  );
}
