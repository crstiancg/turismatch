import { cva } from "class-variance-authority";

/**
 * Píldora de filtro (categorías, regiones, "Cerca de mí"): apagada sobre un gris suave; encendida, del color que le
 * pase quien la usa (la categoría o la región) o en tinta si no tiene color propio.
 */
export const chipFiltro = cva(
  "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,color,scale] duration-200 ease-resorte active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500",
  {
    variants: {
      activa: {
        true: "",
        false: "bg-black/[0.05] text-tinta hover:bg-black/10 dark:bg-white/[0.07] dark:hover:bg-white/[0.12]",
      },
      neutra: { true: "", false: "" },
    },
    compoundVariants: [{ activa: true, neutra: true, className: "bg-tinta text-fondo" }],
    defaultVariants: { activa: false, neutra: false },
  },
);
