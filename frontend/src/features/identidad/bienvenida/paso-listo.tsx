"use client";

import { useIdioma } from "@/components/app/contexto";
import { Boton } from "@/components/ui/boton";
import { Esqueleto } from "@/components/ui/estados";
import { FotoSuave } from "@/components/ui/foto-suave";
import { ChipsCategorias } from "@/features/categorias/chips-categorias";
import { useFeed } from "@/features/feed/use-feed";
import type { Diccionario } from "@/i18n/diccionarios";
import { fecha, interpolar } from "@/lib/formato";
import { TituloPaso } from "@/components/app/marco-pasos";
import { Icono } from "@/components/ui/iconos";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["bienvenida"];

/** Paso 3: listo. Muestra tres salidas del nuevo inicio "Para ti", para que se note que ya lo armamos con sus gustos. */
export function PasoListo({ nombre, intereses, alEntrar, textos }: { nombre: string; intereses: string[]; alEntrar: () => void; textos: Textos }) {
  const idioma = useIdioma();
  const feed = useFeed();
  const salidas = feed.data?.pages[0]?.content.slice(0, 3) ?? [];
  return (
    <section aria-labelledby="paso-titulo" className="flex flex-col gap-8">
      <TituloPaso titulo={interpolar(textos.listo.titulo, { nombre })} subtitulo={textos.listo.subtitulo} />
      <ChipsCategorias codigos={intereses} etiqueta={textos.gustos.titulo} className="animate-subir [animation-delay:120ms]" />
      <ul className="grid gap-4 sm:grid-cols-3">
        {feed.isPending &&
          Array.from({ length: 3 }, (_, i) => (
            <li key={i}>
              <Esqueleto className="aspect-[4/5] rounded-[1.75rem]" />
            </li>
          ))}
        {salidas.map((o, i) => (
          <li key={o.id} style={{ animationDelay: `${200 + i * 90}ms` }} className="flex animate-subir flex-col gap-3">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-superficie">
              {o.fotoUrl && <FotoSuave src={o.fotoUrl} alt="" fill sizes={`(min-width: 640px) 30vw, ${enCelular(100)}`} className="object-cover" />}
              <span className="absolute top-3 left-3 inline-flex -rotate-3 items-center gap-1.5 rounded-xl bg-inti-500 px-2.5 py-1 text-sm font-extrabold text-chicha-950">
                <Icono nombre="fecha" aria-hidden className="size-4" />
                {fecha(o.inicio, idioma)}
              </span>
            </div>
            <p className="line-clamp-2 px-1 text-lg leading-tight font-bold tracking-tight">{o.titulo}</p>
          </li>
        ))}
      </ul>
      {!feed.isPending && salidas.length === 0 && <p className="max-w-xl text-pretty text-tinta-suave">{textos.listo.sinSalidas}</p>}
      <Boton variante="marca" tamano="xl" onClick={alEntrar} className="self-start">
        {textos.listo.entrar}
      </Boton>
    </section>
  );
}
