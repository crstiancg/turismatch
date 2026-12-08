import { cn } from "@/lib/utils";

/**
 * Insignia de anfitrión verificado. El rombo escalonado viene de los tejidos de Taquile:
 * es el único lugar donde la identidad andina aparece como motivo gráfico.
 */
export function InsigniaVerificado({ texto, className }: { texto: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-lago-50 py-0.5 pr-2.5 pl-1.5 text-xs font-medium text-lago-600 dark:bg-lago-500/20 dark:text-lago-100", className)}>
      <RomboVerificado className="size-4" />
      {texto}
    </span>
  );
}

/** Solo el rombo, junto al nombre (como la marca de verificado de las redes sociales). Su texto va en `etiqueta`. */
export function MarcaVerificado({ etiqueta, className }: { etiqueta: string; className?: string }) {
  return (
    <span role="img" aria-label={etiqueta} title={etiqueta} className={cn("inline-flex shrink-0 text-lago-500 dark:text-lago-100", className)}>
      <RomboVerificado className="size-full" />
    </span>
  );
}

function RomboVerificado({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className}>
      <path d="M8 1 10 3h2v2l2 3-2 3v2h-2l-2 2-2-2H4v-2L2 8l2-3V3h2z" className="fill-current" />
      <path d="m5.5 8.2 1.7 1.7 3.3-3.6" className="fill-none stroke-white dark:stroke-fondo" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
