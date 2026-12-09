import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { AccionesPortada } from "./acciones-portada";
import { ColumnasFotos, FilaFotos } from "./columnas-fotos";
import { PalabraGiratoria } from "./palabra-giratoria";
import { ANCHO } from "./partes";
import { PruebaSocial } from "./prueba-social";
import { REGIONES, type ClaveRegion } from "./regiones";

type Textos = Diccionario["portada"]["presentacion"];
type TextosRegiones = Diccionario["portada"]["regiones"]["lista"];

/**
 * Lo primero que ve quien llega, sobre el morado de la marca: "Conoce [Cusco] con quien vive ahí", con la región
 * cambiando de color; las dos puertas; las caras de los anfitriones; y un collage de todo el Perú que no para de moverse.
 * En escritorio el collage pasa por debajo del final del titular, que lleva sombra para leerse encima de las fotos. El párrafo
 * es más angosto para no pisarlas: letra chica sobre una foto no se lee.
 */
export function Presentacion({
  textos,
  regiones,
  textosAcciones,
}: {
  textos: Textos;
  regiones: TextosRegiones;
  textosAcciones: { unete: string; explorar: string; irAlInicio: string };
}) {
  const palabras = REGIONES.map((r) => ({ texto: regiones[r.clave].enTitular, clase: cn(r.fondo, r.tinta, "text-shadow-none") }));
  const nombres = Object.fromEntries(REGIONES.map((r) => [r.clave, regiones[r.clave].nombre])) as Record<ClaveRegion, string>;

  return (
    <section className="relative isolate overflow-hidden bg-chicha-900 text-white">
      <div className={cn(ANCHO, "relative z-10 flex flex-col justify-center pt-10 pb-24 sm:pt-16 lg:min-h-[calc(100svh-4rem)] lg:pt-16 lg:pb-28")}>
        <div className="flex flex-col items-start gap-8 lg:max-w-[52%]">
          <p className="inline-flex animate-subir items-center gap-2.5 rounded-full bg-white/10 py-1.5 pr-4 pl-3 text-sm font-medium ring-1 ring-white/15">
            <span aria-hidden className="relative flex size-2.5">
              <span className="absolute inset-0 animate-latido rounded-full bg-inti-400" />
              <span className="relative size-2.5 rounded-full bg-inti-400" />
            </span>
            {textos.aviso}
          </p>

          <h1 className="animate-subir text-[clamp(2.25rem,11.2vw,6.4rem)] leading-[0.9] lg:text-[clamp(4rem,6.4vw,6.4rem)] font-extrabold tracking-[-0.05em] font-stretch-[120%] text-shadow-lg text-shadow-chicha-950/60 [animation-delay:80ms]">
            <span className="sr-only">{textos.tituloCompleto}</span>
            <span aria-hidden className="flex flex-col items-start gap-[0.06em]">
              <span>{textos.antes}</span>
              <PalabraGiratoria palabras={palabras} />
              <span className="text-balance">{textos.despues}</span>
            </span>
          </h1>

          <p className="max-w-xl animate-subir text-lg text-pretty text-white/80 lg:max-w-[26rem] text-shadow-md text-shadow-chicha-950/80 [animation-delay:160ms] sm:text-xl">{textos.texto}</p>
          <AccionesPortada textos={textosAcciones} className="w-full animate-subir [animation-delay:240ms] sm:w-auto" />
          <div className="animate-subir [animation-delay:320ms]">
            <PruebaSocial textos={textos} />
          </div>
          <FilaFotos fichas={textos.fichas} regiones={nombres} />
        </div>
      </div>
      <ColumnasFotos fichas={textos.fichas} regiones={nombres} />
    </section>
  );
}
