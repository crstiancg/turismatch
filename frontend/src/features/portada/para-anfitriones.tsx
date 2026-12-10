import Image from "next/image";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { BotonSerAnfitrion } from "./acciones-portada";
import { FOTOS } from "./fotos";
import { ANCHO, CreditoFoto, NumeroPaso, TITULO_SECCION } from "./partes";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["portada"]["serAnfitrion"];

/** Dónde flota cada etiqueta ("Tu isla", "Tu taller"…) alrededor de la foto, con su color y su giro. */
const ETIQUETAS = [
  "top-[8%] -left-3 -rotate-6 bg-acento-500 text-white",
  "top-[30%] -right-4 rotate-3 bg-lago-500 text-white [animation-delay:-1.5s]",
  "top-[52%] -left-6 rotate-2 bg-chicha-950 text-white [animation-delay:-3s]",
  "bottom-[18%] -right-2 -rotate-3 bg-selva-600 text-white [animation-delay:-4.5s]",
  "bottom-[4%] left-[18%] rotate-6 bg-white text-chicha-950 [animation-delay:-6s]",
];

/**
 * La otra mitad de la red, sobre el amarillo del inti: la gente de cada región. La foto va en el marco trapezoidal de las
 * puertas incas, rodeada de lo que puede compartir; al lado, los tres pasos y la puerta para empezar.
 */
export function ParaAnfitriones({ textos, credito }: { textos: Textos; credito: string }) {
  return (
    <section id="ser-anfitrion" aria-labelledby="ser-anfitrion-titulo" className="scroll-mt-16 overflow-hidden bg-inti-500 py-20 text-chicha-950 sm:py-28">
      <div className={cn(ANCHO, "grid items-center gap-16 lg:grid-cols-2 lg:gap-20")}>
        <figure data-revelar className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden bg-chicha-950/10 [clip-path:polygon(12%_0,88%_0,100%_100%,0_100%)]">
            <Image data-paralaje src={FOTOS.punoAmantani.imagen} alt={textos.foto} fill placeholder="blur" sizes={`(min-width: 1024px) 560px, ${enCelular(90)}`} className="object-cover" />
          </div>
          {textos.etiquetas.map((e, i) => (
            <span
              key={e}
              aria-hidden
              className={cn("absolute animate-flotar rounded-full px-4 py-2 text-base font-extrabold whitespace-nowrap font-stretch-[115%] sm:text-lg", ETIQUETAS[i % ETIQUETAS.length])}
            >
              {e}
            </span>
          ))}
          <figcaption className="mt-4 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm font-semibold">
            {textos.dondeEs}
            <CreditoFoto foto={FOTOS.punoAmantani} plantilla={credito} />
          </figcaption>
        </figure>

        <div data-revelar className="flex flex-col items-start gap-6">
          <h2 id="ser-anfitrion-titulo" className={TITULO_SECCION}>
            {textos.titulo}
          </h2>
          <p className="max-w-xl text-lg text-pretty text-chicha-950/80 sm:text-xl">{textos.texto}</p>
          <ol className="mt-2 flex w-full flex-col border-t border-chicha-950/15">
            {textos.pasos.map((p, i) => (
              <li key={p.titulo} className="flex gap-5 border-b border-chicha-950/15 py-5">
                <NumeroPaso n={i + 1} className="bg-chicha-950 text-inti-400" />
                <span className="flex flex-col gap-0.5 pt-1">
                  <span className="text-lg font-bold tracking-tight sm:text-xl">{p.titulo}</span>
                  <span className="text-chicha-950/75">{p.texto}</span>
                </span>
              </li>
            ))}
          </ol>
          <BotonSerAnfitrion texto={textos.boton} className="mt-2" />
        </div>
      </div>
    </section>
  );
}
