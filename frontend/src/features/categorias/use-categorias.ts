"use client";

import { useQuery } from "@tanstack/react-query";
import { useIdioma } from "@/components/app/contexto";
import type { Idioma } from "@/i18n/config";
import { api, type Esquemas } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";

export type Categoria = Esquemas["CategoriaDto"];

export const clavesCategorias = {
  activas: ["publico", "categorias"] as const,
  admin: ["admin", "categorias"] as const,
};

/** Las categorías para elegir (solo activas). Cambian poco: se guardan un buen rato. */
export function useCategorias() {
  return useQuery({
    queryKey: clavesCategorias.activas,
    queryFn: async () => datos(await api.GET("/api/categorias")),
    staleTime: 30 * 60_000,
  });
}

export function nombreCategoria(c: Pick<Categoria, "nombre" | "nombreEn">, idioma: Idioma) {
  return idioma === "en" ? c.nombreEn : c.nombre;
}

export function detalleCategoria(c: Pick<Categoria, "detalle" | "detalleEn">, idioma: Idioma) {
  return (idioma === "en" ? c.detalleEn : c.detalle) ?? undefined;
}

/**
 * Las categorías de unos códigos, en el orden del panel, listas para mostrar. Un código que ya no está en la lista
 * (escondido por el admin) no se muestra.
 */
export function useCategoriasDe(codigos: readonly string[]) {
  const idioma = useIdioma();
  const { data } = useCategorias();
  const elegidos = new Set(codigos);
  return (data ?? []).filter((c) => elegidos.has(c.codigo)).map((c) => ({ ...c, texto: nombreCategoria(c, idioma) }));
}

/** Para listados en texto: el nombre de cada código en el idioma de la página (vacío si ya no existe). */
export function useNombresCategorias() {
  const idioma = useIdioma();
  const { data } = useCategorias();
  const nombres = new Map((data ?? []).map((c) => [c.codigo, nombreCategoria(c, idioma)]));
  return (codigos: readonly string[]) => codigos.map((c) => nombres.get(c)).filter((n): n is string => Boolean(n));
}
