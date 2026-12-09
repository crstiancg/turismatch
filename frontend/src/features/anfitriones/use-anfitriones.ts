"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { confirmar, datos } from "@/lib/api/errores";
import { formulario } from "@/lib/api/multipart";
import { useSesion } from "@/lib/sesion/almacen";
import type { DatosPersonales, Presentacion, SobreSalidas } from "./solicitud/datos-solicitud";

export const clavesAnfitriones = {
  busqueda: (lugar: string | undefined, pagina: number) => ["publico", "anfitriones", "busqueda", lugar ?? "", pagina] as const,
  perfil: (id: string) => ["publico", "anfitriones", "perfil", id] as const,
  mio: ["anfitriones", "yo"] as const,
  miSolicitud: ["anfitriones", "solicitud"] as const,
};

export function useAnfitriones(lugar: string | undefined, pagina = 0) {
  return useQuery({
    queryKey: clavesAnfitriones.busqueda(lugar, pagina),
    queryFn: async () => datos(await api.GET("/api/anfitriones", { params: { query: { lugar, pagina, tamano: 12 } } })),
  });
}

export function useAnfitrion(id: string) {
  return useQuery({
    queryKey: clavesAnfitriones.perfil(id),
    queryFn: async () => datos(await api.GET("/api/anfitriones/{id}", { params: { path: { id } } })),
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
      void qc.invalidateQueries({ queryKey: ["publico", "anfitriones"] });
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
