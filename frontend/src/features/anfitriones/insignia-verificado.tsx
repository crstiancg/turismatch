import { cn } from "@/lib/utils";

/**
 * Insignia de anfitrión verificado. El rombo escalonado viene de los tejidos de Taquile:
 * es el único lugar donde la identidad andina aparece como motivo gráfico.
 */
export function InsigniaVerificado({ texto, className }: { texto: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-lago-50 py-0.5 pr-2.5 pl-1.5 text-xs font-medium text-lago-600 dark:bg-lago-500/20 dark:text-lago-100", className)}>
      <svg aria-hidden viewBox="0 0 16 16" className="size-4">
        <path d="M8 1 10 3h2v2l2 3-2 3v2h-2l-2 2-2-2H4v-2L2 8l2-3V3h2z" className="fill-current" />
        <path d="m5.5 8.2 1.7 1.7 3.3-3.6" className="fill-none stroke-white" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {texto}
    </span>
  );
}
