import Image from "next/image";
import { Chakana } from "@/components/app/marca";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { AccionesPortada } from "./acciones-portada";
import { FOTOS } from "./fotos";
import { ANCHO } from "./partes";
import { REGIONES } from "./regiones";

type Textos = Diccionario["portada"]["cierre"];

/**
 * El último empujón, sobre el azul de la marca: "¿Vamos?" enorme, las dos puertas otra vez y una fila de fotos de todas las
 * regiones que corre de lado, de borde a borde.
 */
export function Cierre({ textos, textosAcciones }: { textos: Textos; textosAcciones: { unete: string; explorar: string; irAlInicio: string } }) {
  const fotos = REGIONES.map((r) => FOTOS[r.fotos[0]]);
  return (
    <section aria-labelledby="cierre-titulo" className="relative overflow-hidden bg-lago-500 pt-20 text-white sm:pt-28">
      <Chakana className="pointer-events-none absolute -top-16 -right-16 size-72 animate-girar text-white/10 sm:size-[28rem] dark:text-white/10" />
      <div data-revelar className={cn(ANCHO, "relative flex flex-col gap-10")}>
        <h2 id="cierre-titulo" className="pb-[0.1em] text-[clamp(3.5rem,18vw,15rem)] leading-[0.8] font-black tracking-[-0.06em] font-stretch-[125%]">
          {textos.titulo}
        </h2>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl text-xl text-pretty text-white/85 sm:text-2xl">{textos.texto}</p>
          <AccionesPortada textos={textosAcciones} tono="lago" className="shrink-0" />
        </div>
      </div>
      <div aria-hidden className="mt-16 overflow-hidden pb-10 sm:mt-20">
        <div className="flex w-max animate-cinta-inversa py-3">
          {[...fotos, ...fotos].map((f, i) => (
            <div key={i} className={cn("relative mr-4 h-56 w-44 shrink-0 overflow-hidden rounded-[1.75rem] sm:h-72 sm:w-56", i % 2 === 0 ? "rotate-2" : "-rotate-2")}>
              <Image src={f.imagen} alt="" fill placeholder="blur" sizes="14rem" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
