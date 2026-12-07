"use client";

import { useComun } from "@/components/app/contexto";
import { cn } from "@/lib/utils";

export const IDIOMAS_HABLADOS = ["es", "en", "qu", "ay", "pt", "fr", "de"] as const;
export type IdiomaHablado = (typeof IDIOMAS_HABLADOS)[number];
const esIdiomaHablado = (c: string): c is IdiomaHablado => (IDIOMAS_HABLADOS as readonly string[]).includes(c);

/** Casillas con forma de chip. Es un grupo de checkboxes reales: teclado y lector de pantalla incluidos. */
export function ElegirIdiomas({ valor, alCambiar, leyenda, error }: { valor: string[]; alCambiar: (v: string[]) => void; leyenda: string; error?: string }) {
  const { idiomas } = useComun();
  const alternar = (codigo: string) => alCambiar(valor.includes(codigo) ? valor.filter((v) => v !== codigo) : [...valor, codigo]);
  return (
    <fieldset aria-invalid={error ? true : undefined}>
      <legend className="mb-2 text-sm font-medium">{leyenda}</legend>
      <div className="flex flex-wrap gap-2">
        {IDIOMAS_HABLADOS.map((codigo) => {
          const elegido = valor.includes(codigo);
          return (
            <label
              key={codigo}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 text-sm has-focus-visible:outline-2 has-focus-visible:outline-lago-500",
                elegido ? "border-lago-500 bg-lago-50 text-lago-700 dark:bg-lago-500/20 dark:text-lago-100" : "border-linea text-tinta-suave",
              )}
            >
              <input type="checkbox" className="sr-only" checked={elegido} onChange={() => alternar(codigo)} />
              {idiomas[codigo]}
            </label>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-sm text-error">{error}</p>}
    </fieldset>
  );
}

/** "Español, Quechua" */
export function useNombresIdiomas() {
  const { idiomas } = useComun();
  return (codigos: readonly string[]) =>
    codigos.map((c) => (esIdiomaHablado(c) ? idiomas[c] : c)).join(", ");
}
