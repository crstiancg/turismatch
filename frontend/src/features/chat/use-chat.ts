"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";
import { clavesChat } from "./claves";

type Mensaje = Esquemas["MensajeDto"];
const POR_PAGINA = 40;

/** `activa` en false deja la consulta en espera (el panel flotante la pide recién al abrirse). */
export function useBandeja(activa = true) {
  return useQuery({
    queryKey: clavesChat.bandeja,
    enabled: activa,
    queryFn: async () => datos(await api.GET("/api/conversaciones", { params: { query: { pagina: 0, tamano: 50 } } })),
  });
}

/** Mensajes del más nuevo al más antiguo, por páginas hacia atrás (cursor = fecha del más antiguo). */
export function useMensajes(conversacionId: string) {
  return useInfiniteQuery({
    queryKey: clavesChat.mensajes(conversacionId),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      datos(await api.GET("/api/conversaciones/{id}/mensajes", { params: { path: { id: conversacionId }, query: { antesDe: pageParam, tamano: POR_PAGINA } } })),
    getNextPageParam: (ultima) => (ultima.length < POR_PAGINA ? undefined : ultima.at(-1)?.enviadoEn),
    // Los nuevos llegan por WebSocket: no hace falta volver a pedir al enfocar la pestaña.
    refetchOnWindowFocus: false,
  });
}

export function useEnviarMensaje(conversacionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (texto: string) => datos(await api.POST("/api/conversaciones/{id}/mensajes", { params: { path: { id: conversacionId } }, body: { texto } })),
    onSuccess: (m: Mensaje) => {
      // El servidor también lo empuja por WebSocket a mis pestañas: se evita duplicarlo.
      qc.setQueryData<InfiniteData<Mensaje[]>>(clavesChat.mensajes(conversacionId), (previo) => {
        if (!previo || previo.pages.some((p) => p.some((x) => x.id === m.id))) return previo;
        const [primera = [], ...resto] = previo.pages;
        return { ...previo, pages: [[m, ...primera], ...resto] };
      });
      void qc.invalidateQueries({ queryKey: clavesChat.bandeja });
    },
  });
}

export function useMarcarLeida() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (conversacionId: string) => {
      await api.POST("/api/conversaciones/{id}/leer", { params: { path: { id: conversacionId } } });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: clavesChat.noLeidos });
      void qc.invalidateQueries({ queryKey: clavesChat.bandeja });
    },
  });
}
