import type { ReactNode } from "react";
import { interpolar } from "@/lib/formato";
import { cn } from "@/lib/utils";
import type { FotoPortada } from "./fotos";

/** Ancho de la portada: más amplio que el de la app, para que las fotos y los titulares respiren. */
export const ANCHO = "mx-auto w-full max-w-[84rem] px-5 sm:px-8";

/** Titular de cada sección: Mona Sans muy ancha y apretada, el mismo carácter del logotipo pero en grande. */
export const TITULO_SECCION = "text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.045em] text-balance font-stretch-[120%] sm:text-6xl lg:text-[4.75rem]";

/** Sección con titular, texto y una acción opcional. `className` pone el fondo (neutro, teñido o de color). */
export function Seccion({ id, titulo, texto, accion, className, children }: { id: string; titulo: string; texto?: string; accion?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={cn("scroll-mt-16 py-20 sm:py-28", className)}>
      <div data-revelar className={cn(ANCHO, "flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between")}>
        <div className="flex max-w-3xl flex-col gap-5">
          <h2 id={`${id}-titulo`} className={TITULO_SECCION}>
            {titulo}
          </h2>
          {texto && <p className="max-w-xl text-lg text-pretty opacity-75 sm:text-xl">{texto}</p>}
        </div>
        {accion}
      </div>
      {children}
    </section>
  );
}

/** Créditos de varias fotos, como pide su licencia: "Fotos: autor (licencia), …", con enlace a la fuente. */
export function Creditos({ fotos, etiqueta, className }: { fotos: readonly FotoPortada[]; etiqueta: string; className?: string }) {
  return (
    <p className={cn("text-xs text-pretty opacity-70", className)}>
      {etiqueta}:{" "}
      {fotos.map((f, i) => (
        <span key={f.fuente}>
          <a href={f.fuente} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
            {f.autor} ({f.licencia})
          </a>
          {i < fotos.length - 1 && ", "}
        </span>
      ))}
    </p>
  );
}

/** El crédito de una sola foto, con la plantilla del diccionario ("Foto: {autor}, {licencia}"). */
export function CreditoFoto({ foto, plantilla, className }: { foto: FotoPortada; plantilla: string; className?: string }) {
  return (
    <a href={foto.fuente} target="_blank" rel="noopener noreferrer" className={cn("text-xs opacity-70 underline-offset-2 hover:underline", className)}>
      {interpolar(plantilla, { autor: foto.autor, licencia: foto.licencia })}
    </a>
  );
}

/** Número de un paso (una secuencia real: cómo funciona, cómo ser anfitrión). El color lo da quien lo usa. */
export function NumeroPaso({ n, className }: { n: number; className?: string }) {
  return (
    <span aria-hidden className={cn("flex size-11 shrink-0 items-center justify-center rounded-full text-base font-extrabold tabular-nums font-stretch-[115%]", className)}>
      {n}
    </span>
  );
}
