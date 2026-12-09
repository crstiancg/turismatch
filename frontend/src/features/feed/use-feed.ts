"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";

const POR_PAGINA = 8;

export const clavesFeed = {
  // Personales: dependen de los gustos de quien mira y de a quién sigue (se invalidan al cambiarlos).
  todo: ["feed"] as const,
  experiencias: ["feed", "para-ti", "salidas"] as const,
  publicaciones: ["feed", "para-ti", "publicaciones"] as const,
  valoraciones: (ids: readonly string[]) => ["publico", "feed", "valoraciones", ids] as const,
};

/** Salidas próximas "para ti": primero las de quienes sigues, luego las que van con tus gustos y tu región. De 8 en 8. */
export function useFeed() {
  return useInfiniteQuery({
    queryKey: clavesFeed.experiencias,
    queryFn: async ({ pageParam }) =>
      datos(await api.GET("/api/ofertas/para-ti", { params: { query: { pagina: pageParam, tamano: POR_PAGINA } } })),
    initialPageParam: 0,
    getNextPageParam: (ultima) => (ultima.last ? undefined : ultima.page + 1),
  });
}

/** Las publicaciones de los anfitriones (las de quienes sigues suben), para mezclarlas con las salidas. */
export function usePublicacionesDelFeed() {
  return useInfiniteQuery({
    queryKey: clavesFeed.publicaciones,
    queryFn: async ({ pageParam }) =>
      datos(await api.GET("/api/publicaciones/para-ti", { params: { query: { pagina: pageParam, tamano: POR_PAGINA / 2 } } })),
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
