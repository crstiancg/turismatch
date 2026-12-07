"use client";

import { createContext, use, type ReactNode } from "react";
import type { Idioma } from "@/i18n/config";
import type { Diccionario } from "@/i18n/diccionarios";

type Comun = Diccionario["comun"];
const Contexto = createContext<{ idioma: Idioma; comun: Comun } | null>(null);

/** Idioma de la ruta y textos compartidos (botones, errores genéricos), sin leer la URL en cada componente. */
export function ProveedorApp({ idioma, comun, children }: { idioma: Idioma; comun: Comun; children: ReactNode }) {
  return <Contexto value={{ idioma, comun }}>{children}</Contexto>;
}

function useApp() {
  const valor = use(Contexto);
  if (!valor) throw new Error("ProveedorApp no está montado");
  return valor;
}

export const useIdioma = () => useApp().idioma;
export const useComun = () => useApp().comun;

/** `ruta("/lugares")` → `/es/lugares` */
export function useRuta() {
  const idioma = useIdioma();
  return (camino: string) => `/${idioma}${camino}`;
}
