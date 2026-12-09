"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";

const POR_PAGINA = 8;

export const clavesFeed = {
  // Personal: depende de los gustos de quien mira (se invalida al cambiarlos, ver use-gustos).
  experiencias: ["feed", "para-ti"] as const,
  valoraciones: (ids: readonly string[]) => ["publico", "feed", "valoraciones", ids] as const,
};

/** Salidas próximas "para ti" (primero las que van con tus gustos y tu región), de 8 en 8, con scroll infinito. */
export function useFeed() {
  return useInfiniteQuery({
    queryKey: clavesFeed.experiencias,
    queryFn: async ({ pageParam }) =>
      datos(await api.GET("/api/ofertas/para-ti", { params: { query: { pagina: pageParam, tamano: POR_PAGINA } } })),
    initialPageParam: 0,
    getNextPageParam: (ultima) => (ultima.last ? undefined : ultima.page + 1),
  });
}

/** Promedio y total de reseñas de varios anfitriones en una sola llamada. */
export function useValoraciones(anfitriones: readonly string[]) {
  const ids = [...new Set(anfitriones)].sort();
  return useQuery({
    queryKey: clavesFeed.valoraciones(ids),
    queryFn: async () => datos(await api.GET("/api/resenas/resumenes", { params: { query: { anfitriones: ids } } })),
    enabled: ids.length > 0,
    staleTime: 5 * 60_000,
  });
}
