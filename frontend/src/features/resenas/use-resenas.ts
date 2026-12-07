"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";

export const clavesResenas = {
  deAnfitrion: (id: string, pagina: number) => ["publico", "resenas", "anfitrion", id, pagina] as const,
  resumen: (id: string) => ["publico", "resenas", "resumen", id] as const,
  mias: ["resenas", "mias"] as const,
};

export function useResenasDe(anfitrionId: string, pagina: number) {
  return useQuery({
    queryKey: clavesResenas.deAnfitrion(anfitrionId, pagina),
    queryFn: async () => datos(await api.GET("/api/resenas/anfitrion/{id}", { params: { path: { id: anfitrionId }, query: { pagina, tamano: 10 } } })),
  });
}

export function useResumenResenas(anfitrionId: string) {
  return useQuery({
    queryKey: clavesResenas.resumen(anfitrionId),
    queryFn: async () => datos(await api.GET("/api/resenas/anfitrion/{id}/resumen", { params: { path: { id: anfitrionId } } })),
  });
}

export function useMisResenas() {
  return useQuery({ queryKey: clavesResenas.mias, queryFn: async () => datos(await api.GET("/api/resenas/mias")) });
}

export function useCrearResena() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Esquemas["CrearResenaRequest"]) => datos(await api.POST("/api/resenas", { body })),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: clavesResenas.mias });
      void qc.invalidateQueries({ queryKey: ["publico", "resenas"] });
    },
  });
}
