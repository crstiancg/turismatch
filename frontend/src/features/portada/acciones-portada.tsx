"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useRuta } from "@/components/app/contexto";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";

type Textos = { unete: string; explorar: string; irAlInicio: string };

/** Botones grandes de la portada, pensados para ir sobre los bloques de color (no usan el azul de la app). */
const BASE =
  "inline-flex min-h-14 w-full items-center justify-center rounded-full px-8 text-base font-semibold transition-[background-color,color,scale,box-shadow] duration-200 ease-resorte active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-4 sm:w-auto";

/** Sobre qué color va: el morado de la marca (amarillo + borde blanco) o el azul del cierre (amarillo + borde blanco). */
const TONOS = {
  chicha: {
    principal: "bg-inti-500 text-chicha-950 hover:bg-inti-400 hover:shadow-[0_0_0_6px_rgb(255_178_36/0.25)] focus-visible:outline-inti-400",
    secundario: "text-white ring-2 ring-white/25 ring-inset hover:bg-white/10 focus-visible:outline-white",
  },
  lago: {
    principal: "bg-inti-500 text-chicha-950 hover:bg-inti-400 hover:shadow-[0_0_0_6px_rgb(255_178_36/0.3)] focus-visible:outline-inti-400",
    secundario: "text-white ring-2 ring-white/35 ring-inset hover:bg-white/10 focus-visible:outline-white",
  },
} as const;

/**
 * Las dos puertas de la portada: crear la cuenta o entrar con la que ya tiene. Sin cuenta no se pasa de la portada
 * (ver `components/app/puerta-app.tsx`). Con sesión (vino a ver la portada), solo vuelve al inicio.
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
      <Link href={ruta("/ingresar")} className={cn(BASE, estilos.secundario)}>
        {textos.explorar}
      </Link>
    </div>
  );
}

/**
 * Enlace a una parte de la app desde la portada: sin cuenta, la puerta lo devolvería a la portada; por eso primero
 * crea la cuenta y luego sigue a donde iba (`?volver=`).
 */
export function useEnlaceApp(camino: string) {
  const ruta = useRuta();
  const autenticado = useSesion((s) => s.estado === "autenticado");
  return autenticado ? ruta(camino) : `${ruta("/registro")}?volver=${encodeURIComponent(ruta(camino))}`;
}

/** A dónde lleva "Quiero ser anfitrión": al panel del anfitrión (ahí pide la verificación), creando antes la cuenta si falta. */
export function useEnlaceSerAnfitrion() {
  return useEnlaceApp("/anfitrion");
}

/** `Link` a la app para los componentes de servidor de la portada (el pie), con la misma regla que `useEnlaceApp`. */
export function EnlaceApp({ camino, className, children }: { camino: string; className?: string; children: ReactNode }) {
  const href = useEnlaceApp(camino);
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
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
