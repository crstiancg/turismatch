"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/cliente";
import { confirmar, datos } from "@/lib/api/errores";
import { useSesion } from "@/lib/sesion/almacen";

export const clavesAvisos = {
  todo: ["avisos"] as const,
  lista: (pagina: number) => ["avisos", "lista", pagina] as const,
  noLeidas: ["avisos", "no-leidas"] as const,
};

export function useAvisosNoLeidos() {
  const conSesion = useSesion((s) => s.estado === "autenticado");
  return useQuery({
    queryKey: clavesAvisos.noLeidas,
    queryFn: async () => datos(await api.GET("/api/notificaciones/no-leidas")).noLeidas,
    enabled: conSesion,
  });
}

export function useAvisos(pagina: number) {
  return useQuery({
    queryKey: clavesAvisos.lista(pagina),
    queryFn: async () => datos(await api.GET("/api/notificaciones", { params: { query: { pagina, tamano: 30 } } })),
  });
}

export function useMarcarAvisos() {
  const qc = useQueryClient();
  const invalidar = () => qc.invalidateQueries({ queryKey: clavesAvisos.todo });
  return {
    una: useMutation({
      mutationFn: async (id: string) => confirmar(await api.POST("/api/notificaciones/{id}/leer", { params: { path: { id } } })),
      onSuccess: invalidar,
    }),
    todas: useMutation({
      mutationFn: async () => confirmar(await api.POST("/api/notificaciones/leer-todas")),
      onSuccess: invalidar,
    }),
  };
}
