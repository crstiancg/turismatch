"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clavesOfertas } from "@/features/ofertas/use-ofertas";
import { api, type Esquemas } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";

export type EstadoSolicitud = Esquemas["SolicitudVista"]["estado"];

export const clavesSolicitudes = {
  todo: ["solicitudes"] as const,
  mias: (estados: EstadoSolicitud[], pagina: number) => ["solicitudes", "mias", estados, pagina] as const,
  recibidas: (estados: EstadoSolicitud[], pagina: number) => ["solicitudes", "recibidas", estados, pagina] as const,
  grupo: (ofertaId: string) => ["solicitudes", "grupo", ofertaId] as const,
};

/** Quiénes van a una salida y cómo va mi pedido. Cuelga de "solicitudes": al pedir, aceptar o cancelar se refresca solo. */
export function useGrupoSalida(ofertaId: string) {
  return useQuery({
    queryKey: clavesSolicitudes.grupo(ofertaId),
    queryFn: async () => datos(await api.GET("/api/solicitudes/oferta/{ofertaId}/grupo", { params: { path: { ofertaId } } })),
  });
}

export function useMisSolicitudes(estados: EstadoSolicitud[], pagina: number) {
  return useQuery({
    queryKey: clavesSolicitudes.mias(estados, pagina),
    queryFn: async () => datos(await api.GET("/api/solicitudes/mias", { params: { query: { estado: estados, pagina, tamano: 20 } } })),
    placeholderData: keepPreviousData,
  });
}

export function useSolicitudesRecibidas(estados: EstadoSolicitud[], pagina: number) {
  return useQuery({
    queryKey: clavesSolicitudes.recibidas(estados, pagina),
    queryFn: async () => datos(await api.GET("/api/solicitudes/recibidas", { params: { query: { estado: estados, pagina, tamano: 20 } } })),
    placeholderData: keepPreviousData,
  });
}

/** Cualquier cambio de una solicitud mueve cupos: se refrescan solicitudes y ofertas. */
function useInvalidar() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: clavesSolicitudes.todo });
    void qc.invalidateQueries({ queryKey: ["publico", "ofertas"] });
    void qc.invalidateQueries({ queryKey: clavesOfertas.todasMias });
    void qc.invalidateQueries({ queryKey: ["ofertas", "detalle"] });
  };
}

export function useCrearSolicitud() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: async (body: Esquemas["CrearSolicitudRequest"]) => datos(await api.POST("/api/solicitudes", { body })),
    onSuccess: invalidar,
  });
}

type Accion = "aceptar" | "rechazar" | "completar" | "cancelar";

function useAccion(accion: Accion) {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: async ({ id, motivo }: { id: string; motivo?: string }) => {
      const params = { path: { id } };
      switch (accion) {
        case "aceptar":
          return datos(await api.POST("/api/solicitudes/{id}/aceptar", { params }));
        case "completar":
          return datos(await api.POST("/api/solicitudes/{id}/completar", { params }));
        case "rechazar":
          return datos(await api.POST("/api/solicitudes/{id}/rechazar", { params, body: { motivo } }));
        case "cancelar":
          return datos(await api.POST("/api/solicitudes/{id}/cancelar", { params, body: { motivo } }));
      }
    },
    onSuccess: invalidar,
  });
}

export function useAccionesSolicitud() {
  return { aceptar: useAccion("aceptar"), rechazar: useAccion("rechazar"), completar: useAccion("completar"), cancelar: useAccion("cancelar") };
}
