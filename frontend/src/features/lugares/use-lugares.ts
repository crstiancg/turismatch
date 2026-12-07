"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";
import type { Categoria } from "./categorias";

export type FiltroLugares = { texto?: string; categoria?: Categoria; cerca?: { lat: number; lng: number }; pagina: number };

/** Datos públicos: la clave empieza con "publico" (no se borran al cerrar sesión). */
export const clavesLugares = {
  busqueda: (f: FiltroLugares) => ["publico", "lugares", "busqueda", f] as const,
  mapa: ["publico", "lugares", "mapa"] as const,
  detalle: (slug: string) => ["publico", "lugares", "detalle", slug] as const,
  regiones: ["publico", "lugares", "regiones"] as const,
};

export function useBuscarLugares(f: FiltroLugares) {
  return useQuery({
    queryKey: clavesLugares.busqueda(f),
    queryFn: async () =>
      datos(
        await api.GET("/api/lugares", {
          params: {
            query: {
              texto: f.texto || undefined,
              categoria: f.categoria,
              lat: f.cerca?.lat,
              lng: f.cerca?.lng,
              radioKm: f.cerca ? 200 : undefined,
              pagina: f.pagina,
              tamano: 12,
            },
          },
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

export function useLugaresDelMapa() {
  return useQuery({ queryKey: clavesLugares.mapa, queryFn: async () => datos(await api.GET("/api/lugares/mapa")), staleTime: 5 * 60_000 });
}

export function useLugar(slug: string) {
  return useQuery({
    queryKey: clavesLugares.detalle(slug),
    queryFn: async () => datos(await api.GET("/api/lugares/{slug}", { params: { path: { slug } } })),
  });
}

export function useRegiones() {
  return useQuery({ queryKey: clavesLugares.regiones, queryFn: async () => datos(await api.GET("/api/regiones")), staleTime: 10 * 60_000 });
}
