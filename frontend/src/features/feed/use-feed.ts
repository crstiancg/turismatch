"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";

const POR_PAGINA = 8;

export const clavesFeed = {
  experiencias: ["publico", "feed", "experiencias"] as const,
  valoraciones: (ids: readonly string[]) => ["publico", "feed", "valoraciones", ids] as const,
};

/** Experiencias próximas, de 8 en 8, para el feed con scroll infinito. */
export function useFeed() {
  return useInfiniteQuery({
    queryKey: clavesFeed.experiencias,
    queryFn: async ({ pageParam }) =>
      datos(await api.GET("/api/ofertas", { params: { query: { pagina: pageParam, tamano: POR_PAGINA } } })),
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
