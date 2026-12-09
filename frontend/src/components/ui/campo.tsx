import { ChevronDown } from "lucide-react";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-xl border border-transparent bg-superficie px-3.5 py-2.5 text-base text-tinta placeholder:text-tinta-suave/70 focus:border-lago-500 focus:bg-fondo focus:outline-2 focus:outline-lago-500/30 aria-invalid:border-error disabled:opacity-60";

type CampoProps = { id: string; etiqueta: ReactNode; error?: string; ayuda?: ReactNode; className?: string; children: ReactNode };

/** Etiqueta + control + ayuda o error, con los `aria-*` que unen todo. */
export function Campo({ id, etiqueta, error, ayuda, className, children }: CampoProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-tinta">
        {etiqueta}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-error">
          {error}
        </p>
      ) : ayuda ? (
        <p id={`${id}-ayuda`} className="text-sm text-tinta-suave">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
}

/** Atributos de accesibilidad para el control de un {@link Campo}. */
export const ariaCampo = (id: string, error?: string) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : `${id}-ayuda`,
});

export function Entrada({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, "min-h-11", className)} {...props} />;
}

export function AreaTexto({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "min-h-28 resize-y", className)} {...props} />;
}

/**
 * El `<select>` nativo, con flecha propia en vez de la del navegador. Para formularios de la gente, mejor
 * {@link Desplegable} (fotos, grupos, buscador); este queda para listas cortas del panel.
 */
export function Selector({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select className={cn(control, "min-h-11 cursor-pointer appearance-none pr-10", className)} {...props} />
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-tinta-suave" />
    </span>
  );
}
