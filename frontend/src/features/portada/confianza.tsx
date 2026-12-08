import { BadgeCheck, Flag, MapPinned, MessagesSquare, ReceiptText, Star, type LucideIcon } from "lucide-react";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { CifrasVivas } from "./cifras-vivas";
import { ANCHO, TITULO_SECCION } from "./partes";

type Textos = Diccionario["portada"]["confianza"];

/** En el mismo orden que los puntos del diccionario, cada uno con un color de la paleta. */
const PUNTOS: { icono: LucideIcon; color: string }[] = [
  { icono: BadgeCheck, color: "bg-inti-500 text-chicha-950" },
  { icono: MapPinned, color: "bg-acento-500 text-white" },
  { icono: Star, color: "bg-turquesa-400 text-chicha-950" },
  { icono: MessagesSquare, color: "bg-lago-500 text-white" },
  { icono: ReceiptText, color: "bg-naranja-500 text-chicha-950" },
  { icono: Flag, color: "bg-nube-300 text-chicha-950" },
];

/** Por qué confiar, sobre el morado de la marca: las cifras en vivo y lo que la plataforma cuida (separado con líneas). */
export function Confianza({ textos }: { textos: Textos }) {
  return (
    <section id="confianza" aria-labelledby="confianza-titulo" className="scroll-mt-16 bg-chicha-900 py-20 text-white sm:py-28">
      <div className={cn(ANCHO, "flex flex-col gap-14")}>
        <div data-revelar className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div className="flex flex-col gap-5">
            <h2 id="confianza-titulo" className={TITULO_SECCION}>
              {textos.titulo}
            </h2>
            <p className="max-w-xl text-lg text-pretty text-white/75 sm:text-xl">{textos.texto}</p>
          </div>
          <CifrasVivas textos={textos.cifras} />
        </div>
        <ul className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
          {textos.puntos.map((p, i) => {
            const { icono: Icono, color } = PUNTOS[i] ?? PUNTOS[0];
            return (
              <li key={p.titulo} data-revelar className="flex flex-col gap-4 border-t border-white/15 py-8">
                <span className={cn("flex size-12 items-center justify-center rounded-2xl", color)}>
                  <Icono aria-hidden className="size-6" strokeWidth={2} />
                </span>
                <h3 className="text-xl font-bold tracking-tight sm:text-2xl">{p.titulo}</h3>
                <p className="max-w-sm text-pretty text-white/70">{p.texto}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
