import { Plus } from "lucide-react";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { ANCHO, TITULO_SECCION } from "./partes";

type Textos = Diccionario["portada"]["preguntas"];

/** Acordeón nativo (`<details name>`): se abre una pregunta a la vez y funciona sin JavaScript. */
export function Preguntas({ textos }: { textos: Textos }) {
  return (
    <section id="preguntas" aria-labelledby="preguntas-titulo" className="scroll-mt-16 py-20 sm:py-28">
      <div className={cn(ANCHO, "grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20")}>
        <h2 id="preguntas-titulo" data-revelar className={cn(TITULO_SECCION, "lg:sticky lg:top-28 lg:self-start")}>
          {textos.titulo}
        </h2>
        <div className="preguntas border-t border-linea">
          {textos.lista.map((p) => (
            <details key={p.pregunta} name="preguntas-portada" className="group border-b border-linea">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chicha-500 sm:text-xl [&::-webkit-details-marker]:hidden">
                {p.pregunta}
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-fondo-marca text-chicha-700 transition-[rotate,background-color,color] duration-300 ease-resorte group-open:rotate-45 group-open:bg-acento-500 group-open:text-white group-hover:bg-chicha-100 dark:text-chicha-200 dark:group-hover:bg-chicha-800">
                  <Plus className="size-4" strokeWidth={2.25} />
                </span>
              </summary>
              <p className="max-w-2xl pr-14 pb-7 text-lg text-pretty text-tinta-suave">{p.respuesta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
