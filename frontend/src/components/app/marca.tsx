import { cn } from "@/lib/utils";

/**
 * Chakana: la cruz escalonada andina, dibujada en una cuadrícula de 10 × 10 con el centro abierto.
 * Es el único adorno de identidad de la marca; no se usa como decoración en otras partes.
 */
export function Chakana({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden className={cn("size-7 text-lago-500 dark:text-lago-400", className)}>
      <path
        fillRule="evenodd"
        className="fill-current"
        d="M3.5 0h3v2h1.5v1.5h2v3h-2V8H6.5v2h-3V8H2V6.5H0v-3h2V2h1.5zM5 3.9a1.1 1.1 0 1 0 0 2.2a1.1 1.1 0 1 0 0-2.2z"
      />
    </svg>
  );
}

/** Logotipo: la chakana y el nombre. `compacta` deja solo la chakana (barra lateral angosta). */
export function Marca({ compacta = false, sobreColor = false, className }: { compacta?: boolean; sobreColor?: boolean; className?: string }) {
  // Sobre el morado de la marca (portada): chakana y "mach" en el amarillo del inti, "turismo" en blanco.
  const resalte = sobreColor ? "text-inti-400 dark:text-inti-400" : "text-lago-500 dark:text-lago-400";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Chakana className={cn(sobreColor && resalte)} />
      {!compacta && (
        <span className={cn("text-xl font-bold tracking-[-0.03em] font-stretch-[115%]", sobreColor ? "text-white" : "text-tinta")}>
          turismo<span className={resalte}>mach</span>
        </span>
      )}
    </span>
  );
}
