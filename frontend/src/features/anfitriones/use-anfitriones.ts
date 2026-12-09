"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { confirmar, datos } from "@/lib/api/errores";
import { formulario } from "@/lib/api/multipart";
import { clavesFeed } from "@/features/feed/use-feed";
import { useSesion } from "@/lib/sesion/almacen";
import type { DatosPersonales, Presentacion, SobreSalidas } from "./solicitud/datos-solicitud";

/**
 * La búsqueda y el perfil dependen de quién mira (si lo sigue, si vive en su región): la clave lleva su id, así al
 * entrar o salir de la sesión se piden de nuevo en lugar de mostrar lo de otra persona.
 */
export const clavesAnfitriones = {
  todos: ["anfitriones"] as const,
  busqueda: (quien: string, filtros: FiltrosAnfitriones) => ["anfitriones", "busqueda", quien, filtros] as const,
  portadas: (ids: readonly string[]) => ["publico", "publicaciones", "portadas", ids] as const,
  perfil: (quien: string, id: string) => ["anfitriones", "perfil", quien, id] as const,
  mio: ["anfitriones", "yo"] as const,
  miSolicitud: ["anfitriones", "solicitud"] as const,
};

function useQuienMira() {
  return useSesion((s) => s.cuenta?.id ?? "anonimo");
}

export type FiltrosAnfitriones = { q?: string; lugar?: string; categoria?: string; pagina?: number; tamano?: number };

export function useAnfitriones(lugar: string | undefined, pagina = 0) {
  return useBuscarAnfitriones({ lugar, pagina, tamano: 12 });
}

/** La búsqueda completa: por nombre, lugar o categoría; con sesión, primero los de tu región. */
export function useBuscarAnfitriones(filtros: FiltrosAnfitriones) {
  const quien = useQuienMira();
  const { q, lugar, categoria, pagina = 0, tamano = 20 } = filtros;
  return useQuery({
    queryKey: clavesAnfitriones.busqueda(quien, { q, lugar, categoria, pagina, tamano }),
    queryFn: async () =>
      datos(await api.GET("/api/anfitriones", { params: { query: { q: q || undefined, lugar, categoria, pagina, tamano } } })),
    placeholderData: keepPreviousData,
  });
}

/** Las 4 fotos más nuevas de cada anfitrión (una por publicación), en una sola llamada: muestran su trabajo. */
export function usePortadas(anfitriones: readonly string[]) {
  const ids = [...new Set(anfitriones)].sort();
  return useQuery({
    queryKey: clavesAnfitriones.portadas(ids),
    queryFn: async () => datos(await api.GET("/api/publicaciones/portadas", { params: { query: { anfitriones: ids } } })),
    enabled: ids.length > 0,
    staleTime: 60_000,
  });
}

export function useAnfitrion(id: string) {
  const quien = useQuienMira();
  return useQuery({
    queryKey: clavesAnfitriones.perfil(quien, id),
    queryFn: async () => datos(await api.GET("/api/anfitriones/{id}", { params: { path: { id } } })),
  });
}

/**
 * Seguir o dejar de seguir. Cambia al instante el perfil y las listas que ya están en pantalla, y al terminar vuelve
 * a pedir el inicio: lo de quien sigues sale primero en «Para ti» y en «Siguiendo».
 */
export function useSeguir(anfitrionId: string) {
  const qc = useQueryClient();
  const quien = useQuienMira();
  const aplicar = (sigues: boolean, seguidores?: number) => {
    const cambiar = <T extends { id: string; sigues: boolean; seguidores: number }>(a: T): T =>
      a.id !== anfitrionId ? a : { ...a, sigues, seguidores: seguidores ?? Math.max(0, a.seguidores + (sigues === a.sigues ? 0 : sigues ? 1 : -1)) };
    qc.setQueryData<Esquemas["AnfitrionPublico"]>(clavesAnfitriones.perfil(quien, anfitrionId), (a) => a && cambiar(a));
    qc.setQueriesData<Esquemas["PageResponseAnfitrionTarjeta"]>({ queryKey: ["anfitriones", "busqueda", quien] }, (p) =>
      p && { ...p, content: p.content.map(cambiar) },
    );
  };
  return useMutation({
    mutationFn: async (seguir: boolean) => {
      const opciones = { params: { path: { id: anfitrionId } } };
      return datos(seguir ? await api.POST("/api/anfitriones/{id}/seguir", opciones) : await api.DELETE("/api/anfitriones/{id}/seguir", opciones));
    },
    onMutate: (seguir) => aplicar(seguir),
    onError: (_e, seguir) => aplicar(!seguir),
    onSuccess: (estado) => aplicar(estado.sigues, estado.seguidores),
    onSettled: () => void qc.invalidateQueries({ queryKey: clavesFeed.todo }),
  });
}

export function useMiPerfilAnfitrion() {
  return useQuery({ queryKey: clavesAnfitriones.mio, queryFn: async () => datos(await api.GET("/api/anfitriones/yo")) });
}

export function useGuardarPerfilAnfitrion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: Esquemas["ActualizarAnfitrionRequest"]) => datos(await api.PUT("/api/anfitriones/yo", { body })),
    onSuccess: (p) => {
      qc.setQueryData(clavesAnfitriones.mio, p);
      void qc.invalidateQueries({ queryKey: clavesAnfitriones.todos });
    },
  });
}

/** `null` si aún no envió ninguna solicitud (el backend responde 200 sin `data`). */
export function useMiSolicitudVerificacion() {
  const conSesion = useSesion((s) => s.estado === "autenticado");
  return useQuery({
    queryKey: clavesAnfitriones.miSolicitud,
    queryFn: async () => {
      const r = await api.GET("/api/anfitriones/solicitud/mia");
      confirmar(r);
      return r.data?.data ?? null;
    },
    enabled: conSesion,
  });
}

export type EnvioVerificacion = DatosPersonales & SobreSalidas & Presentacion & { dni: File; selfie: File };

export function useEnviarVerificacion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ dni, selfie, ...campos }: EnvioVerificacion) =>
      datos(
        await api.POST("/api/anfitriones/solicitud", {
          body: { ...campos, dni: "", selfie: "" },
          bodySerializer: () => formulario({ ...campos, dni, selfie }),
        }),
      ),
    onSuccess: (s) => qc.setQueryData(clavesAnfitriones.miSolicitud, s),
  });
}
