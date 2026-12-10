"use client";

import Link from "next/link";
import { useIdioma } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { FotoLugar } from "@/features/lugares/tarjeta-lugar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { duracion, fechaHora, interpolar } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { enCelular } from "@/lib/tamano-foto";

type Salida = Esquemas["OfertaTarjeta"];
type Textos = Diccionario["ofertas"]["tarjeta"];

/** Cuántos cupos quedan, como un sello: lo que hace decidir rápido ("quedan 2"). */
function Cupos({ salida, textos, className }: { salida: Salida; textos: Textos; className?: string }) {
  const n = salida.cuposDisponibles;
  const texto = n === 0 ? textos.agotada : interpolar(n === 1 ? textos.unCupo : textos.cupos, { n });
  return (
    <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-sm font-bold", n === 0 ? "bg-white/10 text-tinta-suave" : "bg-lago-500 text-white", className)}>
      {texto}
    </span>
  );
}

function QuienLaArma({ salida, tamano }: { salida: Salida; tamano: "sm" | "md" }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5 text-tinta-suave">
      <Avatar nombre={salida.anfitrion.nombre} fotoUrl={salida.anfitrion.fotoUrl} tamano={tamano} className="ring-2 ring-fondo-marca" />
      <span className={cn("truncate", tamano === "md" ? "text-base" : "text-sm")}>{salida.anfitrion.nombre}</span>
    </span>
  );
}

/**
 * La próxima salida, en grande: ocupa toda la altura de la rejilla. Foto amplia con la fecha como sticker amarillo
 * inclinado (el mismo gesto que las tarjetas de la presentación) y, debajo, el título grande. Sin tarjeta ni degradados:
 * la foto tiene sus esquinas y el texto va directo sobre el fondo de la sección.
 */
export function SalidaDestacada({ salida, href, textos }: { salida: Salida; href: string; textos: Textos }) {
  const idioma = useIdioma();
  return (
    <Link
      href={href}
      className="group flex h-full flex-col gap-5 rounded-[2rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-inti-400"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-superficie lg:aspect-auto lg:min-h-0 lg:flex-1 [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-salida [&_img]:group-hover:scale-[1.04]">
        <FotoLugar url={salida.fotoUrl ?? salida.lugar.fotoUrl} alt={salida.titulo} sizes={`(min-width: 1024px) 55vw, ${enCelular(100)}`} />
        <span className="absolute top-5 left-5 -rotate-3 rounded-2xl bg-inti-500 px-4 py-2 text-lg font-extrabold tracking-tight text-chicha-950 shadow-[0_6px_0_rgb(22_9_38/0.35)] transition-transform duration-300 ease-resorte group-hover:rotate-0 sm:text-xl">
          {fechaHora(salida.inicio, salida.lugar.zonaHoraria, idioma)}
        </span>
        <Cupos salida={salida} textos={textos} className="absolute right-5 bottom-5 px-4 py-1.5 text-base" />
      </div>
      <div className="flex flex-col gap-3 px-1">
        <p className="text-base font-medium text-tinta-suave">
          {salida.lugar.nombre} · {duracion(salida.duracionMin)}
        </p>
        <h3 className="line-clamp-2 text-3xl leading-[1.05] font-extrabold tracking-[-0.03em] text-balance font-stretch-[110%] decoration-2 underline-offset-4 group-hover:underline sm:text-4xl">
          {salida.titulo}
        </h3>
        <QuienLaArma salida={salida} tamano="md" />
      </div>
    </Link>
  );
}

/** Las siguientes salidas: foto a la izquierda a todo lo alto y los datos a la derecha. En escritorio se reparten la altura de la destacada. */
export function SalidaFila({ salida, href, textos }: { salida: Salida; href: string; textos: Textos }) {
  const idioma = useIdioma();
  return (
    <Link
      href={href}
      className="group flex h-full gap-5 rounded-[2rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-inti-400"
    >
      <div className="relative min-h-48 w-[40%] shrink-0 overflow-hidden rounded-[1.75rem] bg-superficie sm:w-[44%] [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-salida [&_img]:group-hover:scale-[1.06]">
        <FotoLugar url={salida.fotoUrl ?? salida.lugar.fotoUrl} alt={salida.titulo} sizes={`(min-width: 1024px) 18vw, ${enCelular(40)}`} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 py-2">
        <p className="text-sm font-bold text-inti-400 sm:text-base">{fechaHora(salida.inicio, salida.lugar.zonaHoraria, idioma)}</p>
        <h3 className="line-clamp-3 text-lg leading-snug font-bold tracking-tight text-pretty decoration-2 underline-offset-4 group-hover:underline sm:text-xl">{salida.titulo}</h3>
        <p className="text-sm text-tinta-suave">
          {salida.lugar.nombre} · {duracion(salida.duracionMin)}
        </p>
        <div className="mt-2 flex flex-col items-start gap-3">
          <QuienLaArma salida={salida} tamano="sm" />
          <Cupos salida={salida} textos={textos} />
        </div>
      </div>
    </Link>
  );
}
