"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";
import { formulario } from "@/lib/api/multipart";

export type FiltroOfertas = { lugar?: string; region?: string; categoria?: string; anfitrion?: string; desde?: string; hasta?: string; cerca?: { lat: number; lng: number }; pagina: number; tamano?: number };

export const clavesOfertas = {
  busqueda: (f: FiltroOfertas) => ["publico", "ofertas", "busqueda", f] as const,
  // El detalle depende de la sesión (el anfitrión ve sus borradores): no es "publico".
  detalle: (id: string) => ["ofertas", "detalle", id] as const,
  mias: (pagina: number) => ["ofertas", "mias", pagina] as const,
  todasMias: ["ofertas", "mias"] as const,
};

export function useBuscarOfertas(f: FiltroOfertas) {
  return useQuery({
    queryKey: clavesOfertas.busqueda(f),
    queryFn: async () =>
      datos(
        await api.GET("/api/ofertas", {
          params: {
            query: {
              lugar: f.lugar,
              region: f.region,
              categoria: f.categoria,
              anfitrion: f.anfitrion,
              desde: f.desde,
              hasta: f.hasta,
              lat: f.cerca?.lat,
              lng: f.cerca?.lng,
              radioKm: f.cerca ? 100 : undefined,
              pagina: f.pagina,
              tamano: f.tamano ?? 12,
            },
          },
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

export function useOferta(id: string) {
  return useQuery({
    queryKey: clavesOfertas.detalle(id),
    queryFn: async () => datos(await api.GET("/api/ofertas/{id}", { params: { path: { id } } })),
  });
}

export function useMisOfertas(pagina: number) {
  return useQuery({
    queryKey: clavesOfertas.mias(pagina),
    queryFn: async () => datos(await api.GET("/api/ofertas/mias", { params: { query: { pagina, tamano: 20 } } })),
  });
}

/** Tras cualquier cambio: el detalle queda con la respuesta y se refrescan las listas. */
function useAlCambiar() {
  const qc = useQueryClient();
  return (o: Esquemas["OfertaDetalle"]) => {
    qc.setQueryData(clavesOfertas.detalle(o.id), o);
    void qc.invalidateQueries({ queryKey: clavesOfertas.todasMias });
    void qc.invalidateQueries({ queryKey: ["publico", "ofertas"] });
  };
}

export function useGuardarOferta() {
  const alCambiar = useAlCambiar();
  return useMutation({
    mutationFn: async ({ id, body }: { id?: string; body: Esquemas["GuardarOfertaRequest"] }) =>
      datos(id ? await api.PUT("/api/ofertas/{id}", { params: { path: { id } }, body }) : await api.POST("/api/ofertas", { body })),
    onSuccess: alCambiar,
  });
}

export function useAccionesOferta() {
  const alCambiar = useAlCambiar();
  return {
    publicar: useMutation({
      mutationFn: async (id: string) => datos(await api.POST("/api/ofertas/{id}/publicar", { params: { path: { id } } })),
      onSuccess: alCambiar,
    }),
    cancelar: useMutation({
      mutationFn: async ({ id, motivo }: { id: string; motivo: string }) =>
        datos(await api.POST("/api/ofertas/{id}/cancelar", { params: { path: { id } }, body: { motivo } })),
      onSuccess: alCambiar,
    }),
    agregarFoto: useMutation({
      mutationFn: async ({ id, foto }: { id: string; foto: File }) =>
        datos(await api.POST("/api/ofertas/{id}/fotos", { params: { path: { id } }, body: { foto: "" }, bodySerializer: () => formulario({ foto }) })),
      onSuccess: alCambiar,
    }),
    quitarFoto: useMutation({
      mutationFn: async ({ id, fotoId }: { id: string; fotoId: string }) =>
        datos(await api.DELETE("/api/ofertas/{id}/fotos/{fotoId}", { params: { path: { id, fotoId } } })),
      onSuccess: alCambiar,
    }),
  };
}
