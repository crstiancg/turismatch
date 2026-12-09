import { Chakana } from "@/components/app/marca";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";

type Textos = Diccionario["portada"]["cintas"];

/**
 * Dos cintas cruzadas que corren en sentidos opuestos, montadas sobre el borde del morado: lugares (morado casi negro
 * con letras amarillas, como la cabecera) y cosas que hacer (blanco). Ninguna de las dos se confunde con el color de
 * alguna región, que cambia debajo de ellas. Decorativas: los mismos lugares se presentan con texto en la sección de regiones.
 */
// En el celular la pantalla es angosta y casi no se cruzan: van una encima de la otra para que se vean las dos.
export function Cintas({ textos }: { textos: Textos }) {
  return (
    <div aria-hidden className="relative z-10 -my-20 h-40 overflow-x-clip sm:-my-24 sm:h-48">
      <Cinta palabras={textos.vivencias} className="top-1/2 -translate-y-[95%] rotate-[2.5deg] bg-white text-chicha-950 sm:-translate-y-1/2" animacion="animate-cinta-inversa" />
      <Cinta palabras={textos.lugares} className="top-1/2 -translate-y-[5%] -rotate-[3deg] bg-chicha-950 text-inti-400 sm:-translate-y-1/2" animacion="animate-cinta" />
    </div>
  );
}

function Cinta({ palabras, animacion, className }: { palabras: readonly string[]; animacion: string; className?: string }) {
  return (
    <div className={cn("absolute -inset-x-8 py-3.5 sm:py-4", className)}>
      <div className={cn("flex w-max", animacion)}>
        {[0, 1].map((copia) => (
          <div key={copia} className="flex shrink-0 items-center">
            {palabras.map((p) => (
              <span key={p} className="flex items-center gap-6 pr-6 text-2xl font-extrabold tracking-[-0.03em] whitespace-nowrap font-stretch-[120%] sm:gap-8 sm:pr-8 sm:text-4xl">
                {p}
                <Chakana className="size-5 text-current sm:size-7 dark:text-current" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
