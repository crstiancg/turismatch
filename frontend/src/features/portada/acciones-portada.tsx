"use client";

import Link from "next/link";
import { useRuta } from "@/components/app/contexto";
import { recordarQueConoce } from "@/lib/portada";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";

type Textos = { unete: string; explorar: string; irAlInicio: string };

/** Botones grandes de la portada, pensados para ir sobre los bloques de color (no usan el azul de la app). */
const BASE =
  "inline-flex min-h-14 w-full items-center justify-center rounded-full px-8 text-base font-semibold transition-[background-color,color,scale,box-shadow] duration-200 ease-resorte active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-4 sm:w-auto";

/** Sobre qué color va: el morado de la marca (amarillo + borde blanco) o la cochinilla del cierre (blanco + borde blanco). */
const TONOS = {
  chicha: {
    principal: "bg-inti-500 text-chicha-950 hover:bg-inti-400 hover:shadow-[0_0_0_6px_rgb(255_178_36/0.25)] focus-visible:outline-inti-400",
    secundario: "text-white ring-2 ring-white/25 ring-inset hover:bg-white/10 focus-visible:outline-white",
  },
  acento: {
    principal: "bg-white text-acento-600 hover:bg-chicha-50 hover:shadow-[0_0_0_6px_rgb(255_255_255/0.25)] focus-visible:outline-white",
    secundario: "text-white ring-2 ring-white/35 ring-inset hover:bg-white/10 focus-visible:outline-white",
  },
} as const;

/**
 * Las dos puertas de la portada: crear la cuenta o entrar a mirar sin ella. Quien entra a mirar queda marcado como
 * "ya conoce turismomach" y la próxima vez va directo al inicio. Con sesión (vino a ver la portada), solo vuelve al inicio.
 */
export function AccionesPortada({ textos, tono = "chicha", className }: { textos: Textos; tono?: keyof typeof TONOS; className?: string }) {
  const ruta = useRuta();
  const autenticado = useSesion((s) => s.estado === "autenticado");
  const estilos = TONOS[tono];

  if (autenticado) {
    return (
      <div className={className}>
        <Link href={ruta("/inicio")} className={cn(BASE, estilos.principal)}>
          {textos.irAlInicio}
        </Link>
      </div>
    );
  }
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row", className)}>
      <Link href={ruta("/registro")} className={cn(BASE, estilos.principal)}>
        {textos.unete}
      </Link>
      <Link href={ruta("/inicio")} onClick={recordarQueConoce} className={cn(BASE, estilos.secundario)}>
        {textos.explorar}
      </Link>
    </div>
  );
}

/** A dónde lleva "Quiero ser anfitrión": sin cuenta, primero la crea y luego sigue al panel del anfitrión (ahí pide la verificación). */
export function useEnlaceSerAnfitrion() {
  const ruta = useRuta();
  const autenticado = useSesion((s) => s.estado === "autenticado");
  return autenticado ? ruta("/anfitrion") : `${ruta("/registro")}?volver=${encodeURIComponent(ruta("/anfitrion"))}`;
}

export function BotonSerAnfitrion({ texto, className }: { texto: string; className?: string }) {
  const href = useEnlaceSerAnfitrion();
  return (
    <Link
      href={href}
      className={cn(BASE, "bg-chicha-950 text-white hover:bg-chicha-800 hover:shadow-[0_0_0_6px_rgb(22_9_38/0.15)] focus-visible:outline-chicha-950", className)}
    >
      {texto}
    </Link>
  );
}
