"use client";

import { Avatar } from "@/components/ui/avatar";
import { useAnfitriones } from "@/features/anfitriones/use-anfitriones";
import { useBuscarLugares } from "@/features/lugares/use-lugares";
import type { Diccionario } from "@/i18n/diccionarios";
import { iniciales, interpolar } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { COLORES_PERSONA } from "./colores";

type Textos = Pick<Diccionario["portada"]["presentacion"], "anfitriones" | "anfitrion" | "lugares" | "lugar">;

const cifra = (n: number, uno: string, varios: string) => (n === 1 ? uno : interpolar(varios, { n }));

/** Gente real detrás de la promesa: las caras de los anfitriones verificados y cuántos lugares hay, en vivo (sobre el morado). */
export function PruebaSocial({ textos }: { textos: Textos }) {
  const anfitriones = useAnfitriones(undefined);
  const lugares = useBuscarLugares({ pagina: 0 });
  const totalAnfitriones = anfitriones.data?.totalElements;
  const totalLugares = lugares.data?.totalElements;

  if (anfitriones.isError || totalAnfitriones === 0) return null;
  if (totalAnfitriones === undefined) {
    return (
      <div aria-hidden className="flex items-center gap-4">
        <div className="flex -space-x-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="size-11 animate-pulse rounded-full bg-white/10 ring-[3px] ring-chicha-900" />
          ))}
        </div>
        <span className="h-10 w-44 animate-pulse rounded-lg bg-white/10" />
      </div>
    );
  }
  return (
    <div className="flex items-center gap-4">
      <div className="flex -space-x-2">
        {(anfitriones.data?.content ?? []).slice(0, 5).map((a, i) =>
          a.fotoUrl ? (
            <Avatar key={a.id} nombre={a.nombre} fotoUrl={a.fotoUrl} tamano="sm" className="size-11! ring-[3px] ring-chicha-900" />
          ) : (
            // Sin foto, en los colores de la portada: los tonos del avatar de la app se pierden sobre el morado.
            <span key={a.id} role="img" aria-label={a.nombre} className={cn("flex size-11 items-center justify-center rounded-full text-sm font-bold ring-[3px] ring-chicha-900", COLORES_PERSONA[i % COLORES_PERSONA.length])}>
              {iniciales(a.nombre)}
            </span>
          ),
        )}
      </div>
      <p className="text-sm leading-snug">
        <span className="block font-semibold text-white">{cifra(totalAnfitriones, textos.anfitrion, textos.anfitriones)}</span>
        {totalLugares !== undefined && totalLugares > 0 && <span className="block text-white/65">{cifra(totalLugares, textos.lugar, textos.lugares)}</span>}
      </p>
    </div>
  );
}
