"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData, type QueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { confirmar, datos } from "@/lib/api/errores";
import { formulario } from "@/lib/api/multipart";

export type Publicacion = Esquemas["PublicacionDetalle"];
type Pagina = Esquemas["PageResponsePublicacionDetalle"];

/** 12 = cuatro filas de la rejilla de tres columnas. */
const POR_PAGINA = 12;
export const MAXIMO_FOTOS = 10;
export const MAXIMO_TEXTO = 2200;

export const clavesPublicaciones = {
  todas: ["publico", "publicaciones"] as const,
  deAnfitrion: (anfitrionId: string) => ["publico", "publicaciones", "anfitrion", anfitrionId] as const,
  detalle: (id: string) => ["publico", "publicaciones", "detalle", id] as const,
  /** Las del inicio («Para ti» y «Siguiendo»), que se mezclan con las salidas. */
  delInicio: ["feed"] as const,
};

/** Las publicaciones del perfil, de la más nueva a la más antigua, de 12 en 12. */
export function usePublicacionesDe(anfitrionId: string) {
  return useInfiniteQuery({
    queryKey: clavesPublicaciones.deAnfitrion(anfitrionId),
    queryFn: async ({ pageParam }) =>
      datos(await api.GET("/api/publicaciones", { params: { query: { anfitrion: anfitrionId, pagina: pageParam, tamano: POR_PAGINA } } })),
    initialPageParam: 0,
    getNextPageParam: (ultima) => (ultima.last ? undefined : ultima.page + 1),
  });
}

/** Una sola publicación: para abrir un enlace directo a una que aún no está en la rejilla. */
export function usePublicacion(id: string | null) {
  return useQuery({
    queryKey: clavesPublicaciones.detalle(id ?? ""),
    queryFn: async () => datos(await api.GET("/api/publicaciones/{id}", { params: { path: { id: id ?? "" } } })),
    enabled: !!id,
  });
}

/**
 * Cambia una publicación (o la quita) en todas las rejillas ya cargadas, sin volver a pedirlas. Si quita alguna,
 * descuenta el total en todas las páginas: el perfil lee la cifra de la primera, y la borrada puede estar en otra.
 */
function enLasRejillas(qc: QueryClient, cambio: (p: Publicacion) => Publicacion | null) {
  qc.setQueriesData<InfiniteData<Pagina>>({ queryKey: [...clavesPublicaciones.todas, "anfitrion"] }, (actual) => {
    if (!actual) return actual;
    const contenidos = actual.pages.map((pagina) => pagina.content.map(cambio).filter((p): p is Publicacion => p !== null));
    const quitadas = actual.pages.reduce((n, pagina, i) => n + pagina.content.length - contenidos[i].length, 0);
    return {
      ...actual,
      pages: actual.pages.map((pagina, i) => ({ ...pagina, content: contenidos[i], totalElements: pagina.totalElements - quitadas })),
    };
  });
}

export type EnvioPublicacion = { fotos: File[]; texto?: string; lugarId?: string };

export function useCrearPublicacion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ fotos, texto, lugarId }: EnvioPublicacion) =>
      datos(
        await api.POST("/api/publicaciones", {
          body: { fotos: [], texto, lugarId },
          bodySerializer: () => formulario({ fotos, texto, lugarId }),
        }),
      ),
    onSuccess: (p) => {
      qc.setQueryData(clavesPublicaciones.detalle(p.id), p);
      void qc.invalidateQueries({ queryKey: clavesPublicaciones.deAnfitrion(p.anfitrion.id) });
      void qc.invalidateQueries({ queryKey: clavesPublicaciones.delInicio });
    },
  });
}

export function useEditarPublicacion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: { id: string } & Esquemas["EditarPublicacionRequest"]) =>
      datos(await api.PUT("/api/publicaciones/{id}", { params: { path: { id } }, body })),
    onSuccess: (p) => {
      qc.setQueryData(clavesPublicaciones.detalle(p.id), p);
      enLasRejillas(qc, (actual) => (actual.id === p.id ? p : actual));
      void qc.invalidateQueries({ queryKey: clavesPublicaciones.delInicio });
    },
  });
}

export function useEliminarPublicacion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      confirmar(await api.DELETE("/api/publicaciones/{id}", { params: { path: { id } } }));
      return id;
    },
    onSuccess: (id) => {
      qc.removeQueries({ queryKey: clavesPublicaciones.detalle(id) });
      enLasRejillas(qc, (actual) => (actual.id === id ? null : actual));
      void qc.invalidateQueries({ queryKey: clavesPublicaciones.delInicio });
    },
  });
}
