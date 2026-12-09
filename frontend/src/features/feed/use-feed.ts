"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";

const POR_PAGINA = 8;

/** «Para ti»: lo de quien sigues primero y luego lo que va contigo. «Siguiendo»: solo lo de quien sigues. */
export type ModoFeed = "para-ti" | "siguiendo";

export const clavesFeed = {
  // Personales: dependen de los gustos de quien mira y de a quién sigue (se invalidan al cambiarlos).
  todo: ["feed"] as const,
  experiencias: (modo: ModoFeed) => ["feed", modo, "salidas"] as const,
  publicaciones: (modo: ModoFeed) => ["feed", modo, "publicaciones"] as const,
  valoraciones: (ids: readonly string[]) => ["publico", "feed", "valoraciones", ids] as const,
};

/** Las próximas salidas del modo elegido, de 8 en 8, con scroll infinito. */
export function useFeed(modo: ModoFeed) {
  return useInfiniteQuery({
    queryKey: clavesFeed.experiencias(modo),
    queryFn: async ({ pageParam }) => {
      const query = { query: { pagina: pageParam, tamano: POR_PAGINA } };
      return datos(modo === "siguiendo" ? await api.GET("/api/ofertas/siguiendo", { params: query }) : await api.GET("/api/ofertas/para-ti", { params: query }));
    },
    initialPageParam: 0,
    getNextPageParam: (ultima) => (ultima.last ? undefined : ultima.page + 1),
  });
}

/** Las publicaciones de los anfitriones (en «Para ti», las de quien sigues suben), para mezclarlas con las salidas. */
export function usePublicacionesDelFeed(modo: ModoFeed) {
  return useInfiniteQuery({
    queryKey: clavesFeed.publicaciones(modo),
    queryFn: async ({ pageParam }) => {
      const query = { query: { pagina: pageParam, tamano: POR_PAGINA / 2 } };
      return datos(
        modo === "siguiendo" ? await api.GET("/api/publicaciones/siguiendo", { params: query }) : await api.GET("/api/publicaciones/para-ti", { params: query }),
      );
    },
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
